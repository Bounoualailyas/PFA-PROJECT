package org.example.msauthentication.services;

import org.example.msauthentication.dto.request.LoginRequest;
import org.example.msauthentication.dto.request.VerifyOtpRequest;
import org.example.msauthentication.dto.response.LoginResponse;
import org.example.msauthentication.dto.response.MessageResponse;
import org.example.msauthentication.dto.response.UserLoginInfo;
import org.example.msauthentication.feign.UserClient;
import org.example.msauthentication.repositories.EmailOtp_repositorie;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class Auth_superviseur_service_implement implements Auth_superviseur_service{

    @Autowired
    private Jwt_service jwtService;

    private final UserClient userClient;
    private final Otp_service_implement otpService;
    private final Email_service_implement emailService;
    private final BCryptPasswordEncoder passwordEncoder;

    @Autowired
    private EmailOtp_repositorie emailOtp_repositorie;

    public Auth_superviseur_service_implement(UserClient userClient,
                                        Otp_service_implement otpService,
                                        Email_service_implement emailService,
                                        BCryptPasswordEncoder passwordEncoder) {
        this.userClient = userClient;
        this.otpService = otpService;
        this.emailService = emailService;
        this.passwordEncoder = passwordEncoder;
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
    public LoginResponse confirmLogin(VerifyOtpRequest request) {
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
}
