package com.example.msdossier.client;

import com.example.msdossier.dto.AgentDTO;
import com.example.msdossier.dto.OperateurDTO;
import com.example.msdossier.dto.SuperviseurDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;

@FeignClient(name = "ms-user")
public interface UserRestClient {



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

    @GetMapping("/api/Agent/tous-agents")
    List<AgentDTO> getTousLesAgents();

    @GetMapping("/users/exists")
    boolean existsByEmail(@RequestParam("email") String email);

    @GetMapping("/users/get-role")
    String getRoleByEmail(@RequestParam("email") String email);
}