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


    @Override
    @Transactional(readOnly = true)
    public List<AgentDTO> getTousLesAgents() {

        try {
            List<AgentDTO> agents = userRestClient.getTousLesAgents();

            return agents != null? agents : Collections.emptyList();

        } catch (FeignException e) {
            throw new RuntimeException("Erreur lors de la récupération des agents depuis ms-user : " + e.status(), e);
        }
    }


    @Override
    @Transactional(readOnly = true)
    public List<DemandeFranchiseDTO> getToutesLesDemandes()
    {
        return demandeRepository.findAll().stream().map(this::toDtoListe).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<DemandeFranchiseDTO> getDemandesEnAttenteAffectation()
    {
        return demandeRepository.findByEtat(EtatDemande.SOUMISE_MCE).stream().map(this::toDtoListe).toList();
    }


    @Override
    @Transactional(readOnly = true)
    public List<DemandeFranchiseDTO> getDemandesAffectees()
    {
        return demandeRepository.findByAgentEmailIsNotNull().stream().map(this::toDtoListe).toList();
    }


    @Override
    @Transactional(readOnly = true)
    public DemandeFranchiseDTO getDemandeByNumero(String numeroDfd)
    {
        DemandeFranchise demande = demandeRepository.findById(numeroDfd).orElseThrow(() ->
                                new RuntimeException("Demande introuvable : " + numeroDfd));

        Hibernate.initialize(demande.getMarchandises());
        Hibernate.initialize(demande.getDocuments());
        Hibernate.initialize(demande.getHistoriques());

        return toDtoDetail(demande);
    }

    @Override
    public DemandeFranchiseDTO affecterAgent(String numeroDfd, String agentEmail, String superviseurEmail)
    {

        if (agentEmail == null || agentEmail.isBlank()) {
            throw new RuntimeException(
                    "L'email de l'agent est obligatoire."
            );
        }
        if (superviseurEmail == null || superviseurEmail.isBlank()) {
            throw new RuntimeException("L'email du superviseur est obligatoire.");
        }

        verifierSuperviseurExiste(superviseurEmail);
        verifierAgentExiste(agentEmail);
        DemandeFranchise demande = demandeRepository.findById(numeroDfd).orElseThrow(() ->
                                new RuntimeException("Demande introuvable : " + numeroDfd));

        if (demande.getEtat() != EtatDemande.SOUMISE_MCE) {
            throw new RuntimeException("Cette demande ne peut pas être affectée. " + "État actuel : " + demande.getEtat());
        }

        demande.setAgentEmail(agentEmail);
        demande.setSuperviseurEmail(superviseurEmail);
        demande.setEtat(EtatDemande.AFFECTEE_AGENT);

        DemandeFranchise saved = demandeRepository.save(demande);

        addHistorique(saved, "Demande affectée à l'agent " + agentEmail + " par le superviseur " + superviseurEmail , EtatDemande.AFFECTEE_AGENT.name());

        envoyerEmailAffectation(agentEmail, numeroDfd);

        return toDtoDetail(saved);
    }

    @Override
    public DemandeFranchiseDTO reaffecterAgent(String numeroDfd, String nouvelAgentEmail, String superviseurEmail)
    {
        if (nouvelAgentEmail == null || nouvelAgentEmail.isBlank()) {
            throw new RuntimeException("L'email du nouvel agent est obligatoire.");
        }

        if (superviseurEmail == null || superviseurEmail.isBlank()) {
            throw new RuntimeException("L'email du superviseur est obligatoire.");
        }

        verifierSuperviseurExiste(superviseurEmail);

        verifierAgentExiste(nouvelAgentEmail);

        DemandeFranchise demande = demandeRepository.findById(numeroDfd).orElseThrow(() ->
                                new RuntimeException("Demande introuvable : " + numeroDfd));

        String ancienAgent = demande.getAgentEmail();


        demande.setAgentEmail(nouvelAgentEmail);
        demande.setSuperviseurEmail(superviseurEmail);

        demande.setEtat(EtatDemande.AFFECTEE_AGENT);

        DemandeFranchise saved = demandeRepository.save(demande);

        addHistorique(saved, "Réaffectation de l'agent " + ancienAgent + " vers " + nouvelAgentEmail + " par le superviseur " + superviseurEmail, EtatDemande.AFFECTEE_AGENT.name());

        envoyerEmailAffectation(nouvelAgentEmail, numeroDfd);

        return toDtoDetail(saved);
    }


    @Override
    public DemandeFranchiseDTO rejeterDemande(String numeroDfd, String motif, String superviseurEmail)
    {
        if (motif == null || motif.isBlank())
        {
            throw new RuntimeException("Le motif du rejet est obligatoire.");
        }
        if (superviseurEmail == null || superviseurEmail.isBlank())
        {
            throw new RuntimeException("L'email du superviseur est obligatoire.");
        }

        verifierSuperviseurExiste(superviseurEmail);

        DemandeFranchise demande = demandeRepository.findById(numeroDfd).orElseThrow(() ->
                        new RuntimeException("Demande introuvable : " + numeroDfd));

        if (demande.getEtat() != EtatDemande.SOUMISE_MCE)
        {
            throw new RuntimeException("Cette demande ne peut pas être rejetée " + "depuis l'état actuel : " + demande.getEtat());
        }

        demande.setEtat(EtatDemande.REFUSEE);

        demande.setSuperviseurEmail(superviseurEmail);

        DemandeFranchise saved = demandeRepository.save(demande);

        addHistorique(saved, "Demande rejetée par le superviseur " + superviseurEmail + ". Motif : " + motif, EtatDemande.REFUSEE.name());

        return toDtoDetail(saved);
    }


    private void envoyerEmailAffectation(String agentEmail, String numeroDfd) {
        try {
            String objet = "📌 Affectation du dossier N° " + numeroDfd;

            // Lien vers votre frontend (portail agent)
            String portalUrl = "http://localhost:5173/login-agent" + numeroDfd;

            String contenuHtml = """
            <!DOCTYPE html>
            <html lang="fr">
            <head>
                <meta charset="UTF-8">
                <style>
                    body { font-family: 'Segoe UI', Arial, sans-serif; background-color: #f4f6f9; margin: 0; padding: 20px; }
                    .container { max-width: 600px; background-color: #ffffff; margin: 0 auto; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 10px rgba(0,0,0,0.05); }
                    .header { background-color: #1b365d; color: #ffffff; padding: 25px; text-align: center; }
                    .header h1 { margin: 0; font-size: 20px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; }
                    .content { padding: 30px; color: #333333; line-height: 1.6; }
                    .alert-box { background-color: #eef4ff; border-left: 4px solid #1b365d; padding: 15px 20px; margin: 20px 0; border-radius: 0 6px 6px 0; }
                    .dossier-num { font-size: 18px; font-weight: bold; color: #1b365d; }
                    .btn-container { text-align: center; margin: 30px 0; }
                    .btn { background-color: #008080; color: #ffffff !important; text-decoration: none; padding: 12px 28px; border-radius: 5px; font-weight: bold; display: inline-block; font-size: 14px; }
                    .footer { background-color: #f8f9fa; border-top: 1px solid #eeeeee; padding: 15px; text-align: center; font-size: 12px; color: #777777; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>Administration Douanière</h1>
                    </div>
                    <div class="content">
                        <p>Bonjour,</p>
                        <p>Un nouveau dossier vous a été attribué par votre superviseur pour traitement.</p>
                        
                        <div class="alert-box">
                            <span>Référence de la Déclaration :</span><br>
                            <span class="dossier-num">%s</span>
                        </div>
                        
                        <p>Veuillez prendre en charge ce dossier dans les meilleurs délais via votre espace de travail.</p>
                        
                        <div class="btn-container">
                            <a href="%s" class="btn">Accéder au dossier</a>
                        </div>
                        
                        <p>Cordialement,<br><strong>Le Système de Gestion Douanière</strong></p>
                    </div>
                    <div class="footer">
                        <p>Ceci est un message automatique, merci de ne pas y répondre directement.<br>
                        © 2026 Administration des Douanes - Tous droits réservés.</p>
                    </div>
                </div>
            </body>
            </html>
            """.formatted(numeroDfd, portalUrl);

            // Envoyer l'email au format HTML
            emailService.sendHtmlEmail(agentEmail, objet, contenuHtml);

        } catch (Exception e) {
            System.err.println("⚠️ Impossible d'envoyer l'email d'affectation à " + agentEmail + " : " + e.getMessage());
        }
    }


    private void verifierSuperviseurExiste(String email)
    {
        if(!userRestClient.existsByEmail(email))
        {
            throw new RuntimeException("Superviseur introuvable dans ms-user : " + email);
        }
        else{
            if(!"SUPERVISEUR".equals(userRestClient.getRoleByEmail(email)))
            {
                   throw new RuntimeException("Superviseur introuvable dans ms-user : " + email);
            }
        }
    }

    private void verifierAgentExiste(String email)
    {

        if (!userRestClient.existsByEmail(email))
        {
            throw new RuntimeException("Agent introuvable");
        } else
        {
            if (!"AGENT".equals(userRestClient.getRoleByEmail(email)))
            {
                throw new RuntimeException("Agent introuvable");
            }
        }
    }

    private void addHistorique(DemandeFranchise demande, String observation, String etat) {

        HistoriqueDemande h = new HistoriqueDemande();

        h.setNumeroEchange(UUID.randomUUID().toString());

        h.setFonction("SUPERVISEUR");

        h.setEtatAtteint(etat);

        h.setDateAction(LocalDateTime.now());

        h.setObservation(observation);

        h.setDemandeFranchise(demande);

        historiqueRepository.save(h);
    }

    private DemandeFranchiseDTO toDtoListe(DemandeFranchise d)
    {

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

        dto.setOperateurId(d.getOperateurEmail());

        dto.setAgentId(d.getAgentEmail());

        dto.setSuperviseurId(d.getSuperviseurEmail());

        return dto;
    }

    private DemandeFranchiseDTO toDtoDetail(DemandeFranchise d) {

        DemandeFranchiseDTO dto = toDtoListe(d);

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

        System.out.println(
                "========== CHARGE AGENTS =========="
        );

        System.out.println(
                "Nombre total de dossiers : "
                        + demandes.size()
        );

        // =====================================================
        // DOSSIERS REGROUPES PAR AGENT
        // =====================================================

        Map<String, List<DemandeFranchise>>
                demandesParAgent =

                demandes.stream()

                        .filter(d ->
                                d.getAgentEmail() != null
                                        && !d.getAgentEmail()
                                        .trim()
                                        .isEmpty()
                        )

                        .collect(
                                Collectors.groupingBy(
                                        d ->
                                                d.getAgentEmail()
                                                        .trim()
                                                        .toLowerCase()
                                )
                        );

        System.out.println(
                "Nombre d'agents ayant des dossiers : "
                        + demandesParAgent.size()
        );

        // =====================================================
        // MAXIMUM DE DOSSIERS
        // =====================================================

        long maxDossiers =
                demandesParAgent.values()
                        .stream()
                        .mapToLong(List::size)
                        .max()
                        .orElse(0);

        // =====================================================
        // CALCUL POUR CHAQUE AGENT
        // =====================================================

        List<AgentChargeDTO> resultat =

                demandesParAgent.entrySet()
                        .stream()

                        .map(entry -> {

                            String agentEmail =
                                    entry.getKey();

                            List<DemandeFranchise> dossiers =
                                    entry.getValue();

                            // =================================
                            // TOTAL
                            // =================================

                            long total =
                                    dossiers.size();

                            // =================================
                            // EN COURS
                            // =================================

                            long enCours =
                                    dossiers.stream()
                                            .filter(d ->
                                                    d.getEtat()
                                                            == EtatDemande.AFFECTEE_AGENT
                                            )
                                            .count();

                            // =================================
                            // VALIDES
                            // =================================

                            long valides =
                                    dossiers.stream()
                                            .filter(d ->
                                                    d.getEtat()
                                                            == EtatDemande.VALIDEE

                                                            ||

                                                            d.getEtat()
                                                                    == EtatDemande.APPROUVEE
                                            )
                                            .count();

                            // =================================
                            // REFUSES / REJETES
                            // =================================

                            long refuses =
                                    dossiers.stream()
                                            .filter(d ->
                                                    d.getEtat()
                                                            == EtatDemande.REFUSEE

                                                            ||

                                                            d.getEtat()
                                                                    == EtatDemande.REJETEE
                                            )
                                            .count();

                            // =================================
                            // COMPLEMENT DEMANDE
                            // =================================

                            long complementDemande =
                                    dossiers.stream()
                                            .filter(d ->
                                                    d.getEtat()
                                                            == EtatDemande.COMPLEMENT_DEMANDE
                                            )
                                            .count();

                            // =================================
                            // POURCENTAGE DE CHARGE
                            // =================================

                            double pourcentageCharge =
                                    maxDossiers > 0

                                            ? (
                                            (double) total
                                                    / (double) maxDossiers
                                    ) * 100.0

                                            : 0.0;

                            pourcentageCharge =
                                    Math.round(
                                            pourcentageCharge
                                                    * 100.0
                                    ) / 100.0;

                            // =================================
                            // LOG
                            // =================================

                            System.out.println(
                                    "Agent : "
                                            + agentEmail

                                            + " | Total : "
                                            + total

                                            + " | En cours : "
                                            + enCours

                                            + " | Valides : "
                                            + valides

                                            + " | Refuses : "
                                            + refuses

                                            + " | Complément demandé : "
                                            + complementDemande

                                            + " | Charge : "
                                            + pourcentageCharge
                                            + "%"
                            );

                            // =================================
                            // DTO
                            // =================================

                            return new AgentChargeDTO(
                                    agentEmail,
                                    total,
                                    enCours,
                                    valides,
                                    refuses,
                                    complementDemande,
                                    pourcentageCharge
                            );
                        })

                        // =====================================
                        // TRI
                        // =====================================

                        .sorted(
                                (a, b) ->
                                        Long.compare(
                                                b.getTotalDossiers(),
                                                a.getTotalDossiers()
                                        )
                        )

                        .toList();

        System.out.println(
                "==================================="
        );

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