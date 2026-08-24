package org.example.msuser.controllers;

import org.example.msuser.dto.Agent;
import org.example.msuser.services.Agent_service_implement;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/Agent")
public class Agent_controller {
    Agent_service_implement agent_service_implement;

    @Autowired
    public Agent_controller(Agent_service_implement agent_service_implement) {
        this.agent_service_implement = agent_service_implement;
    }

    @GetMapping("/Profil/{email}")
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<Agent> getAgentProfile(@PathVariable String email) {
        Agent agent= agent_service_implement.getAgentProfile(email);
        return ResponseEntity.ok(agent);
    }

    @GetMapping("/tous-agents")
    public ResponseEntity<List<Agent>> getTousLesAgents() {
        List<Agent> agents = agent_service_implement.getTousLesAgents();
        return ResponseEntity.ok(agents);
    }
}
