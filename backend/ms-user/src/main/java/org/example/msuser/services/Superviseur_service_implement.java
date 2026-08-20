package org.example.msuser.services;

import org.example.msuser.dto.Operateur;
import org.example.msuser.dto.Superviseur;
import org.example.msuser.entities.User;
import org.example.msuser.repositories.User_repositorie;
import org.springframework.stereotype.Service;

@Service
public class Superviseur_service_implement implements Superviseur_service  {

    private final User_repositorie user_repositorie;

    public Superviseur_service_implement(User_repositorie user_repositorie) {
        this.user_repositorie = user_repositorie;
    }

    @Override
    public Superviseur getSuperviseurProfile(String email) {
        User user = user_repositorie.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));


        String userRoleStr = (user.getRole() != null) ? user.getRole().toString().trim().toUpperCase() : "";


        boolean isSuperviseur = "SUPERVISEUR".equalsIgnoreCase(userRoleStr)
                || "ROLE_SUPERVISEUR".equalsIgnoreCase(userRoleStr)
                || "2".equals(userRoleStr)
                || (user.getRole() instanceof Enum && ((Enum<?>) user.getRole()).name().equalsIgnoreCase("OPERATEUR"));

        if (!isSuperviseur) {
            throw new RuntimeException("L'utilisateur n'est pas un superviseur.");
        }
        return mapToSuperviseur(user);
    }
    private Superviseur mapToSuperviseur(User user) {

            Superviseur superviseur = new Superviseur();

            superviseur.setId(user.getId());
            superviseur.setNom(user.getNom());
            superviseur.setPrenom(user.getPrenom());
            superviseur.setEmail(user.getEmail());
            superviseur.setTelephoneFixe(user.getTelephoneFixe());
            superviseur.setTelephoneMobile(user.getTelephoneMobile());
            superviseur.setAdresse(user.getAdresse());

            // Infos spécifiques
            superviseur.setDepartement(user.getDepartement());

            return superviseur;

    }

}
