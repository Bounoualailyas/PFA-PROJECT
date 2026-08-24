package com.example.msdossier.service;

import com.example.msdossier.dto.AgentChargeDTO;
import com.example.msdossier.dto.AgentDTO;
import com.example.msdossier.dto.DashboardStatsDTO;
import com.example.msdossier.dto.DemandeFranchiseDTO;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

public interface SuperviseurDossierService {

    List<AgentDTO> getTousLesAgents();

    List<DemandeFranchiseDTO> getToutesLesDemandes();

    List<DemandeFranchiseDTO> getDemandesEnAttenteAffectation();

    List<DemandeFranchiseDTO> getDemandesAffectees();

    DemandeFranchiseDTO getDemandeByNumero(String numeroDfd);

    DemandeFranchiseDTO affecterAgent(
            String numeroDfd,
            String agentEmail,
            String superviseurEmail
    );


    DemandeFranchiseDTO reaffecterAgent(
            String numeroDfd,
            String nouvelAgentEmail,
            String superviseurEmail
    );

    DemandeFranchiseDTO rejeterDemande(
            String numeroDfd,
            String motif,
            String superviseurEmail);
    DashboardStatsDTO getStatistiquesGlobales();

    @Transactional(readOnly = true)
    byte[] exporterDemandesCsv();

    @Transactional(readOnly = true)
    List<AgentChargeDTO> getChargeAgents();
}