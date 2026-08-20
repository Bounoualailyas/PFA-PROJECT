package org.example.msuser.services;

import org.example.msuser.dto.Agent;
import org.example.msuser.dto.Superviseur;
import org.example.msuser.entities.User;
import org.example.msuser.repositories.User_repositorie;
import org.springframework.stereotype.Service;

@Service
public class Agent_service_implement implements Agent_service {

    private final User_repositorie user_repositorie;

    public Agent_service_implement(User_repositorie user_repositorie) {
        this.user_repositorie = user_repositorie;
    }

    @Override
    public Agent getAgentProfile(String email) {
        User user = user_repositorie.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));


        String userRoleStr = (user.getRole() != null) ? user.getRole().toString().trim().toUpperCase() : "";


        boolean isAgent = "AGENT".equalsIgnoreCase(userRoleStr)
                || "ROLE_AGENT".equalsIgnoreCase(userRoleStr)
                || "1".equals(userRoleStr)
                || (user.getRole() instanceof Enum && ((Enum<?>) user.getRole()).name().equalsIgnoreCase("OPERATEUR"));

        if (!isAgent) {
            throw new RuntimeException("L'utilisateur n'est pas un agent.");
        }
        return mapToAgent(user);
    }
    private Agent mapToAgent(User user) {

        Agent agent = new Agent();

        agent.setId(user.getId());
        agent.setNom(user.getNom());
        agent.setPrenom(user.getPrenom());
        agent.setEmail(user.getEmail());
        agent.setTelephoneFixe(user.getTelephoneFixe());
        agent.setTelephoneMobile(user.getTelephoneMobile());
        agent.setAdresse(user.getAdresse());

        // Infos spécifiques
        agent.setMatricule(user.getMatricule());
        agent.setBureauRattachement(user.getBureauRattachement());

        return agent;
    }
}
