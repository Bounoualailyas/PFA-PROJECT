package com.example.msdossier.dto;

import com.example.msdossier.entity.EtatDemande;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
public class DemandeFranchiseDTO {
    private String numeroDfd;
    private String categorie;
    private EtatDemande etat;
    private LocalDateTime dateCreation;
    private String bureauDouanier;
    private String expediteur;
    private String adresseExpediteur;
    private String devise;
    private String numeroTitreDeChange;
    private String commentaire;       // Commentaire de l'opérateur
    private String commentaireAgent;  // ✅ Ajout pour le commentaire de l'agent
    private String operateurId;
    private String agentId;
    private String superviseurId;

    private List<MarchandiseDTO> marchandises;
    private List<DocumentDTO> documents;
    private List<HistoriqueDTO> historiques;
}