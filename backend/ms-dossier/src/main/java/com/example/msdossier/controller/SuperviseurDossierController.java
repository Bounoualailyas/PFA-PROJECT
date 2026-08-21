package com.example.msdossier.controller;

import com.example.msdossier.dto.AgentDTO;
import com.example.msdossier.dto.DashboardStatsDTO;
import com.example.msdossier.dto.DemandeFranchiseDTO;
import com.example.msdossier.service.SuperviseurDossierService;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/superviseur/dossiers")
public class SuperviseurDossierController {

    private final SuperviseurDossierService service;

    public SuperviseurDossierController(SuperviseurDossierService service) {
        this.service = service;
    }

    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsDTO> getStatistiquesGlobales() {
        return ResponseEntity.ok(service.getStatistiquesGlobales());
    }

    @GetMapping("/export/csv")
    public ResponseEntity<byte[]> exporterCsv() {
        byte[] csvData = service.exporterDemandesCsv();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=demandes_franchise.csv")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(csvData);
    }

    @GetMapping
    public ResponseEntity<List<DemandeFranchiseDTO>> getToutesLesDemandes() {
        return ResponseEntity.ok(service.getToutesLesDemandes());
    }

    @GetMapping("/en-attente")
    public ResponseEntity<List<DemandeFranchiseDTO>> getDemandesEnAttente() {
        return ResponseEntity.ok(service.getDemandesEnAttenteAffectation());
    }

    @GetMapping("/affectees")
    public ResponseEntity<List<DemandeFranchiseDTO>> getDemandesAffectees() {
        return ResponseEntity.ok(service.getDemandesAffectees());
    }

    @GetMapping("/{numeroDfd}")
    public ResponseEntity<DemandeFranchiseDTO> getDemandeByNumero(@PathVariable String numeroDfd) {
        return ResponseEntity.ok(service.getDemandeByNumero(numeroDfd));
    }

    @GetMapping("/agents")
    public ResponseEntity<List<AgentDTO>> getTousLesAgents() {
        return ResponseEntity.ok(service.getTousLesAgents());
    }

    @PutMapping("/{numeroDfd}/affecter")
    public ResponseEntity<DemandeFranchiseDTO> affecterAgent(
            @PathVariable String numeroDfd,
            @RequestParam String agentEmail,
            @RequestHeader(value = "X-User-Id", required = false) String superviseurHeaderId,
            @RequestHeader(value = "X-User-Email", required = false) String superviseurHeaderEmail) {

        String emailFinal = (superviseurHeaderId != null && !superviseurHeaderId.isBlank())
                ? superviseurHeaderId : superviseurHeaderEmail;

        return ResponseEntity.ok(service.affecterAgent(numeroDfd, agentEmail, emailFinal));
    }

    @PutMapping("/{numeroDfd}/reaffecter")
    public ResponseEntity<DemandeFranchiseDTO> reaffecterAgent(
            @PathVariable String numeroDfd,
            @RequestParam String nouvelAgentEmail,
            @RequestHeader(value = "X-User-Id", required = false) String superviseurHeaderId,
            @RequestHeader(value = "X-User-Email", required = false) String superviseurHeaderEmail) {

        String emailFinal = (superviseurHeaderId != null && !superviseurHeaderId.isBlank())
                ? superviseurHeaderId : superviseurHeaderEmail;

        return ResponseEntity.ok(service.reaffecterAgent(numeroDfd, nouvelAgentEmail, emailFinal));
    }

    @PutMapping("/{numeroDfd}/rejeter")
    public ResponseEntity<DemandeFranchiseDTO> rejeterDemande(
            @PathVariable String numeroDfd,
            @RequestParam String motif,
            @RequestHeader(value = "X-User-Id", required = false) String superviseurHeaderId,
            @RequestHeader(value = "X-User-Email", required = false) String superviseurHeaderEmail) {

        String emailFinal = (superviseurHeaderId != null && !superviseurHeaderId.isBlank())
                ? superviseurHeaderId : superviseurHeaderEmail;

        return ResponseEntity.ok(service.rejeterDemande(numeroDfd, motif, emailFinal));
    }
}