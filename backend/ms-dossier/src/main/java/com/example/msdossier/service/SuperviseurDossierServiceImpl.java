package com.example.msdossier.service;

import com.example.msdossier.client.UserRestClient;
import com.example.msdossier.dto.AgentDTO;
import com.example.msdossier.dto.SuperviseurDTO;
import com.example.msdossier.entity.DemandeFranchise;
import com.example.msdossier.entity.EtatDemande;
import com.example.msdossier.entity.HistoriqueDemande;
import com.example.msdossier.repository.DemandeFranchiseRepository;
import com.example.msdossier.repository.HistoriqueDemandeRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class SuperviseurDossierServiceImpl implements SuperviseurDossierService {

    private final DemandeFranchiseRepository demandeRepository;
    private final HistoriqueDemandeRepository historiqueRepository;
    private final UserRestClient userRestClient;

    public SuperviseurDossierServiceImpl(DemandeFranchiseRepository demandeRepository,
                                         HistoriqueDemandeRepository historiqueRepository,
                                         UserRestClient userRestClient) {
        this.demandeRepository = demandeRepository;
        this.historiqueRepository = historiqueRepository;
        this.userRestClient = userRestClient;
    }

    @Override
    public List<DemandeFranchise> getDemandesEnAttenteAffectation() {
        return demandeRepository.findByEtat(EtatDemande.SOUMISE_MCE);
    }

    @Override
    public DemandeFranchise getDemandeByNumero(String numeroDfd) {
        return demandeRepository.findById(numeroDfd)
                .orElseThrow(() -> new RuntimeException("Demande introuvable avec le numéro : " + numeroDfd));
    }

    @Override
    public DemandeFranchise affecterAgent(String numeroDfd, String agentEmail, String superviseurEmail) {
        SuperviseurDTO superviseur = userRestClient.getSuperviseurProfileByEmail(superviseurEmail);
        if (superviseur == null) {
            throw new RuntimeException("Superviseur introuvable : " + superviseurEmail);
        }

        AgentDTO agent = userRestClient.getAgentProfileByEmail(agentEmail);
        if (agent == null) {
            throw new RuntimeException("Agent introuvable : " + agentEmail);
        }

        DemandeFranchise demande = getDemandeByNumero(numeroDfd);
        demande.setAgentEmail(agentEmail);
        demande.setSuperviseurEmail(superviseurEmail);
        demande.setEtat(EtatDemande.AFFECTEE_AGENT);

        DemandeFranchise updated = demandeRepository.save(demande);

        addHistorique(updated, "Affectation initiale du dossier à l'agent : " + agentEmail, EtatDemande.AFFECTEE_AGENT.name());

        return updated;
    }

    @Override
    public DemandeFranchise reaffecterAgent(String numeroDfd, String nouvelAgentEmail, String superviseurEmail) {
        SuperviseurDTO superviseur = userRestClient.getSuperviseurProfileByEmail(superviseurEmail);
        if (superviseur == null) {
            throw new RuntimeException("Superviseur introuvable : " + superviseurEmail);
        }

        AgentDTO nouvelAgent = userRestClient.getAgentProfileByEmail(nouvelAgentEmail);
        if (nouvelAgent == null) {
            throw new RuntimeException("Nouvel agent introuvable : " + nouvelAgentEmail);
        }

        DemandeFranchise demande = getDemandeByNumero(numeroDfd);
        String ancienAgent = demande.getAgentEmail();

        demande.setAgentEmail(nouvelAgentEmail);
        demande.setSuperviseurEmail(superviseurEmail);

        DemandeFranchise updated = demandeRepository.save(demande);

        addHistorique(updated,
                "Réaffectation du dossier de " + (ancienAgent != null ? ancienAgent : "Aucun") + " vers " + nouvelAgentEmail,
                demande.getEtat().name());

        return updated;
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
}