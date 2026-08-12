package org.example.msuser.services;

import org.example.msuser.dto.Operateur;
import org.example.msuser.entities.User;
import org.example.msuser.repositories.User_repositorie;
import org.springframework.stereotype.Service;

@Service
public class Operateur_service_implement implements Operateur_service {

    private final User_repositorie user_repositorie;

    public Operateur_service_implement(User_repositorie user_repositorie) {
        this.user_repositorie = user_repositorie;
    }

    @Override
    public Operateur getOperateurProfile(String email) {
        User user = user_repositorie.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        // Convertit le rôle en chaîne de caractères sécurisée (pour éviter les NullPointerException)
        String userRoleStr = (user.getRole() != null) ? user.getRole().toString().trim().toUpperCase() : "";

// Vérifie tous les formats possibles : "OPERATEUR", "ROLE_OPERATEUR", "0", ou si c'est un Enum
        boolean isOperateur = "OPERATEUR".equalsIgnoreCase(userRoleStr)
                || "ROLE_OPERATEUR".equalsIgnoreCase(userRoleStr)
                || "0".equals(userRoleStr)
                || (user.getRole() instanceof Enum && ((Enum<?>) user.getRole()).name().equalsIgnoreCase("OPERATEUR"));

        if (!isOperateur) {
            throw new RuntimeException("L'utilisateur n'est pas un opérateur. Rôle trouvé : [" + userRoleStr + "]");
        }
        return mapToOperateur(user);
    }

    private Operateur mapToOperateur(User user) {
        Operateur operateur = new Operateur();

        operateur.setId(user.getId());
        operateur.setNom(user.getNom());
        operateur.setPrenom(user.getPrenom());
        operateur.setEmail(user.getEmail());
        operateur.setTelephoneFixe(user.getTelephoneFixe());
        operateur.setTelephoneMobile(user.getTelephoneMobile());
        operateur.setAdresse(user.getAdresse());

        // Infos spécifiques
        operateur.setRaisonSociale(user.getRaisonSociale());
        operateur.setCentreRC(user.getCentreRC());
        operateur.setNumeroEnregistrement(user.getNumeroEnregistrement());
        operateur.setNumeroRC(user.getNumeroRC());
        operateur.setCodePIN(user.getCodePIN());
        operateur.setTaxeProfessionnelle(user.getTaxeProfessionnelle());
        operateur.setNumeroFichierDCE(user.getNumeroFichierDCE());
        operateur.setNumeroVoie(user.getNumeroVoie());
        operateur.setLibelleVoie(user.getLibelleVoie());
        operateur.setCodePostal(user.getCodePostal());
        operateur.setLocalite(user.getLocalite());

        return operateur;
    }

    @Override
    public User updateOperateurProfile(String email, Operateur operateur) {
        User user = user_repositorie.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        if (user.getRole() == null ||
                (!user.getRole().toString().equalsIgnoreCase("OPERATEUR") &&
                        !user.getRole().toString().equals("0"))) {
            throw new RuntimeException("L'utilisateur n'est pas un opérateur");
        }

        user.setNom(operateur.getNom());
        user.setPrenom(operateur.getPrenom());
        user.setTelephoneFixe(operateur.getTelephoneFixe());
        user.setTelephoneMobile(operateur.getTelephoneMobile());
        user.setAdresse(operateur.getAdresse());

        // Infos spécifiques (Sans modifier l'ID)
        user.setRaisonSociale(operateur.getRaisonSociale());
        user.setCentreRC(operateur.getCentreRC());
        user.setNumeroEnregistrement(operateur.getNumeroEnregistrement());
        user.setNumeroRC(operateur.getNumeroRC());
        user.setCodePIN(operateur.getCodePIN());
        user.setTaxeProfessionnelle(operateur.getTaxeProfessionnelle());
        user.setNumeroFichierDCE(operateur.getNumeroFichierDCE());
        user.setNumeroVoie(operateur.getNumeroVoie());
        user.setLibelleVoie(operateur.getLibelleVoie());
        user.setCodePostal(operateur.getCodePostal());
        user.setLocalite(operateur.getLocalite());

        return user_repositorie.save(user);
    }
}