package com.example.msdossier.controller;

import com.example.msdossier.entity.DemandeFranchise;
import com.example.msdossier.service.SuperviseurDossierService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/superviseur/dossiers")
public class SuperviseurDossierController {

    private final SuperviseurDossierService superviseurService;

    public SuperviseurDossierController(SuperviseurDossierService superviseurService) {
        this.superviseurService = superviseurService;
    }

    @GetMapping("/en-attente")
    public ResponseEntity<List<DemandeFranchise>> getDemandesEnAttente() {
        return ResponseEntity.ok(superviseurService.getDemandesEnAttenteAffectation());
    }

    @GetMapping("/{numeroDfd}")
    public ResponseEntity<DemandeFranchise> getDemandeDetail(@PathVariable String numeroDfd) {
        return ResponseEntity.ok(superviseurService.getDemandeByNumero(numeroDfd));
    }

    @PutMapping("/{numeroDfd}/affecter")
    public ResponseEntity<DemandeFranchise> affecterAgent(
            @PathVariable String numeroDfd,
            @RequestParam String agentEmail,
            @RequestHeader("X-User-Email") String superviseurEmail) {

        return ResponseEntity.ok(superviseurService.affecterAgent(numeroDfd, agentEmail, superviseurEmail));
    }

    @PutMapping("/{numeroDfd}/reaffecter")
    public ResponseEntity<DemandeFranchise> reaffecterAgent(
            @PathVariable String numeroDfd,
            @RequestParam String nouvelAgentEmail,
            @RequestHeader("X-User-Email") String superviseurEmail) {

        return ResponseEntity.ok(superviseurService.reaffecterAgent(numeroDfd, nouvelAgentEmail, superviseurEmail));
    }
}