package com.example.msdossier.entity;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "demandes_franchise")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DemandeFranchise {


    @Id
    @Column(name = "numero_dfd", nullable = false, updatable = false)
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

    @Column(name = "operateur_email", nullable = false)
    private String operateurEmail;

    @Column(name = "agent_email")
    private String agentEmail;

    @Column(name = "superviseur_email")
    private String superviseurEmail;

    @OneToMany(mappedBy = "demandeFranchise", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference("demande-historique")
    private List<HistoriqueDemande> historiques = new ArrayList<>();
    @OneToMany(mappedBy = "demandeFranchise", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference("demande-marchandise")
    private List<Marchandise> marchandises = new ArrayList<>();
    @OneToMany(mappedBy = "demandeFranchise", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference("demande-document") // 👈 Nommage identique à Document.java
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