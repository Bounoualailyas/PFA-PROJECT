package com.example.msdossier.controller;

import com.example.msdossier.dto.DashboardStatsDTO;
import com.example.msdossier.dto.DemandeFranchiseDTO;
import com.example.msdossier.dto.AgentChargeDTO;
import com.example.msdossier.service.SuperviseurDossierService;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/superviseur/dossiers")
public class SuperviseurDossierController {

    private final SuperviseurDossierService service;

    public SuperviseurDossierController(
            SuperviseurDossierService service) {

        this.service = service;
    }

    // =========================================================
    // TOUTES LES DEMANDES
    // =========================================================

    @GetMapping
    @PreAuthorize("hasRole('SUPERVISEUR')")
    public ResponseEntity<List<DemandeFranchiseDTO>>
    getToutesLesDemandes()
    {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        System.out.println(">>> Utilisateur : " + auth.getName());
        System.out.println(">>> Autorités réelles : " + auth.getAuthorities());
        return ResponseEntity.ok(service.getToutesLesDemandes());
    }

    // =========================================================
    // EN ATTENTE
    // =========================================================

    @GetMapping("/en-attente")
    @PreAuthorize("hasRole('SUPERVISEUR')")
    public ResponseEntity<List<DemandeFranchiseDTO>>
    getDemandesEnAttente() {
        return ResponseEntity.ok(service.getDemandesEnAttenteAffectation());
    }

    // =========================================================
    // AFFECTEES
    // =========================================================

    @GetMapping("/affectees")
    @PreAuthorize("hasRole('SUPERVISEUR')")
    public ResponseEntity<List<DemandeFranchiseDTO>>
    getDemandesAffectees() {

        return ResponseEntity.ok(
                service.getDemandesAffectees()
        );
    }

    // =========================================================
    // DETAIL
    // =========================================================

    @GetMapping("/{numeroDfd}")
    @PreAuthorize("hasRole('SUPERVISEUR')")
    public ResponseEntity<DemandeFranchiseDTO>
    getDemande(@PathVariable String numeroDfd) {
        return ResponseEntity.ok(service.getDemandeByNumero(numeroDfd));
    }

    // =========================================================
    // AGENTS
    // =========================================================

    @GetMapping("/agents")
    @PreAuthorize("hasRole('SUPERVISEUR')")
    public ResponseEntity<?> getAgents() {

        return ResponseEntity.ok(
                service.getTousLesAgents()
        );
    }

    // =========================================================
    // AFFECTER
    // =========================================================

    @PutMapping("/{numeroDfd}/affecter")
    @PreAuthorize("hasRole('SUPERVISEUR')")
    public ResponseEntity<DemandeFranchiseDTO>
    affecterAgent(

            @PathVariable String numeroDfd,

            @RequestParam String agentEmail,

            @RequestHeader("X-User-Id")
            String superviseurEmail) {

        return ResponseEntity.ok(
                service.affecterAgent(
                        numeroDfd,
                        agentEmail,
                        superviseurEmail
                )
        );
    }

    // =========================================================
    // REAFFECTER
    // =========================================================

    @PutMapping("/{numeroDfd}/reaffecter")
    @PreAuthorize("hasRole('SUPERVISEUR')")
    public ResponseEntity<DemandeFranchiseDTO>
    reaffecterAgent(

            @PathVariable String numeroDfd,

            @RequestParam String nouvelAgentEmail,

            @RequestHeader("X-User-Id")
            String superviseurEmail) {

        return ResponseEntity.ok(
                service.reaffecterAgent(
                        numeroDfd,
                        nouvelAgentEmail,
                        superviseurEmail
                )
        );
    }

    // =========================================================
    // REJETER
    // =========================================================

    @PutMapping("/{numeroDfd}/rejeter")
    @PreAuthorize("hasRole('SUPERVISEUR')")
    public ResponseEntity<DemandeFranchiseDTO>
    rejeterDemande(

            @PathVariable String numeroDfd,

            @RequestParam String motif,

            @RequestHeader("X-User-Id")
            String superviseurEmail) {

        return ResponseEntity.ok(
                service.rejeterDemande(
                        numeroDfd,
                        motif,
                        superviseurEmail
                )
        );
    }

    // =========================================================
    // STATISTIQUES
    // =========================================================

    @GetMapping("/stats")
    @PreAuthorize("hasRole('SUPERVISEUR')")
    public ResponseEntity<DashboardStatsDTO>
    getStats()
    {
        return ResponseEntity.ok(service.getStatistiquesGlobales());
    }

    // =========================================================
    // CHARGE AGENTS
    // =========================================================

    @GetMapping("/charge-agents")
    @PreAuthorize("hasRole('SUPERVISEUR')")
    public ResponseEntity<List<AgentChargeDTO>>
    getChargeAgents() {

        return ResponseEntity.ok(
                service.getChargeAgents()
        );
    }

    // =========================================================
    // CSV
    // =========================================================

    @GetMapping("/export/csv")
    @PreAuthorize("hasRole('SUPERVISEUR')")
    public ResponseEntity<byte[]> exporterCsv() {

        byte[] csv =
                service.exporterDemandesCsv();

        return ResponseEntity.ok().header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=demandes_franchise.csv")
                .contentType(
                        MediaType.parseMediaType(
                                "text/csv; charset=UTF-8"
                        )
                )
                .body(csv);
    }
}