package com.example.msdossier.service;

import com.example.msdossier.entity.DemandeFranchise;
import java.util.List;

public interface SuperviseurDossierService {
    List<DemandeFranchise> getDemandesEnAttenteAffectation();
    DemandeFranchise getDemandeByNumero(String numeroDfd);
    DemandeFranchise affecterAgent(String numeroDfd, String agentEmail, String superviseurEmail);
    DemandeFranchise reaffecterAgent(String numeroDfd, String nouvelAgentEmail, String superviseurEmail);
}