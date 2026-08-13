package com.example.msdossier.service;

import com.example.msdossier.dto.DemandeFranchiseDTO;
import com.example.msdossier.entity.DemandeFranchise;

import java.util.List;

public interface OperateurDossierService {
    DemandeFranchise creeDemandeBrouillon(DemandeFranchiseDTO dto, String operateurId);
    DemandeFranchise soumettreDemande(String numeroDfd, String operateurId);
    List<DemandeFranchise> getDemandesParOperateur(String operateurId);
    DemandeFranchise getDemandeParNumero(String numeroDfd, String operateurId);
    byte[] genererPdfDossier(String numeroDfd, String operateurEmail);
    DemandeFranchise modifierDemandeBrouillon(String numeroDfd, DemandeFranchiseDTO dto, String operateurEmail);
    void supprimerDemandeBrouillon(String numeroDfd, String operateurEmail);
}