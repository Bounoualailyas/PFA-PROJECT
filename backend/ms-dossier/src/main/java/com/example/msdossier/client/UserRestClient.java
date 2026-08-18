package com.example.msdossier.client;

import com.example.msdossier.dto.AgentDTO;
import com.example.msdossier.dto.OperateurDTO;
import com.example.msdossier.dto.SuperviseurDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "ms-user", path = "/api/Operateur")
public interface UserRestClient {

    @GetMapping("/Profil/{email}")
    OperateurDTO getOperateurProfile(@PathVariable("email") String email);

    // Map correctement vers /api/Operateur/Profil/{email}
    @GetMapping("/Profil/{id}")
    OperateurDTO getUserById(@PathVariable("id") String id);

    @GetMapping("/Profil/{email}")
    SuperviseurDTO getSuperviseurProfileByEmail(@PathVariable("email") String email);

    @GetMapping("/Profil/{email}")
    OperateurDTO getOperateurProfileByEmail(@PathVariable("email") String operateurEmail);

    @GetMapping("/Profil/{email}")
    AgentDTO getAgentProfileByEmail(@PathVariable("email") String agentEmail);
}