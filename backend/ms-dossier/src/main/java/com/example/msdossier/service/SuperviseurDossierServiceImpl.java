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
public class SuperviseurDossierServiceImpl
        implements SuperviseurDossierService {

    private final DemandeFranchiseRepository demandeRepository;
    private final HistoriqueDemandeRepository historiqueRepository;
    private final UserRestClient userRestClient;
    private final Email_service_implement emailService;

    public SuperviseurDossierServiceImpl(
            DemandeFranchiseRepository demandeRepository,
            HistoriqueDemandeRepository historiqueRepository,
            UserRestClient userRestClient,
            Email_service_implement emailService) {

        this.demandeRepository = demandeRepository;
        this.historiqueRepository = historiqueRepository;
        this.userRestClient = userRestClient;
        this.emailService = emailService;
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

        return demandeRepository.findAll()
                .stream()
                .map(this::toDtoListe)
                .toList();
    }

    // =========================================================
    // DEMANDES EN ATTENTE
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public List<DemandeFranchiseDTO> getDemandesEnAttenteAffectation() {

        return demandeRepository
                .findByEtat(EtatDemande.SOUMISE_MCE)
                .stream()
                .map(this::toDtoListe)
                .toList();
    }

    // =========================================================
    // DEMANDES AFFECTEES
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public List<DemandeFranchiseDTO> getDemandesAffectees() {

        return demandeRepository
                .findByAgentEmailIsNotNull()
                .stream()
                .map(this::toDtoListe)
                .toList();
    }

    // =========================================================
    // DETAIL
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

        Hibernate.initialize(demande.getMarchandises());
        Hibernate.initialize(demande.getDocuments());
        Hibernate.initialize(demande.getHistoriques());

        return toDtoDetail(demande);
    }

    // =========================================================
    // AFFECTER
    // =========================================================

    @Override
    public DemandeFranchiseDTO affecterAgent(
            String numeroDfd,
            String agentEmail,
            String superviseurEmail) {

        if (agentEmail == null || agentEmail.isBlank()) {
            throw new RuntimeException(
                    "L'email de l'agent est obligatoire."
            );
        }

        if (superviseurEmail == null || superviseurEmail.isBlank()) {
            throw new RuntimeException(
                    "L'email du superviseur est obligatoire."
            );
        }

        // Vérifier superviseur
        SuperviseurDTO superviseur =
                verifierSuperviseurExiste(superviseurEmail);

        // Vérifier agent
        AgentDTO agent =
                verifierAgentExiste(agentEmail);

        // Récupérer dossier
        DemandeFranchise demande =
                demandeRepository.findById(numeroDfd)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Demande introuvable : "
                                                + numeroDfd
                                )
                        );

        // Vérification état
        if (demande.getEtat() != EtatDemande.SOUMISE_MCE) {

            throw new RuntimeException(
                    "Cette demande ne peut pas être affectée. "
                            + "État actuel : "
                            + demande.getEtat()
            );
        }

        // Email réel retourné par ms-user
        String emailAgentFinal =
                agent.getEmail() != null
                        ? agent.getEmail()
                        : agentEmail;

        String emailSuperviseurFinal =
                superviseur.getEmail() != null
                        ? superviseur.getEmail()
                        : superviseurEmail;

        // Affectation
        demande.setAgentEmail(emailAgentFinal);
        demande.setSuperviseurEmail(emailSuperviseurFinal);
        demande.setEtat(EtatDemande.AFFECTEE_AGENT);

        DemandeFranchise saved =
                demandeRepository.save(demande);

        // Historique
        addHistorique(
                saved,
                "Demande affectée à l'agent "
                        + emailAgentFinal
                        + " par le superviseur "
                        + emailSuperviseurFinal,
                EtatDemande.AFFECTEE_AGENT.name()
        );

        // Email agent
        envoyerEmailAffectation(
                emailAgentFinal,
                numeroDfd
        );

        return toDtoDetail(saved);
    }

    // =========================================================
    // REAFFECTATION
    // =========================================================

    @Override
    public DemandeFranchiseDTO reaffecterAgent(
            String numeroDfd,
            String nouvelAgentEmail,
            String superviseurEmail) {

        if (nouvelAgentEmail == null
                || nouvelAgentEmail.isBlank()) {

            throw new RuntimeException(
                    "L'email du nouvel agent est obligatoire."
            );
        }

        if (superviseurEmail == null
                || superviseurEmail.isBlank()) {

            throw new RuntimeException(
                    "L'email du superviseur est obligatoire."
            );
        }

        SuperviseurDTO superviseur =
                verifierSuperviseurExiste(superviseurEmail);

        AgentDTO agent =
                verifierAgentExiste(nouvelAgentEmail);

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

        String emailSuperviseurFinal =
                superviseur.getEmail() != null
                        ? superviseur.getEmail()
                        : superviseurEmail;

        demande.setAgentEmail(nouvelAgent);
        demande.setSuperviseurEmail(
                emailSuperviseurFinal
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
                        + emailSuperviseurFinal,
                EtatDemande.AFFECTEE_AGENT.name()
        );

        envoyerEmailAffectation(
                nouvelAgent,
                numeroDfd
        );

        return toDtoDetail(saved);
    }

    // =========================================================
    // REJET
    // =========================================================

    @Override
    public DemandeFranchiseDTO rejeterDemande(
            String numeroDfd,
            String motif,
            String superviseurEmail) {

        if (motif == null || motif.isBlank()) {

            throw new RuntimeException(
                    "Le motif du rejet est obligatoire."
            );
        }

        if (superviseurEmail == null
                || superviseurEmail.isBlank()) {

            throw new RuntimeException(
                    "L'email du superviseur est obligatoire."
            );
        }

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

        // Le rejet superviseur concerne ici
        // les demandes encore en attente
        if (demande.getEtat()
                != EtatDemande.SOUMISE_MCE) {

            throw new RuntimeException(
                    "Cette demande ne peut pas être rejetée "
                            + "depuis l'état actuel : "
                            + demande.getEtat()
            );
        }

        String emailSuperviseurFinal =
                superviseur.getEmail() != null
                        ? superviseur.getEmail()
                        : superviseurEmail;

        demande.setEtat(
                EtatDemande.REFUSEE
        );

        demande.setSuperviseurEmail(
                emailSuperviseurFinal
        );

        DemandeFranchise saved =
                demandeRepository.save(demande);

        addHistorique(
                saved,
                "Demande rejetée par le superviseur "
                        + emailSuperviseurFinal
                        + ". Motif : "
                        + motif,
                EtatDemande.REFUSEE.name()
        );

        return toDtoDetail(saved);
    }

    // =========================================================
    // EMAIL
    // =========================================================

    private void envoyerEmailAffectation(
            String agentEmail,
            String numeroDfd) {

        try {

            String objet =
                    "Affectation du dossier : " + numeroDfd;

            String contenu =
                    "Bonjour,\n\n"
                            + "Vous avez reçu un nouveau dossier "
                            + "à traiter.\n\n"
                            + "Numéro du dossier : "
                            + numeroDfd
                            + "\n\n"
                            + "Veuillez vous connecter à votre "
                            + "espace agent pour consulter le dossier."
                            + "\n\n"
                            + "Cordialement.";

            emailService.sendOtpEmail(
                    agentEmail,
                    objet,
                    contenu
            );

        } catch (Exception e) {

            // Important :
            // une erreur d'email ne doit pas annuler
            // l'affectation du dossier.
            System.err.println(
                    "⚠️ Impossible d'envoyer "
                            + "l'email d'affectation à "
                            + agentEmail
                            + " : "
                            + e.getMessage()
            );
        }
    }

    // =========================================================
    // VERIFIER SUPERVISEUR
    // =========================================================

    private SuperviseurDTO verifierSuperviseurExiste(
            String email) {

        try {

            SuperviseurDTO superviseur =
                    userRestClient
                            .getSuperviseurProfileByEmail(
                                    email
                            );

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
                            + ") lors de la vérification du superviseur",
                    e
            );
        }
    }

    // =========================================================
    // VERIFIER AGENT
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
                            + ") lors de la vérification de l'agent",
                    e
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

        h.setFonction("SUPERVISEUR");

        h.setEtatAtteint(etat);

        h.setDateAction(
                LocalDateTime.now()
        );

        h.setObservation(observation);

        h.setDemandeFranchise(demande);

        historiqueRepository.save(h);
    }

    // =========================================================
    // DTO LISTE
    // =========================================================

    private DemandeFranchiseDTO toDtoListe(
            DemandeFranchise d) {

        DemandeFranchiseDTO dto =
                new DemandeFranchiseDTO();

        dto.setNumeroDfd(d.getNumeroDfd());
        dto.setCategorie(d.getCategorie());
        dto.setEtat(d.getEtat());
        dto.setDateCreation(d.getDateCreation());
        dto.setBureauDouanier(d.getBureauDouanier());
        dto.setExpediteur(d.getExpediteur());
        dto.setAdresseExpediteur(d.getAdresseExpediteur());
        dto.setDevise(d.getDevise());
        dto.setNumeroTitreDeChange(
                d.getNumeroTitreDeChange()
        );
        dto.setCommentaire(d.getCommentaire());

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

        dto.setPoidsNet(m.getPoidsNet());

        dto.setUnitePoids(m.getUnitePoids());

        dto.setQuantiteNormalisee(
                m.getQuantiteNormalisee()
        );

        dto.setUniteComplementaire(
                m.getUniteComplementaire()
        );

        dto.setMontantFob(m.getMontantFob());

        dto.setMontantFret(m.getMontantFret());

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
    // STATISTIQUES
    // =========================================================



    // =========================================================
    // EXPORT CSV
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public byte[] exporterDemandesCsv() {

        List<DemandeFranchise> demandes =
                demandeRepository.findAll();

        StringBuilder csv =
                new StringBuilder();

        csv.append('\uFEFF');

        csv.append("Numero DFD;")
                .append("Categorie;")
                .append("Etat;")
                .append("Bureau Douanier;")
                .append("Expediteur;")
                .append("Adresse Expediteur;")
                .append("Devise;")
                .append("Numero Titre De Change;")
                .append("Commentaire;")
                .append("Operateur;")
                .append("Agent;")
                .append("Superviseur;")
                .append("Date Creation")
                .append("\n");

        for (DemandeFranchise d : demandes) {

            csv.append(csvValue(d.getNumeroDfd()))
                    .append(";")

                    .append(csvValue(d.getCategorie()))
                    .append(";")

                    .append(csvValue(
                            d.getEtat() != null
                                    ? d.getEtat().name()
                                    : null
                    ))
                    .append(";")

                    .append(csvValue(
                            d.getBureauDouanier()
                    ))
                    .append(";")

                    .append(csvValue(
                            d.getExpediteur()
                    ))
                    .append(";")

                    .append(csvValue(
                            d.getAdresseExpediteur()
                    ))
                    .append(";")

                    .append(csvValue(
                            d.getDevise()
                    ))
                    .append(";")

                    .append(csvValue(
                            d.getNumeroTitreDeChange()
                    ))
                    .append(";")

                    .append(csvValue(
                            d.getCommentaire()
                    ))
                    .append(";")

                    .append(csvValue(
                            d.getOperateurEmail()
                    ))
                    .append(";")

                    .append(csvValue(
                            d.getAgentEmail()
                    ))
                    .append(";")

                    .append(csvValue(
                            d.getSuperviseurEmail()
                    ))
                    .append(";")

                    .append(csvValue(
                            d.getDateCreation() != null
                                    ? d.getDateCreation().toString()
                                    : null
                    ))
                    .append("\n");
        }

        return csv.toString()
                .getBytes(StandardCharsets.UTF_8);
    }

    private String csvValue(Object value) {

        if (value == null) {
            return "";
        }

        String text =
                String.valueOf(value);

        text = text.replace(
                "\"",
                "\"\""
        );

        if (text.contains(";")
                || text.contains("\"")
                || text.contains("\n")
                || text.contains("\r")) {

            return "\"" + text + "\"";
        }

        return text;
    }

    // =========================================================
    // CHARGE AGENTS
    // =========================================================

    // =========================================================
// CHARGE DES AGENTS
// =========================================================

    @Override
    @Transactional(readOnly = true)
    public List<AgentChargeDTO> getChargeAgents() {

        List<DemandeFranchise> demandes =
                demandeRepository.findAll();

        System.out.println("========== CHARGE AGENTS ==========");
        System.out.println("Nombre total de dossiers : " + demandes.size());

        // Tous les dossiers ayant un agent affecté
        Map<String, List<DemandeFranchise>> demandesParAgent =
                demandes.stream()
                        .filter(d ->
                                d.getAgentEmail() != null
                                        && !d.getAgentEmail().trim().isEmpty()
                        )
                        .collect(
                                Collectors.groupingBy(
                                        d -> d.getAgentEmail().trim().toLowerCase()
                                )
                        );

        System.out.println(
                "Nombre d'agents ayant des dossiers : "
                        + demandesParAgent.size()
        );

        // Nombre maximum de dossiers affectés à un agent
        long maxDossiers =
                demandesParAgent.values()
                        .stream()
                        .mapToLong(List::size)
                        .max()
                        .orElse(0);

        List<AgentChargeDTO> resultat =
                demandesParAgent.entrySet()
                        .stream()
                        .map(entry -> {

                            String agentEmail =
                                    entry.getKey();

                            List<DemandeFranchise> dossiers =
                                    entry.getValue();

                            // -----------------------------------------
                            // TOTAL
                            // -----------------------------------------

                            long total =
                                    dossiers.size();

                            // -----------------------------------------
                            // EN COURS
                            // -----------------------------------------
                            // Un dossier affecté à un agent et qui
                            // n'est pas encore terminé.
                            //
                            // Avec ton enum actuel, AFFECTEE_AGENT
                            // représente l'état de traitement agent.
                            // -----------------------------------------

                            long enCours =
                                    dossiers.stream()
                                            .filter(d ->
                                                    d.getEtat()
                                                            == EtatDemande.AFFECTEE_AGENT
                                            )
                                            .count();

                            // -----------------------------------------
                            // VALIDES
                            // -----------------------------------------

                            long valides =
                                    dossiers.stream()
                                            .filter(d ->
                                                    d.getEtat()
                                                            == EtatDemande.VALIDEE
                                                            || d.getEtat()
                                                            == EtatDemande.APPROUVEE
                                            )
                                            .count();

                            // -----------------------------------------
                            // REFUSES
                            // -----------------------------------------
                            // On prend REFUSEE ET REJETEE.
                            // C'est important car selon le workflow,
                            // un dossier refusé peut avoir l'un ou l'autre.
                            // -----------------------------------------

                            long refuses =
                                    dossiers.stream()
                                            .filter(d ->
                                                    d.getEtat()
                                                            == EtatDemande.REFUSEE
                                                            || d.getEtat()
                                                            == EtatDemande.REJETEE
                                            )
                                            .count();

                            // -----------------------------------------
                            // POURCENTAGE DE CHARGE
                            // -----------------------------------------

                            double pourcentageCharge =
                                    maxDossiers > 0
                                            ? ((double) total
                                            / (double) maxDossiers) * 100.0
                                            : 0.0;

                            pourcentageCharge =
                                    Math.round(
                                            pourcentageCharge * 100.0
                                    ) / 100.0;

                            System.out.println(
                                    "Agent : " + agentEmail
                                            + " | Total : " + total
                                            + " | En cours : " + enCours
                                            + " | Valides : " + valides
                                            + " | Refuses : " + refuses
                                            + " | Charge : "
                                            + pourcentageCharge + "%"
                            );

                            return new AgentChargeDTO(
                                    agentEmail,
                                    total,
                                    enCours,
                                    valides,
                                    refuses,
                                    pourcentageCharge
                            );
                        })
                        .sorted(
                                (a, b) ->
                                        Long.compare(
                                                b.getTotalDossiers(),
                                                a.getTotalDossiers()
                                        )
                        )
                        .toList();

        System.out.println("===================================");

        return resultat;
    }
    // =========================================================
// STATISTIQUES GLOBALES
// =========================================================

    @Override
    @Transactional(readOnly = true)
    public DashboardStatsDTO getStatistiquesGlobales() {

        List<DemandeFranchise> toutes =
                demandeRepository.findAll();

        // =========================================================
        // TOTAL
        // =========================================================

        long total =
                toutes.size();

        // =========================================================
        // EN ATTENTE D'AFFECTATION
        // =========================================================

        long enAttente =
                toutes.stream()
                        .filter(d ->
                                d.getEtat()
                                        == EtatDemande.SOUMISE_MCE
                        )
                        .count();

        // =========================================================
        // AFFECTEES
        // =========================================================
        //
        // AFFECTEE_AGENT = dossier actuellement affecté à un agent
        //
        // On peut également considérer certains états terminaux
        // comme ayant été affectés si agentEmail est présent.
        //
        // Ici on compte les dossiers avec agentEmail non vide
        // pour que la statistique "Affectés" corresponde réellement
        // aux dossiers affectés aux agents.
        // =========================================================

        long affectees =
                toutes.stream()
                        .filter(d ->
                                d.getAgentEmail() != null
                                        && !d.getAgentEmail()
                                        .trim()
                                        .isEmpty()
                        )
                        .count();

        // =========================================================
        // VALIDES
        // =========================================================

        long validees =
                toutes.stream()
                        .filter(d ->
                                d.getEtat()
                                        == EtatDemande.VALIDEE
                                        || d.getEtat()
                                        == EtatDemande.APPROUVEE
                        )
                        .count();

        // =========================================================
        // REFUSES
        // =========================================================
        //
        // On accepte REFUSEE et REJETEE.
        // =========================================================

        long refusees =
                toutes.stream()
                        .filter(d ->
                                d.getEtat()
                                        == EtatDemande.REFUSEE
                                        || d.getEtat()
                                        == EtatDemande.REJETEE
                        )
                        .count();

        // =========================================================
        // REPARTITION PAR ETAT
        // =========================================================

        Map<String, Long> parEtat =
                toutes.stream()
                        .filter(d ->
                                d.getEtat() != null
                        )
                        .collect(
                                Collectors.groupingBy(
                                        d ->
                                                d.getEtat().name(),
                                        Collectors.counting()
                                )
                        );

        // =========================================================
        // LOGS
        // =========================================================

        System.out.println(
                "========== STATISTIQUES SUPERVISEUR =========="
        );

        System.out.println(
                "Total dossiers       : " + total
        );

        System.out.println(
                "En attente           : " + enAttente
        );

        System.out.println(
                "Affectés             : " + affectees
        );

        System.out.println(
                "Validés              : " + validees
        );

        System.out.println(
                "Refusés              : " + refusees
        );

        System.out.println(
                "Répartition par état: " + parEtat
        );

        System.out.println(
                "==============================================="
        );

        // =========================================================
        // DTO
        // =========================================================

        return new DashboardStatsDTO(
                total,
                enAttente,
                affectees,
                validees,
                refusees,
                parEtat
        );
    }

}