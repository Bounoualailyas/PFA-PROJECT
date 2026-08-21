package com.example.msdossier.service;

import com.example.msdossier.dto.DecisionDemandeDTO;
import com.example.msdossier.dto.DemandeFranchiseDTO;
import com.example.msdossier.dto.HistoriqueDTO;
import java.util.List;

public interface AgentDossierService {

    List<DemandeFranchiseDTO> getDossiersAffectes(String agentEmail);

    DemandeFranchiseDTO getDossierParNumero(String numeroDfd, String agentEmail);

    DemandeFranchiseDTO ajouterCommentaire(String numeroDfd, String commentaire, String agentEmail);

    DemandeFranchiseDTO statuerSurDemande(String numeroDfd, DecisionDemandeDTO decisionDTO, String agentEmail);
    List<HistoriqueDTO> getHistoriqueParDossier(String numeroDfd, String agentEmail);
}