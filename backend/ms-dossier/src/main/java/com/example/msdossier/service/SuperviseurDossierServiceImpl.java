package com.example.msdossier.service;

import com.example.msdossier.client.UserRestClient;
import com.example.msdossier.dto.*;
import com.example.msdossier.entity.*;
import com.example.msdossier.repository.DemandeFranchiseRepository;
import com.example.msdossier.repository.HistoriqueDemandeRepository;

import feign.FeignException;
import org.hibernate.Hibernate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
public class SuperviseurDossierServiceImpl implements SuperviseurDossierService {

    private final DemandeFranchiseRepository demandeRepository;
    private final HistoriqueDemandeRepository historiqueRepository;
    private final UserRestClient userRestClient;
    private final Email_service_implement emailService;

    public SuperviseurDossierServiceImpl(
            DemandeFranchiseRepository demandeRepository,
            HistoriqueDemandeRepository historiqueRepository,
            UserRestClient userRestClient, Email_service_implement emailService) {

        this.demandeRepository = demandeRepository;
        this.historiqueRepository = historiqueRepository;
        this.userRestClient = userRestClient;
        this.emailService= emailService;
    }

    // =========================================================
    // AGENTS
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public List<AgentDTO> getTousLesAgents() {

        try {

            List<AgentDTO> agents =
                    userRestClient.getTousLesAgents();

            return agents != null
                    ? agents
                    : Collections.emptyList();

        } catch (FeignException e) {

            throw new RuntimeException(
                    "Erreur lors de la récupération des agents depuis ms-user : "
                            + e.status(),
                    e
            );
        }
    }

    // =========================================================
    // TOUTES LES DEMANDES
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public List<DemandeFranchiseDTO> getToutesLesDemandes() {

        List<DemandeFranchise> demandes =
                demandeRepository.findAll();

        return demandes
                .stream()
                .map(this::toDtoListe)
                .toList();
    }

    // =========================================================
    // DEMANDES EN ATTENTE D'AFFECTATION
    //
    // IMPORTANT :
    // uniquement SOUMISE_MCE
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public List<DemandeFranchiseDTO> getDemandesEnAttenteAffectation() {

        List<DemandeFranchise> demandes =
                demandeRepository.findByEtat(
                        EtatDemande.SOUMISE_MCE
                );

        return demandes
                .stream()
                .map(this::toDtoListe)
                .toList();
    }

    // =========================================================
    // DEMANDES DEJA AFFECTEES
    // =========================================================


