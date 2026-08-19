package org.example.msuser.controllers;

import org.example.msuser.dto.Superviseur;
import org.example.msuser.entities.User;
import org.example.msuser.repositories.User_repositorie;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/Superviseur")
public class Superviseur_controller {

    private final User_repositorie user_repositorie;

    @Autowired
    public Superviseur_controller(User_repositorie user_repositorie) {
        this.user_repositorie = user_repositorie;
    }

    @GetMapping("/Profil/{email}")
    public ResponseEntity<Superviseur> getSuperviseurProfile(@PathVariable String email) {
        User user = user_repositorie.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        String role = (user.getRole() != null) ? user.getRole().toString().trim().toUpperCase() : "";
        boolean isSuperviseur = "SUPERVISEUR".equalsIgnoreCase(role) || "ROLE_SUPERVISEUR".equalsIgnoreCase(role) || "2".equals(role);
        if (!isSuperviseur) {
            throw new RuntimeException("L'utilisateur n'est pas un superviseur. Rôle trouvé : [" + role + "]");
        }

        Superviseur sup = new Superviseur();
        sup.setId(user.getId());
        sup.setNom(user.getNom());
        sup.setPrenom(user.getPrenom());
        sup.setEmail(user.getEmail());
        sup.setTelephoneFixe(user.getTelephoneFixe());
        sup.setTelephoneMobile(user.getTelephoneMobile());
        sup.setAdresse(user.getAdresse());
        sup.setDepartement(user.getDepartement());

        return ResponseEntity.ok(sup);
    }
}
