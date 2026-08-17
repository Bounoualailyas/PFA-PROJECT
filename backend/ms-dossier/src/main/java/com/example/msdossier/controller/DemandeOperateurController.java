package com.example.msdossier.controller;

import com.example.msdossier.dto.DemandeFranchiseDTO;
import com.example.msdossier.entity.DemandeFranchise;
import com.example.msdossier.entity.Document;
import com.example.msdossier.service.OperateurDossierService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.security.Principal;

@RestController
@RequestMapping("/api/operateurs/dossiers")
public class DemandeOperateurController {

    private final OperateurDossierService operateurDossierService;

    public DemandeOperateurController(OperateurDossierService operateurDossierService) {
        this.operateurDossierService = operateurDossierService;
    }

    /**
     * Méthode utilitaire pour nettoyer et décoder l'email reçu dans le header X-User-Id
     */
    private String extractEmail(String headerValue) {
        if (headerValue == null || headerValue.isBlank()) {
            return null;
        }
        return URLDecoder.decode(headerValue, StandardCharsets.UTF_8).trim();
    }

    @PostMapping("/brouillon")
    public ResponseEntity<?> creeBrouillon(
            @RequestBody DemandeFranchiseDTO dto,
            @RequestHeader(value = "X-User-Id", required = false) String operateurHeader) {

        String email = extractEmail(operateurHeader);
        if (email == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("L'en-tête X-User-Id (email de l'opérateur) est obligatoire.");
        }

        try {
            DemandeFranchise demande = operateurDossierService.creeDemandeBrouillon(dto, email);
            return ResponseEntity.status(HttpStatus.CREATED).body(demande);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @PutMapping("/{numeroDfd}/soumettre")
    public ResponseEntity<?> soumettre(
            @PathVariable String numeroDfd,
            @RequestHeader(value = "X-User-Id", required = false) String operateurHeader) {

        String email = extractEmail(operateurHeader);
        if (email == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("L'en-tête X-User-Id (email) est obligatoire.");
        }

        try {
            DemandeFranchise demande = operateurDossierService.soumettreDemande(numeroDfd, email);
            return ResponseEntity.ok(demande);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @GetMapping
    public ResponseEntity<?> getMesDemandes(
            @RequestHeader(value = "X-User-Id", required = false) String operateurHeader) {

        String email = extractEmail(operateurHeader);
        if (email == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("L'en-tête X-User-Id (email) est obligatoire pour récupérer vos dossiers.");
        }

        return ResponseEntity.ok(operateurDossierService.getDemandesParOperateur(email));
    }

    @GetMapping("/{numeroDfd}")
    public ResponseEntity<?> getDemandeDetail(
            @PathVariable String numeroDfd,
            @RequestHeader(value = "X-User-Id", required = false) String operateurHeader) {

        String email = extractEmail(operateurHeader);
        if (email == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("L'en-tête X-User-Id (email) est obligatoire.");
        }

        try {
            DemandeFranchise demande = operateurDossierService.getDemandeParNumero(numeroDfd, email);
            return ResponseEntity.ok(demande);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    /**
     * Endpoint pour télécharger la demande de franchise au format PDF
     */
    @GetMapping("/{numeroDfd}/pdf")
    public ResponseEntity<?> telechargerPdf(
            @PathVariable String numeroDfd,
            @RequestHeader(value = "X-User-Id", required = false) String operateurHeader) {

        String email = extractEmail(operateurHeader);
        if (email == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("L'en-tête X-User-Id (email) est obligatoire.");
        }

        try {
            byte[] pdfBytes = operateurDossierService.genererPdfDossier(numeroDfd, email);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("attachment", "Dossier_" + numeroDfd + ".pdf");
            headers.setCacheControl("must-revalidate, post-check=0, pre-check=0");

            return new ResponseEntity<>(pdfBytes, headers, HttpStatus.OK);

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }
    @PutMapping("/{numeroDfd}")
    public ResponseEntity<?> modifierDemande(
            @PathVariable String numeroDfd,
            @RequestBody DemandeFranchiseDTO dto,
            @RequestHeader(value = "X-User-Id", required = false) String operateurHeader) {

        String email = extractEmail(operateurHeader);
        if (email == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("L'en-tête X-User-Id (email) est obligatoire.");
        }

        try {
            DemandeFranchise demande = operateurDossierService.modifierDemandeBrouillon(numeroDfd, dto, email);
            return ResponseEntity.ok(demande);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @DeleteMapping("/{numeroDfd}")
    public ResponseEntity<?> supprimerDemande(
            @PathVariable String numeroDfd,
            @RequestHeader(value = "X-User-Id", required = false) String operateurHeader) {

        String email = extractEmail(operateurHeader);
        if (email == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("L'en-tête X-User-Id (email) est obligatoire.");
        }

        try {
            operateurDossierService.supprimerDemandeBrouillon(numeroDfd, email);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @PostMapping(value = "/{numeroDfd}/documents/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> uploadDocument(
            @PathVariable String numeroDfd,
            @RequestParam("file") MultipartFile file,
            @RequestParam("typeDocument") String typeDocument,
            @RequestParam(value = "description", required = false) String description,
            @RequestHeader(value = "X-User-Id", required = false) String operateurHeader) {

        String email = extractEmail(operateurHeader);
        if (email == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("L'en-tête X-User-Id (email) est obligatoire.");
        }

        try {
            Document document = operateurDossierService.ajouterDocumentPhysique(
                    numeroDfd, typeDocument, description, file, email);
            return ResponseEntity.status(HttpStatus.CREATED).body(document);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }
}