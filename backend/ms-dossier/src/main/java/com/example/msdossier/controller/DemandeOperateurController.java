package com.example.msdossier.controller;

import com.example.msdossier.dto.DemandeFranchiseDTO;
import com.example.msdossier.entity.DemandeFranchise;
import com.example.msdossier.entity.Document;
import com.example.msdossier.service.OperateurDossierService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/operateurs/dossiers")

public class DemandeOperateurController {

    private final OperateurDossierService operateurDossierService;

    public DemandeOperateurController(
            OperateurDossierService operateurDossierService) {

        this.operateurDossierService =
                operateurDossierService;
    }

    private String extractEmail(String headerValue) {
        if (headerValue == null ||
                headerValue.isBlank()) {
            return null;
        }
        try {

            return URLDecoder
                    .decode(
                            headerValue,
                            StandardCharsets.UTF_8
                    )
                    .trim();

        } catch (Exception e) {

            return headerValue.trim();
        }
    }

    @PostMapping("/brouillon")
    @PreAuthorize("hasRole('OPERATEUR')")
    public ResponseEntity<?> creeBrouillon(

            @RequestBody DemandeFranchiseDTO dto,

            @RequestHeader(
                    value = "X-User-Id",
                    required = false
            )
            String operateurHeader) {

        String email =
                extractEmail(operateurHeader);

        if (email == null) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "L'en-tête X-User-Id " +
                                    "(email de l'opérateur) est obligatoire."
                    );
        }

        try {

            DemandeFranchiseDTO demande =
                    operateurDossierService
                            .creeDemandeBrouillon(
                                    dto,
                                    email
                            );

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(demande);

        } catch (RuntimeException e) {

            e.printStackTrace();

            return ResponseEntity
                    .badRequest()
                    .body(e.getMessage());
        }
    }


    @GetMapping
    @PreAuthorize("hasRole('OPERATEUR')")
    public ResponseEntity<?> getMesDemandes(

            @RequestHeader(
                    value = "X-User-Id",
                    required = false
            )
            String operateurHeader) {

        String email =
                extractEmail(operateurHeader);

        if (email == null) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "L'en-tête X-User-Id " +
                                    "(email) est obligatoire."
                    );
        }

        try {

            System.out.println(
                    "========================================"
            );

            System.out.println(
                    "📧 Email opérateur reçu : " + email
            );

            System.out.println(
                    "========================================"
            );

            List<DemandeFranchiseDTO> demandes =
                    operateurDossierService
                            .getDemandesParOperateur(email);

            System.out.println(
                    "📋 Nombre de demandes : "
                            + demandes.size()
            );

            return ResponseEntity.ok(demandes);

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(
                            "Erreur lors de la récupération " +
                                    "des demandes : "
                                    + e.getMessage()
                    );
        }
    }
    @GetMapping("/{numeroDfd}")
    @PreAuthorize("hasRole('OPERATEUR')")
    public ResponseEntity<?> getDemandeDetail(

            @PathVariable String numeroDfd,

            @RequestHeader(
                    value = "X-User-Id",
                    required = false
            )
            String operateurHeader) {

        String email =
                extractEmail(operateurHeader);

        if (email == null) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "L'en-tête X-User-Id " +
                                    "(email) est obligatoire."
                    );
        }

        try {

            DemandeFranchiseDTO demande =
                    operateurDossierService
                            .getDemandeParNumero(
                                    numeroDfd,
                                    email
                            );

            return ResponseEntity.ok(demande);

        } catch (RuntimeException e) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        }
    }
    @PutMapping("/{numeroDfd}/soumettre")
    @PreAuthorize("hasRole('OPERATEUR')")
    public ResponseEntity<?> soumettre(

            @PathVariable String numeroDfd,

            @RequestHeader(
                    value = "X-User-Id",
                    required = false
            )
            String operateurHeader) {

        String email =
                extractEmail(operateurHeader);

        if (email == null) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "L'en-tête X-User-Id " +
                                    "(email) est obligatoire."
                    );
        }

        try {

            DemandeFranchiseDTO demande =
                    operateurDossierService
                            .soumettreDemande(
                                    numeroDfd,
                                    email
                            );

            return ResponseEntity.ok(demande);

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(e.getMessage());
        }
    }
    @PutMapping("/{numeroDfd}")
    @PreAuthorize("hasRole('OPERATEUR')")
    public ResponseEntity<?> modifierDemande(

            @PathVariable String numeroDfd,

            @RequestBody DemandeFranchiseDTO dto,

            @RequestHeader(
                    value = "X-User-Id",
                    required = false
            )
            String operateurHeader) {

        String email =
                extractEmail(operateurHeader);

        if (email == null) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "L'en-tête X-User-Id " +
                                    "(email) est obligatoire."
                    );
        }

        try {

            DemandeFranchiseDTO demande =
                    operateurDossierService
                            .modifierDemandeBrouillon(
                                    numeroDfd,
                                    dto,
                                    email
                            );

            return ResponseEntity.ok(demande);

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(e.getMessage());
        }
    }

    @DeleteMapping("/{numeroDfd}")
    @PreAuthorize("hasRole('OPERATEUR')")
    public ResponseEntity<?> supprimerDemande(

            @PathVariable String numeroDfd,

            @RequestHeader(
                    value = "X-User-Id",
                    required = false
            )
            String operateurHeader) {

        String email =
                extractEmail(operateurHeader);

        if (email == null) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "L'en-tête X-User-Id " +
                                    "(email) est obligatoire."
                    );
        }

        try {

            operateurDossierService
                    .supprimerDemandeBrouillon(
                            numeroDfd,
                            email
                    );

            return ResponseEntity
                    .noContent()
                    .build();

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(e.getMessage());
        }
    }
    @GetMapping("/{numeroDfd}/pdf")
    @PreAuthorize("hasRole('OPERATEUR')")
    public ResponseEntity<byte[]> telechargerPdf(

            @PathVariable String numeroDfd,

            @RequestHeader(
                    value = "X-User-Id",
                    required = false
            )
            String operateurHeader) {

        String email = extractEmail(operateurHeader);

        if (email == null) {
            return ResponseEntity
                    .badRequest()
                    .contentType(MediaType.TEXT_PLAIN)
                    .body(
                            "L'en-tête X-User-Id est obligatoire."
                                    .getBytes(StandardCharsets.UTF_8)
                    );
        }

        try {

            byte[] pdfBytes =
                    operateurDossierService.genererPdfDossier(
                            numeroDfd,
                            email
                    );

            if (pdfBytes == null || pdfBytes.length == 0) {
                return ResponseEntity
                        .status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .contentType(MediaType.TEXT_PLAIN)
                        .body(
                                "Le PDF généré est vide."
                                        .getBytes(StandardCharsets.UTF_8)
                        );
            }

            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_PDF)
                    .contentLength(pdfBytes.length)
                    .header(
                            HttpHeaders.CONTENT_DISPOSITION,
                            "attachment; filename=\"Dossier_"
                                    + numeroDfd
                                    + ".pdf\""
                    )
                    .header(
                            HttpHeaders.CACHE_CONTROL,
                            "no-cache, no-store, must-revalidate"
                    )
                    .header(
                            HttpHeaders.PRAGMA,
                            "no-cache"
                    )
                    .body(pdfBytes);

        } catch (RuntimeException e) {

            e.printStackTrace();

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .contentType(MediaType.TEXT_PLAIN)
                    .body(
                            (
                                    "Erreur lors de la génération du PDF : "
                                            + e.getMessage()
                            ).getBytes(StandardCharsets.UTF_8)
                    );
        }
    }

    // =========================================================
    // UPLOAD DOCUMENT
    // =========================================================

    @PostMapping(
            value = "/{numeroDfd}/documents/upload",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    @PreAuthorize("hasRole('OPERATEUR')")
    public ResponseEntity<?> uploadDocument(
            @PathVariable String numeroDfd,
            @RequestParam("file") MultipartFile file,
            @RequestParam("typeDocument") String typeDocument,
            @RequestParam(value = "description", required = false) String description,
            @RequestHeader(value = "X-User-Id", required = false) String operateurHeader) {

        String email = operateurHeader; // ou votre méthode d'extraction

        if (email == null) {
            return ResponseEntity.badRequest().body("L'en-tête X-User-Id est obligatoire.");
        }

        try {
            Document document = operateurDossierService.ajouterDocumentPhysique(
                    numeroDfd, typeDocument, description, file, email
            );

            // ✅ SOLUTION : Renvoyer un message simple au lieu de l'entité Document brute
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(Map.of("message", "Document téléversé avec succès", "nomFichier", document.getNomFichier()));

        } catch (RuntimeException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    @GetMapping("/{numeroDfd}/documents/{documentId}/download")
    public ResponseEntity<byte[]> telechargerDocument(
            @PathVariable String numeroDfd,
            @PathVariable Long documentId,
            @RequestParam(required = false) String emailOperateur, // ou récupéré du token
            Principal principal) {

        // Récupérer l'e-mail de manière fiable (depuis Principal ou l'en-tête injecté)
        String operateurEmail = (principal != null) ? principal.getName() : emailOperateur;

        // Si vous stockez l'email dans le Principal/Token, utilisez-le directement :
        Document doc = operateurDossierService.getDocument(numeroDfd, documentId, operateurEmail);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + doc.getNomFichier() + "\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(doc.getContenu());
    }



}