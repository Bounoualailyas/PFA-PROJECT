package org.example.msuser.controllers;

import org.example.msuser.dto.Agent;
import org.example.msuser.entities.User;
import org.example.msuser.repositories.User_repositorie;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/Agent")
public class Agent_controller {

    private final User_repositorie user_repositorie;

    @Autowired
    public Agent_controller(User_repositorie user_repositorie) {
        this.user_repositorie = user_repositorie;
    }

    @GetMapping("/Profil/{email}")
    public ResponseEntity<Agent> getAgentProfile(@PathVariable String email) {
        User user = user_repositorie.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        String role = (user.getRole() != null) ? user.getRole().toString().trim().toUpperCase() : "";
        boolean isAgent = "AGENT".equalsIgnoreCase(role) || "ROLE_AGENT".equalsIgnoreCase(role) || "1".equals(role);
        if (!isAgent) {
            throw new RuntimeException("L'utilisateur n'est pas un agent. Rôle trouvé : [" + role + "]");
        }

        Agent agent = new Agent();
        agent.setId(user.getId());
        agent.setNom(user.getNom());
        agent.setPrenom(user.getPrenom());
        agent.setEmail(user.getEmail());
        agent.setTelephoneFixe(user.getTelephoneFixe());
        agent.setTelephoneMobile(user.getTelephoneMobile());
        agent.setAdresse(user.getAdresse());
        agent.setMatricule(user.getMatricule());
        agent.setBureauRattachement(user.getBureauRattachement());

        return ResponseEntity.ok(agent);
    }
}
