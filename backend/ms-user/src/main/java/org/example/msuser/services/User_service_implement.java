package org.example.msuser.services;

import org.example.msuser.dto.*;
import org.example.msuser.entities.User;
import org.example.msuser.enums.Role;
import org.example.msuser.repositories.User_repositorie;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.util.List;

@Service
public class User_service_implement implements User_service {

    private final User_repositorie user_repositorie;
    private final BCryptPasswordEncoder passwordEncoder;

    public  User_service_implement(User_repositorie user_repositorie, BCryptPasswordEncoder passwordEncoder) {
        this.user_repositorie = user_repositorie;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public User getUserById(String id) {
        return user_repositorie.findById(id).orElse(null);
    }

    @Override
    public User getUserByEmail(String email) {
        return user_repositorie.findByEmail(email).orElse(null);
    }

    @Override
    public List<User> getAllUsers() {
        return user_repositorie.findAll();
    }

    @Override
    public void deleteUser(String id) {
        user_repositorie.deleteById(id);
    }

    @Override
    public boolean existsByEmail(String email) {
        return user_repositorie.existsByEmail(email);
    }

    @Override
    public User saved(RegisterRequest request) {
        User user = new User();

        // Infos communes
        user.setNom(request.getNom());
        user.setPrenom(request.getPrenom());
        user.setEmail(request.getEmail());
        user.setPassword(request.getPassword());
        user.setTelephoneFixe(request.getTelephoneFixe());
        user.setTelephoneMobile(request.getTelephoneMobile());
        user.setAdresse(request.getAdresse());
        user.setRole(request.getRole());
        user.setFaceDescriptor(request.getFaceDescriptor());

        // Infos Opérateur Économique
        user.setRaisonSociale(request.getRaisonSociale());
        user.setCentreRC(request.getCentreRC());
        user.setIfu(request.getIfu());
        user.setNumeroEnregistrement(request.getNumeroEnregistrement());
        user.setNumeroRC(request.getNumeroRC());
        user.setCodePIN(request.getCodePIN());
        user.setTaxeProfessionnelle(request.getTaxeProfessionnelle());
        user.setNumeroFichierDCE(request.getNumeroFichierDCE());
        user.setNumeroVoie(request.getNumeroVoie());
        user.setLibelleVoie(request.getLibelleVoie());
        user.setCodePostal(request.getCodePostal());
        user.setLocalite(request.getLocalite());

        return user_repositorie.save(user);
    }

    @Override
    public User saveAgent(RegisterRequestAgent request){
        if (user_repositorie.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Cet email est déjà utilisé par un autre compte.");
        }

        User user = new User();

        // Infos communes
        user.setNom(request.getNom());
        user.setPrenom(request.getPrenom());
        user.setEmail(request.getEmail());
        String hashedPassword = passwordEncoder.encode(request.getPassword());
        user.setPassword(hashedPassword);
        user.setTelephoneFixe(request.getTelephoneFixe());
        user.setTelephoneMobile(request.getTelephoneMobile());
        user.setAdresse(request.getAdresse());
        user.setRole(Role.AGENT);

        //Info Agent
        user.setMatricule(request.getMatricule());
        user.setBureauRattachement(request.getBureauRattachement());

        return user_repositorie.save(user);
    }

    @Override
    public User saveSuperviseur(RegisterRequestSuperviseur request){
        if (user_repositorie.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Cet email est déjà utilisé par un autre compte.");
        }
        User user = new User();

        // Infos communes
        user.setNom(request.getNom());
        user.setPrenom(request.getPrenom());
        user.setEmail(request.getEmail());
        String hashedPassword = passwordEncoder.encode(request.getPassword());
        user.setPassword(hashedPassword);
        user.setTelephoneFixe(request.getTelephoneFixe());
        user.setTelephoneMobile(request.getTelephoneMobile());
        user.setAdresse(request.getAdresse());
        user.setRole(Role.SUPERVISEUR);

        //info superviseur
        user.setDepartement(request.getDepartement());
        return user_repositorie.save(user);
    }

    @Override
    public LoginResponse getUserForLogin(String email) {
        User user = user_repositorie.findByEmail(email).orElse(null);

        if (user == null) {
            return null;
        }

        LoginResponse response = new LoginResponse();
        response.setId(user.getId());
        response.setEmail(user.getEmail());
        response.setPassword(user.getPassword());
        response.setRole(user.getRole().name());

        return response;
    }

    @Override
    public UserResetPasswordInfo getUserForResetPassword(String email) {
        User user = user_repositorie.findByEmail(email).orElse(null);

        if (user == null) {
            return null;
        }

        UserResetPasswordInfo response = new UserResetPasswordInfo();
        response.setId(user.getId());
        response.setEmail(user.getEmail());
        response.setRole(user.getRole().name());
        response.setFaceDescriptor(user.getFaceDescriptor());

        return response;
    }

    @Override
    public void updatePassword(String email, String newPassword) {
        User user = user_repositorie.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'email : " + email));

        user.setPassword(newPassword); // Le mot de passe est déjà haché par ms-authentication
        user_repositorie.save(user);
    }

    @Override
    public String getRoleByEmail(String email){
        User user=user_repositorie.findByEmail(email).orElse(null);
        return user.getRole().name();
    }
}
