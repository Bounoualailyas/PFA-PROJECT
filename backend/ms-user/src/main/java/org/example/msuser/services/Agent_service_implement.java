package org.example.msuser.services;

import org.example.msuser.dto.Agent;
import org.example.msuser.entities.User;
import org.example.msuser.repositories.User_repositorie;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class Agent_service_implement implements Agent_service {

    private final User_repositorie user_repositorie;

    public Agent_service_implement(User_repositorie user_repositorie) {
        this.user_repositorie = user_repositorie;
    }

    private boolean isUserAgent(User user) {
        if (user == null || user.getRole() == null) {
            return false;
        }

        String userRoleStr = user.getRole().toString().trim().toUpperCase();

        // Si le rôle est une Enum, on récupère le name()
        if (user.getRole() instanceof Enum<?>) {
            userRoleStr = ((Enum<?>) user.getRole()).name().toUpperCase();
        }

        return "AGENT".equals(userRoleStr)
                || "ROLE_AGENT".equals(userRoleStr)
                || "1".equals(userRoleStr);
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

        // Infos spécifiques Agent
        agent.setMatricule(user.getMatricule());
        agent.setBureauRattachement(user.getBureauRattachement());

        return agent;
    }

    @Override
    public Agent getAgentProfile(String email) {
        User user = user_repositorie.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        if (!isUserAgent(user)) {
            throw new RuntimeException("L'utilisateur n'est pas un agent.");
        }
        return mapToAgent(user);
    }

    @Override
    public List<Agent> getTousLesAgents() {
        return user_repositorie.findAll()
                .stream()
                .filter(this::isUserAgent)
                .map(this::mapToAgent)
                .toList();
    }
}