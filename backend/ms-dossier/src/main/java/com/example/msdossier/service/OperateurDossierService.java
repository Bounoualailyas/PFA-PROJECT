package com.example.msdossier.service;

import com.example.msdossier.dto.DemandeFranchiseDTO;
import com.example.msdossier.entity.Document;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

public interface OperateurDossierService {

    DemandeFranchiseDTO creeDemandeBrouillon(DemandeFranchiseDTO dto, String operateurEmail);

    DemandeFranchiseDTO modifierDemandeBrouillon(String numeroDfd, DemandeFranchiseDTO dto, String operateurEmail);

    void supprimerDemandeBrouillon(String numeroDfd, String operateurEmail);

    DemandeFranchiseDTO soumettreDemande(String numeroDfd, String operateurEmail);

    List<DemandeFranchiseDTO> getDemandesParOperateur(String operateurEmail);

    DemandeFranchiseDTO getDemandeParNumero(String numeroDfd, String operateurEmail);

    byte[] genererPdfDossier(String numeroDfd, String operateurEmail);

    Document ajouterDocumentPhysique(String numeroDfd, String typeDocument, String description,
                                     MultipartFile file, String operateurEmail);

    Document getDocument(String numeroDfd, Long documentId, String operateurEmail);

    @Transactional
    Document uploadDocument(
            String numeroDfd,
            MultipartFile file,
            String type,
            String description
    ) throws IOException;
}