package com.example.msdossier.service;

import com.example.msdossier.client.UserRestClient;
import com.example.msdossier.dto.*;
import com.example.msdossier.entity.*;
import com.example.msdossier.repository.DecisionTracabiliteRepository;
import com.example.msdossier.repository.DemandeFranchiseRepository;
import com.example.msdossier.repository.HistoriqueDemandeRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class AgentDossierServiceImpl implements AgentDossierService {

    private final DemandeFranchiseRepository demandeRepository;
    private final HistoriqueDemandeRepository historiqueRepository;
    private final DecisionTracabiliteRepository decisionRepository;
    private final UserRestClient userRestClient;
    private final Email_service_implement emailService;

    public AgentDossierServiceImpl(
            DemandeFranchiseRepository demandeRepository,
            HistoriqueDemandeRepository historiqueRepository,
            DecisionTracabiliteRepository decisionRepository,
            UserRestClient userRestClient, Email_service_implement emailService) {

        this.demandeRepository = demandeRepository;
        this.historiqueRepository = historiqueRepository;
        this.decisionRepository = decisionRepository;
        this.userRestClient = userRestClient;
        this.emailService = emailService;
    }

    @Override
    @Transactional(readOnly = true)
    public List<DemandeFranchiseDTO> getDossiersAffectes(String agentEmail) {
        String email = normaliserEmail(agentEmail);

        try {
            AgentDTO agent = userRestClient.getAgentProfileByEmail(email);
            if (agent == null) {
                System.err.println("Agent non trouvé dans ms-user : " + email);
            }
        } catch (Exception e) {
            System.err.println("ms-user indisponible : " + e.getMessage());
        }

        List<DemandeFranchise> demandes = demandeRepository.findByAgentEmailIgnoreCase(email);
        return demandes.stream().map(this::toDto).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public DemandeFranchiseDTO getDossierParNumero(String numeroDfd, String agentEmail) {
        DemandeFranchise demande = getEntiteParNumeroEtAgent(numeroDfd, agentEmail);
        return toDto(demande);
    }

    @Override
    public DemandeFranchiseDTO ajouterCommentaire(String numeroDfd, String commentaire, String agentEmail) {
        DemandeFranchise demande = getEntiteParNumeroEtAgent(numeroDfd, agentEmail);
        String com = commentaire == null ? "" : commentaire.trim();

        if (com.isBlank()) {
            throw new IllegalArgumentException("Le commentaire ne peut pas être vide.");
        }

        demande.setCommentaireAgent(com);
        DemandeFranchise updated = demandeRepository.save(demande);

        addHistorique(updated, "Annotation ajoutée par l'agent : " + com, etatToString(updated.getEtat()));
        return toDto(updated);
    }

    @Override
    public DemandeFranchiseDTO statuerSurDemande(String numeroDfd, DecisionDemandeDTO decisionDTO, String agentEmail) {
        if (decisionDTO == null) {
            throw new IllegalArgumentException("Les données de décision sont obligatoires.");
        }

        if (decisionDTO.getNouvelleDecision() == null || decisionDTO.getNouvelleDecision().isBlank()) {
            throw new IllegalArgumentException("La nouvelle décision est obligatoire.");
        }

        DemandeFranchise demande = getEntiteParNumeroEtAgent(numeroDfd, agentEmail);

        String nouvelleDecision = decisionDTO.getNouvelleDecision().trim().toUpperCase();

        if (!nouvelleDecision.equals("APPROUVEE") &&
                !nouvelleDecision.equals("REJETEE") &&
                !nouvelleDecision.equals("REFUSEE") &&
                !nouvelleDecision.equals("INCOMPLETE") &&
                !nouvelleDecision.equals("COMPLEMENT_DEMANDE")) {

            throw new IllegalArgumentException(
                    "Décision invalide : " + nouvelleDecision + ". Valeurs autorisées : APPROUVEE, REJETEE, REFUSEE, INCOMPLETE, COMPLEMENT_DEMANDE."
            );
        }

        // Mapping de sécurité si le front envoie REJETEE vers l'enum REFUSEE
        if ("REJETEE".equals(nouvelleDecision)) {
            nouvelleDecision = "REFUSEE";
        }
        if ("INCOMPLETE".equals(nouvelleDecision)) {
            nouvelleDecision = "COMPLEMENT_DEMANDE";
        }
        if ("APPROUVEE".equals(nouvelleDecision)) {
            nouvelleDecision = "APPROUVEE";
        }


        String ancienEtat = etatToString(demande.getEtat());

        EtatDemande nouvelEtat;
        try {
            nouvelEtat = EtatDemande.valueOf(nouvelleDecision);
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("L'état " + nouvelleDecision + " n'existe pas dans EtatDemande.");
        }

        String commentaire = decisionDTO.getCommentaire() == null ? "" : decisionDTO.getCommentaire().trim();
        if (commentaire.isBlank()) {
            throw new IllegalArgumentException("Le motif de la décision est obligatoire.");
        }

        demande.setEtat(nouvelEtat);
        demande.setCommentaireAgent(commentaire);
        DemandeFranchise updated = demandeRepository.save(demande);

        DecisionTracabilite decision = new DecisionTracabilite();
        decision.setTypeDecision(nouvelleDecision);

        String departement = decisionDTO.getNomDepartement();
        decision.setNomDepartement((departement == null || departement.isBlank()) ? "ADMINISTRATION DOUANIÈRE" : departement.trim());

        String numeroVisa = decisionDTO.getNumeroVisa();
        decision.setNumeroVisa((numeroVisa != null && !numeroVisa.isBlank()) ? numeroVisa.trim() : null);

        decision.setDateDecision(LocalDateTime.now());
        decision.setCommantaire(commentaire);
        decision.setDemandeFranchise(updated);
        decisionRepository.save(decision);

        StringBuilder observation = new StringBuilder();
        observation.append("Décision prise par l'agent : ").append(nouvelleDecision)
                .append(" | Ancien état : ").append(ancienEtat)
                .append(" | Motif : ").append(commentaire);

        if (numeroVisa != null && !numeroVisa.isBlank()) {
            observation.append(" | N° Visa : ").append(numeroVisa.trim());
        }

        addHistorique(updated, observation.toString(), nouvelleDecision);

        envoyerEmailNotificationOperateur(demande.getOperateurEmail(), numeroDfd, nouvelleDecision, commentaire, numeroVisa);

        return toDto(updated);
    }

    private void envoyerEmailNotificationOperateur(String emailOperateur, String numeroDfd, String decision, String motif, String numeroVisa) {
        try {
            String objet = "🔔 [PORTNET] Décision concernant votre demande N° " + numeroDfd;
            String portalUrl = "http://localhost/operateur/dossiers/" + numeroDfd;

            String badgeColor = switch (decision) {
                case "APPROUVEE" -> "#28a745"; // Vert
                case "REFUSEE" -> "#dc3545";   // Rouge
                default -> "#ffc107";         // Orange
            };

            String libelleDecision = switch (decision) {
                case "APPROUVEE" -> "APPROUVÉE";
                case "REFUSEE" -> "REFUSÉE";
                case "COMPLEMENT_DEMANDE" -> "COMPLÉMENT DEMANDÉ";
                default -> decision;
            };

            String sectionVisa = (numeroVisa != null && !numeroVisa.isBlank())
                    ? "<p style='margin: 5px 0;'><strong>N° Visa Douanier :</strong> " + numeroVisa + "</p>"
                    : "";

            String contenuHtml = """
            <!DOCTYPE html>
            <html lang="fr">
            <head>
                <meta charset="UTF-8">
                <style>
                    body { font-family: 'Segoe UI', Arial, sans-serif; background-color: #f4f6f9; margin: 0; padding: 20px; }
                    .container { max-width: 600px; background-color: #ffffff; margin: 0 auto; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 10px rgba(0,0,0,0.05); }
                    .header { background-color: #1b365d; color: #ffffff; padding: 25px; text-align: center; }
                    .header h1 { margin: 0; font-size: 20px; font-weight: 600; text-transform: uppercase; }
                    .content { padding: 30px; color: #333333; line-height: 1.6; }
                    .status-badge { display: inline-block; background-color: %s; color: #ffffff; padding: 6px 16px; border-radius: 20px; font-weight: bold; font-size: 14px; margin-top: 10px; }
                    .details-box { background-color: #f8f9fa; border: 1px solid #e9ecef; padding: 20px; margin: 20px 0; border-radius: 6px; }
                    .btn-container { text-align: center; margin: 30px 0; }
                    .btn { background-color: #1b365d; color: #ffffff !important; text-decoration: none; padding: 12px 28px; border-radius: 5px; font-weight: bold; display: inline-block; }
                    .footer { background-color: #f8f9fa; border-top: 1px solid #eeeeee; padding: 15px; text-align: center; font-size: 12px; color: #777777; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>Portail Guichet Unique PORTNET</h1>
                    </div>
                    <div class="content">
                        <p>Bonjour,</p>
                        <p>Une décision a été rendue par l'Administration Douanière concernant votre dossier de franchise.</p>
                        
                        <div class="details-box">
                            <p style="margin: 5px 0;"><strong>N° de Dossier :</strong> %s</p>
                            %s
                            <p style="margin: 15px 0 5px 0;"><strong>Statut de la demande :</strong></p>
                            <span class="status-badge">%s</span>
                            
                            <hr style="border: 0; border-top: 1px solid #de2e2e00; margin: 15px 0;">
                            <p style="margin: 5px 0;"><strong>Motif / Remarque de l'agent :</strong></p>
                            <p style="margin: 5px 0; color: #555555; font-style: italic;">« %s »</p>
                        </div>
                        
                        <div class="btn-container">
                            <a href="%s" class="btn">Consulter mon dossier</a>
                        </div>
                        
                        <p>Cordialement,<br><strong>Service du Franchise Douaniere</strong></p>
                    </div>
                    <div class="footer">
                        <p>Ceci est un message automatique, merci de ne pas y répondre.<br>
                        © 2026 PORTNET S.A. - Administration des Douanes.</p>
                    </div>
                </div>
            </body>
            </html>
            """.formatted(badgeColor, numeroDfd, sectionVisa, libelleDecision, motif, portalUrl);

            emailService.sendHtmlEmail(emailOperateur, objet, contenuHtml);

        } catch (Exception e) {
            System.err.println("⚠️ Erreur envoi email statut dossier " + numeroDfd + " : " + e.getMessage());
        }
    }


    private DemandeFranchise getEntiteParNumeroEtAgent(String numeroDfd, String agentEmail) {
        if (numeroDfd == null || numeroDfd.isBlank()) {
            throw new IllegalArgumentException("Le numéro DFD est obligatoire.");
        }

        String email = normaliserEmail(agentEmail);
        DemandeFranchise demande = demandeRepository.findById(numeroDfd)
                .orElseThrow(() -> new RuntimeException("Demande non trouvée : " + numeroDfd));

        String emailAffecte = demande.getAgentEmail() == null ? "" : demande.getAgentEmail().trim().toLowerCase();

        if (!emailAffecte.equals(email)) {
            throw new RuntimeException("Accès non autorisé. Le dossier " + numeroDfd + " n'est pas affecté à " + email);
        }

        return demande;
    }

    private void addHistorique(DemandeFranchise demande, String observation, String etat) {
        HistoriqueDemande historique = new HistoriqueDemande();
        historique.setNumeroEchange(UUID.randomUUID().toString());
        historique.setFonction("AGENT_DOUANIER");
        historique.setEtatAtteint(etat);
        historique.setDateAction(LocalDateTime.now());
        historique.setObservation(observation);
        historique.setDemandeFranchise(demande);
        historiqueRepository.save(historique);
    }

    private String normaliserEmail(String email) {
        if (email == null || email.trim().isEmpty()) {
            throw new IllegalArgumentException("L'email de l'agent est obligatoire.");
        }
        return email.trim().toLowerCase();
    }

    private String etatToString(EtatDemande etat) {
        return etat == null ? null : etat.toString();
    }

    private DemandeFranchiseDTO toDto(DemandeFranchise d) {
        DemandeFranchiseDTO dto = new DemandeFranchiseDTO();
        dto.setNumeroDfd(d.getNumeroDfd());
        dto.setCategorie(d.getCategorie());
        dto.setEtat(d.getEtat());
        dto.setDateCreation(d.getDateCreation());
        dto.setBureauDouanier(d.getBureauDouanier());
        dto.setExpediteur(d.getExpediteur());
        dto.setAdresseExpediteur(d.getAdresseExpediteur());
        dto.setDevise(d.getDevise());
        dto.setNumeroTitreDeChange(d.getNumeroTitreDeChange());
        dto.setCommentaire(d.getCommentaire());
        dto.setCommentaireAgent(d.getCommentaireAgent());
        dto.setOperateurId(d.getOperateurEmail());
        dto.setAgentId(d.getAgentEmail());
        dto.setSuperviseurId(d.getSuperviseurEmail());

        if (d.getMarchandises() != null) {
            dto.setMarchandises(d.getMarchandises().stream().map(this::toMarchandiseDto).toList());
        }

        if (d.getDocuments() != null) {
            dto.setDocuments(d.getDocuments().stream().map(this::toDocumentDtoSansContenu).toList());
        }

        if (d.getHistoriques() != null) {
            dto.setHistoriques(d.getHistoriques().stream().map(this::toHistoriqueDto).toList());
        }

        return dto;
    }

    private MarchandiseDTO toMarchandiseDto(Marchandise m) {
        MarchandiseDTO dto = new MarchandiseDTO();
        dto.setNomenclatureDouniere(m.getNomenclatureDouniere());
        dto.setDesignationCommerciale(m.getDesignationCommerciale());
        dto.setPoidsNet(m.getPoidsNet());
        dto.setUnitePoids(m.getUnitePoids());
        dto.setQuantiteNormalisee(m.getQuantiteNormalisee());
        dto.setUniteComplementaire(m.getUniteComplementaire());
        dto.setMontantFob(m.getMontantFob());
        dto.setMontantFret(m.getMontantFret());
        dto.setPaysProvenance(m.getPaysProvenance());
        dto.setPaysOrigine(m.getPaysOrigine());
        dto.setObservation(m.getObservation());
        return dto;
    }

    private DocumentDTO toDocumentDtoSansContenu(Document doc) {
        DocumentDTO dto = new DocumentDTO();
        dto.setId(doc.getId() != null ? String.valueOf(doc.getId()) : null);
        dto.setNomFichier(doc.getNomFichier());
        dto.setTypeDocument(doc.getTypeDocument());
        dto.setExtension(doc.getExtension());
        dto.setDateAjout(doc.getDateAjout());
        dto.setDescription(doc.getDescription());
        return dto;
    }

    private HistoriqueDTO toHistoriqueDto(HistoriqueDemande h) {
        HistoriqueDTO dto = new HistoriqueDTO();
        dto.setNumeroEchange(h.getNumeroEchange());
        dto.setFonction(h.getFonction());
        dto.setAction(h.getObservation());
        dto.setEtatAtteint(h.getEtatAtteint());
        dto.setDateAction(h.getDateAction());
        dto.setObservation(h.getObservation());
        dto.setUtilisateur(h.getFonction());
        return dto;
    }
    @Override
    @Transactional(readOnly = true)
    public List<HistoriqueDTO> getHistoriqueParDossier(
            String numeroDfd,
            String agentEmail) {

        // Vérifie l'existence et l'affectation du dossier à l'agent
        DemandeFranchise demande =
                getEntiteParNumeroEtAgent(
                        numeroDfd,
                        agentEmail
                );

        if (demande.getHistoriques() == null) {
            return List.of();
        }

        return demande.getHistoriques()
                .stream()
                .map(this::toHistoriqueDto)
                .toList();
    }
    @Override
    public Document getDocument(String numeroDfd, Long documentId, String operateurEmail) {
        // 1. Récupérer la demande
        DemandeFranchise demande = demandeRepository.findById(numeroDfd)
                .orElseThrow(() -> new RuntimeException("Demande introuvable : " + numeroDfd));

        // ⚠️ Vérification de l'opérateur supprimée pour permettre l'accès à tous

        // 2. Chercher le document et s'assurer qu'il appartient bien à cette demande
        return demande.getDocuments().stream()
                .filter(doc -> doc.getId().equals(documentId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Document introuvable avec l'ID : " + documentId));
    }
}