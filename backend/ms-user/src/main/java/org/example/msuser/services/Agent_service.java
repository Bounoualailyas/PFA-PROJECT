package org.example.msuser.services;

import org.example.msuser.dto.Agent;

import java.util.List;

public interface Agent_service {
    Agent getAgentProfile(String email);

    List<Agent> getTousLesAgents();
}
