package com.example.msdossier.entity;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "demandes_franchise")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class DemandeFranchise {

    @Id
    private String numeroDfd;
    private String categorie;

    @Enumerated(EnumType.STRING)
    private EtatDemande etat;

    private LocalDateTime dateCreation;
    private String bureauDouanier;
    private String expediteur;
    private String adresseExpediteur;
    private String devise;
    private String numeroTitreDeChange;
    private String commentaire;

    @Column(name = "operateur_id", nullable = false)
    private String operateurId;

    @Column(name = "agent_id")
    private String agentId;

    @Column(name = "superviseur_id")
    private String superviseurId;

    @OneToMany(mappedBy = "demandeFranchise", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference("demande-historique")
    private List<HistoriqueDemande> historiques = new ArrayList<>();

    @OneToMany(mappedBy = "demandeFranchise", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference("demande-marchandise")
    private List<Marchandise> marchandises = new ArrayList<>();

    @OneToMany(mappedBy = "demandeFranchise", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference("demande-document")
    private List<Document> documents = new ArrayList<>();

    @OneToMany(mappedBy = "demandeFranchise", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference("demande-decision")
    private List<DecisionTracabilite> decisionsTracabilite = new ArrayList<>();

    @PrePersist
    public void prePersist() {
        if (this.dateCreation == null) {
            this.dateCreation = LocalDateTime.now();
        }
    }

    public void setCommentaireAgent(String commentaire) {
        this.commentaire = commentaire;
    }
}