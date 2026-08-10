package org.example.msauthentication.services;

import org.example.msauthentication.dto.request.*;
import org.example.msauthentication.dto.response.LoginResponse;
import org.example.msauthentication.dto.response.MessageResponse;
import org.example.msauthentication.dto.response.UserLoginInfo;
import org.example.msauthentication.dto.response.UserResetPasswordInfo;
import org.example.msauthentication.feign.UserClient;
import org.example.msauthentication.repositories.EmailOtp_repositorie;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.boot.json.JsonParser;
import org.springframework.web.bind.annotation.RequestParam;
import tools.jackson.databind.ObjectMapper;

@Service
public class Auth_service_implement implements Auth_service{

    @Autowired
    private Jwt_service jwtService;

    private final UserClient userClient;
    private final Otp_service_implement otpService;
    private final Email_service_implement emailService;
    private final BCryptPasswordEncoder passwordEncoder;
    @Autowired
    private EmailOtp_repositorie emailOtp_repositorie;

    public Auth_service_implement(UserClient userClient,
                                  Otp_service_implement otpService,
                                  Email_service_implement emailService,
                                  BCryptPasswordEncoder passwordEncoder) {
        this.userClient = userClient;
        this.otpService = otpService;
        this.emailService = emailService;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public ResponseEntity<MessageResponse> startRegistration(StartRegistrationRequest request) {
        // 1. Vérifier si l'email existe déjà
        if (userClient.existsByEmail(request.getEmail())) {
            return ResponseEntity.badRequest().body(new MessageResponse("Email déjà utilisé."));
        }

        // 2. Générer et sauvegarder l'OTP pour cet email
        String otp = otpService.generateOtp();
        otpService.saveOtp(request.getEmail(), otp);

        // 3. Envoyer l'email
        emailService.sendOtpEmail(request.getEmail(), otp);

        return ResponseEntity.ok(new MessageResponse("Un code de vérification a été envoyé à votre adresse email."));
    }

    @Override
    public MessageResponse confirmRegistration(String code, RegisterRequest request) {

        if (!otpService.verifyOtp(request.getEmail(), code)) {
            return new MessageResponse("Code de vérification invalide.");
        }

        String hashedPassword = passwordEncoder.encode(request.getPassword());

        request.setPassword(hashedPassword);

        userClient.saved(request);

        return new MessageResponse("Inscription effectuée avec succès.");
    }

    @Override
    public MessageResponse startLogin(LoginRequest request) {

        UserLoginInfo userInfo = userClient.getUserForLogin(request.getEmail());

        if (userInfo == null)
        {
            throw new RuntimeException("Utilisateur non trouvé");
        }

        if (!userInfo.getRole().equals(request.getRole().name())) {
            throw new RuntimeException("Accès refusé : Rôle insuffisant pour cette plateforme.");
        }

        if (!passwordEncoder.matches(request.getPassword(), userInfo.getPassword())) {
            throw new RuntimeException("Mot de passe incorrect");
        }

        String otp = otpService.generateOtp();

        otpService.saveOtp(request.getEmail(), otp);

        emailService.sendOtpEmail(request.getEmail(), otp);

        return new MessageResponse("Un code de vérification a été envoyé à votre adresse email.");
    }

    @Override
    public LoginResponse confirmLogin(VerifyOtpRequest request)
    {

        if (!otpService.verifyOtp(request.getEmail(), request.getCode()))
        {
            throw new RuntimeException("Code de vérification invalide ou expiré.");
        }

        UserLoginInfo userInfo = userClient.getUserForLogin(request.getEmail());
        String userRole = "ROLE_" + userInfo.getRole();

        String accessToken = jwtService.generateAccessToken(request.getEmail(), userRole);
        String refreshToken = jwtService.generateRefreshToken(request.getEmail());

        return new LoginResponse(accessToken, refreshToken, request.getEmail(), userRole);
    }


    @Override
    public MessageResponse startForgotPassword(String email, String faceDescriptor) {
        emailOtp_repositorie.deleteByEmail(email);
        UserResetPasswordInfo userInfo = null;
        try {
            userInfo = userClient.getUserForResetPassword(email);
        } catch (feign.FeignException.NotFound e) {
            throw new RuntimeException("Aucun compte associé à cet email.");
        } catch (Exception e) {
            throw new RuntimeException("Erreur de communication avec le service utilisateur.");
        }

        if (userInfo == null) {
            throw new RuntimeException("Aucun compte associé à cet email.");
        }

        if (userInfo.getFaceDescriptor() == null || userInfo.getFaceDescriptor().trim().isEmpty()) {
            throw new RuntimeException("Aucune empreinte faciale enregistrée pour ce compte.");
        }

        // 4. Comparer le visage scanné avec celui de la BDD
        boolean isMatch = matchFaceDescriptors(faceDescriptor, userInfo.getFaceDescriptor());
        if (!isMatch) {
            throw new RuntimeException("Visage non reconnu. Accès refusé.");
        }

        String otp = otpService.generateOtp();
        otpService.saveOtp(email, otp);


        emailService.sendOtpEmail(email, otp);

        return new MessageResponse("Un code de vérification a été envoyé à votre adresse email.");
    }


    @Override
    public MessageResponse resetPassword(String email, String code, String newPassword) {

        if (!otpService.verifyOtp(email, code)) {
            throw new RuntimeException("Code de vérification invalide ou expiré.");
        }

        String hashedPassword = passwordEncoder.encode(newPassword);

        userClient.updatePassword(email, hashedPassword);

        return new MessageResponse("Votre mot de passe a été réinitialisé avec succès.");
    }

    @Override
    public boolean matchFaceDescriptors(String descriptor1Json, String descriptor2Json){
        if (descriptor1Json == null || descriptor2Json == null) return false;

        try {
            ObjectMapper mapper = new ObjectMapper();
            double[] desc1 = mapper.readValue(descriptor1Json, double[].class);
            double[] desc2 = mapper.readValue(descriptor2Json, double[].class);

            if (desc1.length != desc2.length) return false;

            double sum = 0.0;
            for (int i = 0; i < desc1.length; i++) {
                double diff = desc1[i] - desc2[i];
                sum += diff * diff;
            }

            double distance = Math.sqrt(sum);

            // Seuil standard face-api.js : < 0.6 signifie que c'est la même personne
            return distance < 0.6;

        } catch (Exception e) {
            return false;
        }
    }

}
