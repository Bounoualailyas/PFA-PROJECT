package com.example.msdossier.client;

import com.example.msdossier.dto.AgentDTO;
import com.example.msdossier.dto.OperateurDTO;
import com.example.msdossier.dto.SuperviseurDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

@FeignClient(name = "ms-user")
public interface UserRestClient {

    // =========================
    // OPERATEUR
    // =========================

    @GetMapping("/api/Operateur/{id}")
    OperateurDTO getUserById(
            @PathVariable("id") String id
    );

    @GetMapping("/api/Operateur/Profil/{email}")
    OperateurDTO getOperateurProfileByEmail(
            @PathVariable("email") String email
    );

    // =========================
    // SUPERVISEUR
    // =========================

    @GetMapping("/api/Superviseur/Profil/{email}")
    SuperviseurDTO getSuperviseurProfileByEmail(
            @PathVariable("email") String email
    );

    // =========================
    // AGENT
    // =========================

    @GetMapping("/api/Agent/Profil/{email}")
    AgentDTO getAgentProfileByEmail(
            @PathVariable("email") String email
    );

    @GetMapping("/api/Agent")
    List<AgentDTO> getTousLesAgents();
}