    @Override
    @Transactional(readOnly = true)
    public List<DemandeFranchiseDTO> getDemandesAffectees() {

        // Utilisation de la nouvelle méthode du Repository
        List<DemandeFranchise> demandes =
                demandeRepository.findByAgentEmailIsNotNull();

        return demandes
                .stream()
                .map(this::toDtoListe)
                .toList();
    }
    // =========================================================
    // DETAILS D'UNE DEMANDE
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public DemandeFranchiseDTO getDemandeByNumero(
            String numeroDfd) {

        DemandeFranchise demande =
                demandeRepository.findById(numeroDfd)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Demande introuvable : "
                                                + numeroDfd
                                )
                        );

        Hibernate.initialize(
                demande.getMarchandises()
        );

        Hibernate.initialize(
                demande.getDocuments()
        );

        Hibernate.initialize(
                demande.getHistoriques()
        );

        return toDtoDetail(demande);
    }

    // =========================================================
    // AFFECTER UN AGENT
    // =========================================================

    @Override
    public DemandeFranchiseDTO affecterAgent(
            String numeroDfd,
            String agentEmail,
            String superviseurEmail) {

        // -----------------------------------------------------
        // 1. Vérifier le superviseur via MS-USER
        // -----------------------------------------------------

        SuperviseurDTO superviseur =
                verifierSuperviseurExiste(
                        superviseurEmail
                );

        // -----------------------------------------------------
        // 2. Vérifier l'agent via MS-USER
        // -----------------------------------------------------

        AgentDTO agent =
                verifierAgentExiste(agentEmail);

        // -----------------------------------------------------
        // 3. Récupérer la demande
        // -----------------------------------------------------

        DemandeFranchise demande =
                demandeRepository.findById(numeroDfd)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Demande introuvable : "
                                                + numeroDfd
                                )
                        );

        // -----------------------------------------------------
        // 4. Vérifier qu'elle est bien en attente
        // -----------------------------------------------------

        if (demande.getEtat()
                != EtatDemande.SOUMISE_MCE) {

            throw new RuntimeException(
                    "Cette demande ne peut pas être affectée. "
                            + "État actuel : "
                            + demande.getEtat()
            );
        }

        // -----------------------------------------------------
        // 5. Affectation
        // -----------------------------------------------------

        String emailAgentFinal =
                agent.getEmail() != null
                        ? agent.getEmail()
                        : agentEmail;

        String emailSuperviseurFinal =
                superviseur.getEmail() != null
                        ? superviseur.getEmail()
                        : superviseurEmail;

        demande.setAgentEmail(
                emailAgentFinal
        );

        demande.setSuperviseurEmail(
                emailSuperviseurFinal
        );

        demande.setEtat(
                EtatDemande.AFFECTEE_AGENT
        );

        DemandeFranchise saved =
                demandeRepository.save(demande);

        // -----------------------------------------------------
        // 6. Historique
        // -----------------------------------------------------

        addHistorique(
                saved,
                "Demande affectée à l'agent "
                        + emailAgentFinal
                        + " par le superviseur "
                        + emailSuperviseurFinal,
                EtatDemande.AFFECTEE_AGENT.name()
        );
        String objet="Affectation du Dossier : "+numeroDfd;
        String contenue="Vous avez un nouveau dossier sous le numero :"+numeroDfd;
        emailService.sendOtpEmail(agentEmail, objet, contenue);

        return toDtoDetail(saved);
    }

    // =========================================================
    // REAFFECTER
    // =========================================================

    @Override
    public DemandeFranchiseDTO reaffecterAgent(
            String numeroDfd,
            String nouvelAgentEmail,
            String superviseurEmail) {

        SuperviseurDTO superviseur =
                verifierSuperviseurExiste(
                        superviseurEmail
                );

        AgentDTO agent =
                verifierAgentExiste(
                        nouvelAgentEmail
                );

        DemandeFranchise demande =
                demandeRepository.findById(numeroDfd)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Demande introuvable : "
                                                + numeroDfd
                                )
                        );

        String ancienAgent =
                demande.getAgentEmail();

        String nouvelAgent =
                agent.getEmail() != null
                        ? agent.getEmail()
                        : nouvelAgentEmail;

        demande.setAgentEmail(nouvelAgent);

        demande.setSuperviseurEmail(
                superviseur.getEmail() != null
                        ? superviseur.getEmail()
                        : superviseurEmail
        );

        demande.setEtat(
                EtatDemande.AFFECTEE_AGENT
        );

        DemandeFranchise saved =
                demandeRepository.save(demande);

        addHistorique(
                saved,
                "Réaffectation de l'agent "
                        + ancienAgent
                        + " vers "
                        + nouvelAgent
                        + " par le superviseur "
                        + superviseurEmail,
                EtatDemande.AFFECTEE_AGENT.name()
        );
        String objet="Affectation du Dossier : "+numeroDfd;
        String contenue="Vous avez un nouveau dossier sous le numero :"+numeroDfd;
        emailService.sendOtpEmail(nouvelAgentEmail, objet, contenue);

        return toDtoDetail(saved);
    }

    // =========================================================
    // REJETER
    // =========================================================

    @Override
    public DemandeFranchiseDTO rejeterDemande(
            String numeroDfd,
            String motif,
            String superviseurEmail) {

        SuperviseurDTO superviseur =
                verifierSuperviseurExiste(
                        superviseurEmail
                );

        DemandeFranchise demande =
                demandeRepository.findById(numeroDfd)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Demande introuvable : "
                                                + numeroDfd
                                )
                        );

        demande.setEtat(
                EtatDemande.REFUSEE
        );

        demande.setSuperviseurEmail(
                superviseur.getEmail() != null
                        ? superviseur.getEmail()
                        : superviseurEmail
        );

        DemandeFranchise saved =
                demandeRepository.save(demande);

        addHistorique(
                saved,
                "Demande rejetée par le superviseur "
                        + superviseurEmail
                        + ". Motif : "
                        + motif,
                EtatDemande.REFUSEE.name()
        );

        return toDtoDetail(saved);
    }

    // =========================================================
    // VERIFICATION SUPERVISEUR
    // =========================================================

    private SuperviseurDTO verifierSuperviseurExiste(
            String email) {

        try {

            SuperviseurDTO superviseur =
                    userRestClient
                            .getSuperviseurProfileByEmail(email);

            if (superviseur == null) {

                throw new RuntimeException(
                        "Superviseur introuvable dans ms-user : "
                                + email
                );
            }

            return superviseur;

        } catch (FeignException.NotFound e) {

            throw new RuntimeException(
                    "Profil superviseur non trouvé : "
                            + email
            );

        } catch (FeignException e) {

            throw new RuntimeException(
                    "Erreur ms-user ("
                            + e.status()
                            + ") lors de la vérification du superviseur"
            );
        }
    }

    // =========================================================
    // VERIFICATION AGENT
    // =========================================================

    private AgentDTO verifierAgentExiste(
            String email) {

        try {

            AgentDTO agent =
                    userRestClient
                            .getAgentProfileByEmail(email);

            if (agent == null) {

                throw new RuntimeException(
                        "Agent introuvable dans ms-user : "
                                + email
                );
            }

            return agent;

        } catch (FeignException.NotFound e) {

            throw new RuntimeException(
                    "Profil agent non trouvé : "
                            + email
            );

        } catch (FeignException e) {

            throw new RuntimeException(
                    "Erreur ms-user ("
                            + e.status()
                            + ") lors de la vérification de l'agent"
            );
        }
    }

    // =========================================================
    // HISTORIQUE
    // =========================================================

    private void addHistorique(
            DemandeFranchise demande,
            String observation,
            String etat) {

        HistoriqueDemande h =
                new HistoriqueDemande();

        h.setNumeroEchange(
                UUID.randomUUID().toString()
        );

        h.setFonction(
                "SUPERVISEUR"
        );

        h.setEtatAtteint(
                etat
        );

        h.setDateAction(
                LocalDateTime.now()
        );

        h.setObservation(
                observation
        );

        h.setDemandeFranchise(
                demande
        );

        historiqueRepository.save(h);
    }

    // =========================================================
    // DTO LISTE
    // =========================================================

    private DemandeFranchiseDTO toDtoListe(
            DemandeFranchise d) {

        DemandeFranchiseDTO dto =
                new DemandeFranchiseDTO();

        dto.setNumeroDfd(
                d.getNumeroDfd()
        );

        dto.setCategorie(
                d.getCategorie()
        );

        dto.setEtat(
                d.getEtat()
        );

        dto.setDateCreation(
                d.getDateCreation()
        );

        dto.setBureauDouanier(
                d.getBureauDouanier()
        );

        dto.setExpediteur(
                d.getExpediteur()
        );

        dto.setAdresseExpediteur(
                d.getAdresseExpediteur()
        );

        dto.setDevise(
                d.getDevise()
        );

        dto.setNumeroTitreDeChange(
                d.getNumeroTitreDeChange()
        );

        dto.setCommentaire(
                d.getCommentaire()
        );

        dto.setOperateurId(
                d.getOperateurEmail()
        );

        dto.setAgentId(
                d.getAgentEmail()
        );

        dto.setSuperviseurId(
                d.getSuperviseurEmail()
        );

        return dto;
    }

    // =========================================================
    // DTO DETAIL
    // =========================================================

    private DemandeFranchiseDTO toDtoDetail(
            DemandeFranchise d) {

        DemandeFranchiseDTO dto =
                toDtoListe(d);

        if (d.getMarchandises() != null) {

            dto.setMarchandises(
                    d.getMarchandises()
                            .stream()
                            .map(this::toMarchandiseDto)
                            .toList()
            );
        }

        if (d.getDocuments() != null) {

            dto.setDocuments(
                    d.getDocuments()
                            .stream()
                            .map(
                                    this::toDocumentDtoSansContenu
                            )
                            .toList()
            );
        }

        if (d.getHistoriques() != null) {

            dto.setHistoriques(
                    d.getHistoriques()
                            .stream()
                            .map(this::toHistoriqueDto)
                            .toList()
            );
        }

        return dto;
    }

    // =========================================================
    // MARCHANDISE
    // =========================================================

    private MarchandiseDTO toMarchandiseDto(
            Marchandise m) {

        MarchandiseDTO dto =
                new MarchandiseDTO();

        dto.setNomenclatureDouniere(
                m.getNomenclatureDouniere()
        );

        dto.setDesignationCommerciale(
                m.getDesignationCommerciale()
        );

        dto.setPoidsNet(
                m.getPoidsNet()
        );

        dto.setUnitePoids(
                m.getUnitePoids()
        );

        dto.setQuantiteNormalisee(
                m.getQuantiteNormalisee()
        );

        dto.setUniteComplementaire(
                m.getUniteComplementaire()
        );

        dto.setMontantFob(
                m.getMontantFob()
        );

        dto.setMontantFret(
                m.getMontantFret()
        );

        dto.setPaysProvenance(
                m.getPaysProvenance()
        );

        dto.setPaysOrigine(
                m.getPaysOrigine()
        );

        dto.setObservation(
                m.getObservation()
        );

        return dto;
    }

    // =========================================================
    // DOCUMENT
    // =========================================================

    private DocumentDTO toDocumentDtoSansContenu(
            Document doc) {

        DocumentDTO dto =
                new DocumentDTO();

        dto.setId(
                doc.getId() != null
                        ? String.valueOf(doc.getId())
                        : null
        );

        dto.setNomFichier(
                doc.getNomFichier()
        );

        dto.setTypeDocument(
                doc.getTypeDocument()
        );

        dto.setExtension(
                doc.getExtension()
        );

        dto.setDateAjout(
                doc.getDateAjout()
        );

        dto.setDescription(
                doc.getDescription()
        );

        return dto;
    }

    // =========================================================
    // HISTORIQUE DTO
    // =========================================================

    private HistoriqueDTO toHistoriqueDto(
            HistoriqueDemande h) {

        HistoriqueDTO dto =
                new HistoriqueDTO();

        dto.setNumeroEchange(
                h.getNumeroEchange()
        );

        dto.setFonction(
                h.getFonction()
        );

        dto.setAction(
                h.getObservation()
        );

        dto.setEtatAtteint(
                h.getEtatAtteint()
        );

        dto.setDateAction(
                h.getDateAction()
        );

        dto.setObservation(
                h.getObservation()
        );

        dto.setUtilisateur(
                h.getFonction()
        );

        return dto;
    }
    // =========================================================
    // STATISTIQUES GLOBALES
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public DashboardStatsDTO getStatistiquesGlobales() {
        List<DemandeFranchise> toutes = demandeRepository.findAll();

        long total = toutes.size();
        long enAttente = toutes.stream().filter(d -> d.getEtat() == EtatDemande.SOUMISE_MCE).count();
        long affectees = toutes.stream().filter(d -> d.getEtat() == EtatDemande.AFFECTEE_AGENT).count();
        long validees = toutes.stream().filter(d -> d.getEtat() == EtatDemande.VALIDEE).count();
        long refusees = toutes.stream().filter(d -> d.getEtat() == EtatDemande.REFUSEE).count();

        Map<String, Long> parEtat = toutes.stream()
                .collect(Collectors.groupingBy(d -> d.getEtat().name(), Collectors.counting()));

        return new DashboardStatsDTO(total, enAttente, affectees, validees, refusees, parEtat);
    }

    // =========================================================
    // EXPORT CSV
    // =========================================================

    @Transactional(readOnly = true)
    @Override
    public byte[] exporterDemandesCsv() {
        List<DemandeFranchise> demandes = demandeRepository.findAll();
        StringBuilder csvContent = new StringBuilder();

        // En-tête du fichier CSV
        csvContent.append("Numero DFD;Categorie;Etat;Bureau Douanier;Operateur;Agent;Date Creation\n");

        for (DemandeFranchise d : demandes) {
            csvContent.append(d.getNumeroDfd() != null ? d.getNumeroDfd() : "").append(";")
                    .append(d.getCategorie() != null ? d.getCategorie() : "").append(";")
                    .append(d.getEtat() != null ? d.getEtat().name() : "").append(";")
                    .append(d.getBureauDouanier() != null ? d.getBureauDouanier() : "").append(";")
                    .append(d.getOperateurEmail() != null ? d.getOperateurEmail() : "").append(";")
                    .append(d.getAgentEmail() != null ? d.getAgentEmail() : "").append(";")
                    .append(d.getDateCreation() != null ? d.getDateCreation().toString() : "").append("\n");
        }

        return csvContent.toString().getBytes(StandardCharsets.UTF_8);
    }
}