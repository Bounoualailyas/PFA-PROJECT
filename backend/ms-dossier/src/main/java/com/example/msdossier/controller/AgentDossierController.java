package com.example.msdossier.controller;

import com.example.msdossier.dto.DecisionDemandeDTO;
import com.example.msdossier.dto.DemandeFranchiseDTO;
import com.example.msdossier.dto.HistoriqueDTO;
import com.example.msdossier.entity.Document;
import com.example.msdossier.service.AgentDossierService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/agent/dossiers")
public class AgentDossierController {

    private final AgentDossierService agentDossierService;

    public AgentDossierController(AgentDossierService agentDossierService) {
        this.agentDossierService = agentDossierService;
    }


    @GetMapping
    public ResponseEntity<List<DemandeFranchiseDTO>> getDossiersAffectes(

            @RequestHeader(value = "X-User-Id", required = false)
            String userId,

            @RequestHeader(value = "X-User-Email", required = false)
            String userEmail,

            @RequestParam(value = "agentEmail", required = false)
            String paramEmail) {

        String email = getEmail(userId, userEmail, paramEmail);

        if (email == null || email.isBlank()) {
            return ResponseEntity.badRequest().build();
        }

        List<DemandeFranchiseDTO> dossiers =
                agentDossierService.getDossiersAffectes(email);

        return ResponseEntity.ok(dossiers);
    }

    @GetMapping("/{numeroDfd}")
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<DemandeFranchiseDTO> getDossierParNumero(

            @PathVariable String numeroDfd,

            @RequestHeader(value = "X-User-Id", required = false)
            String userId,

            @RequestHeader(value = "X-User-Email", required = false)
            String userEmail,

            @RequestParam(value = "agentEmail", required = false)
            String paramEmail) {

        String email = getEmail(userId, userEmail, paramEmail);

        if (email == null || email.isBlank()) {
            return ResponseEntity.badRequest().build();
        }

        DemandeFranchiseDTO dossier =
                agentDossierService.getDossierParNumero(
                        numeroDfd,
                        email
                );

        return ResponseEntity.ok(dossier);
    }

    @PostMapping("/{numeroDfd}/commentaire")
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<DemandeFranchiseDTO> ajouterCommentaire(

            @PathVariable String numeroDfd,

            @RequestBody CommentaireRequest request,

            @RequestHeader(value = "X-User-Id", required = false)
            String userId,

            @RequestHeader(value = "X-User-Email", required = false)
            String userEmail,

            @RequestParam(value = "agentEmail", required = false)
            String paramEmail) {

        String email = getEmail(userId, userEmail, paramEmail);

        if (email == null || email.isBlank()) {
            return ResponseEntity.badRequest().build();
        }

        if (request == null ||
                request.getCommentaire() == null ||
                request.getCommentaire().isBlank()) {

            return ResponseEntity.badRequest().build();
        }

        DemandeFranchiseDTO dto =
                agentDossierService.ajouterCommentaire(
                        numeroDfd,
                        request.getCommentaire(),
                        email
                );

        return ResponseEntity.ok(dto);
    }

    @PutMapping("/{numeroDfd}/decision")
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<DemandeFranchiseDTO> statuerSurDemande(

            @PathVariable String numeroDfd,

            @RequestBody DecisionDemandeDTO decisionDTO,

            @RequestHeader(value = "X-User-Id", required = false)
            String userId,

            @RequestHeader(value = "X-User-Email", required = false)
            String userEmail,

            @RequestParam(value = "agentEmail", required = false)
            String paramEmail) {

        String email = getEmail(userId, userEmail, paramEmail);

        if (email == null || email.isBlank()) {
            return ResponseEntity.badRequest().build();
        }

        if (decisionDTO == null) {
            return ResponseEntity.badRequest().build();
        }

        DemandeFranchiseDTO dto =
                agentDossierService.statuerSurDemande(
                        numeroDfd,
                        decisionDTO,
                        email
                );

        return ResponseEntity.ok(dto);
    }

    private String getEmail(
            String userId,
            String userEmail,
            String paramEmail) {

        if (userEmail != null && !userEmail.isBlank()) {
            return userEmail.trim().toLowerCase();
        }

        if (userId != null && !userId.isBlank()) {
            return userId.trim().toLowerCase();
        }

        if (paramEmail != null && !paramEmail.isBlank()) {
            return paramEmail.trim().toLowerCase();
        }

        return null;
    }



    public static class CommentaireRequest {

        private String commentaire;

        public CommentaireRequest() {
        }

        public String getCommentaire() {
            return commentaire;
        }

        public void setCommentaire(String commentaire) {
            this.commentaire = commentaire;
        }
    }
    @GetMapping("/{numeroDfd}/historique")
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<List<HistoriqueDTO>> getHistoriqueDossier(
            @PathVariable String numeroDfd,
            Principal principal /* ou @RequestHeader("Authorization") / Email selon votre sécu */) {

        // Récupération de l'email de l'agent connecté
        String agentEmail = principal != null ? principal.getName() : "agent@douane.gov.ma";

        List<HistoriqueDTO> historique =
                agentDossierService.getHistoriqueParDossier(numeroDfd, agentEmail);

        return ResponseEntity.ok(historique);
    }

    @GetMapping("/{numeroDfd}/documents/{documentId}/download")
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<byte[]> telechargerDocumentAgent(
            @PathVariable String numeroDfd,
            @PathVariable Long documentId,
            Principal principal,
            @RequestParam(required = false) String emailAgent) {

        String email = (principal != null) ? principal.getName() : emailAgent;

        Document doc = agentDossierService.getDocument(numeroDfd, documentId, email);

        // 1. Vérification si le contenu binaire est présent
        if (doc.getContenu() == null || doc.getContenu().length == 0) {
            throw new RuntimeException("Le contenu du fichier est vide ou introuvable en base de données.");
        }

        // 2. Détection dynamique du type MIME selon l'extension si nécessaire
        MediaType mediaType = MediaType.APPLICATION_OCTET_STREAM;
        if (doc.getExtension() != null) {
            String ext = doc.getExtension().toLowerCase().replace(".", "");
            if ("pdf".equals(ext)) {
                mediaType = MediaType.APPLICATION_PDF;
            } else if ("jpg".equals(ext) || "jpeg".equals(ext)) {
                mediaType = MediaType.IMAGE_JPEG;
            } else if ("png".equals(ext)) {
                mediaType = MediaType.IMAGE_PNG;
            }
        }

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + doc.getNomFichier() + "\"")
                .contentType(mediaType)
                .body(doc.getContenu());
    }
}