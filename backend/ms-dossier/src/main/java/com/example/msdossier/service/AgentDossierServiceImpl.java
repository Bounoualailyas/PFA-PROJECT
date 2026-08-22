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

        String emailOperateur = demande.getOperateurEmail();
        String objet="[PORTNET] Mise à jour de votre demande N°"+numeroDfd;
        String contenue="« Votre dossier n° " + numeroDfd +" a été traité. Veuillez consulter votre compte pour en savoir plus.";
        emailService.sendOtpEmail(emailOperateur, objet, contenue);

        return toDto(updated);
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