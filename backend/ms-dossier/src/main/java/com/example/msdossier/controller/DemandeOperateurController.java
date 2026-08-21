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
import java.util.List;

@RestController
@RequestMapping("/api/operateurs/dossiers")

public class DemandeOperateurController {

    private final OperateurDossierService operateurDossierService;

    public DemandeOperateurController(
            OperateurDossierService operateurDossierService) {

        this.operateurDossierService =
                operateurDossierService;
    }

    // =========================================================
    // EXTRAIRE EMAIL
    // =========================================================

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

    // =========================================================
    // LISTE MES DEMANDES
    // =========================================================

    @GetMapping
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
    public ResponseEntity<?> telechargerPdf(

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

            byte[] pdfBytes =
                    operateurDossierService
                            .genererPdfDossier(
                                    numeroDfd,
                                    email
                            );

            HttpHeaders headers =
                    new HttpHeaders();

            headers.setContentType(
                    MediaType.APPLICATION_PDF
            );

            headers.setContentDispositionFormData(
                    "attachment",
                    "Dossier_" +
                            numeroDfd +
                            ".pdf"
            );

            headers.setCacheControl(
                    "must-revalidate, " +
                            "post-check=0, " +
                            "pre-check=0"
            );

            return new ResponseEntity<>(
                    pdfBytes,
                    headers,
                    HttpStatus.OK
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(e.getMessage());
        }
    }

    // =========================================================
    // UPLOAD DOCUMENT
    // =========================================================

    @PostMapping(
            value = "/{numeroDfd}/documents/upload",
            consumes =
                    MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<?> uploadDocument(@PathVariable String numeroDfd,
                                            @RequestParam("file") MultipartFile file,
                                            @RequestParam("typeDocument") String typeDocument, @RequestParam(value = "description", required = false) String description,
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

            Document document =
                    operateurDossierService
                            .ajouterDocumentPhysique(
                                    numeroDfd,
                                    typeDocument,
                                    description,
                                    file,
                                    email
                            );

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(document);

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(e.getMessage());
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