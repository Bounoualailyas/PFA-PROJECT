package com.example.msdossier.client;

import com.example.msdossier.dto.AgentDTO;
import com.example.msdossier.dto.OperateurDTO;
import com.example.msdossier.dto.SuperviseurDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "ms-user" )
public interface UserRestClient {

    @GetMapping("/api/Operateur/Profil/{email}")
    OperateurDTO getOperateurProfile(@PathVariable("email") String email);

        // Récupérer operateur par id (si nécessaire)
        @GetMapping("/api/Operateur/{id}")
    OperateurDTO getUserById(@PathVariable("id") String id);

        @GetMapping("/api/Superviseur/Profil/{email}")
    SuperviseurDTO getSuperviseurProfileByEmail(@PathVariable("email") String email);

        @GetMapping("/api/Operateur/Profil/{email}")
    OperateurDTO getOperateurProfileByEmail(@PathVariable("email") String operateurEmail);

        @GetMapping("/api/Agent/Profil/{email}")
    AgentDTO getAgentProfileByEmail(@PathVariable("email") String agentEmail);
}