package com.example.msdossier.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "historiques_demandes")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HistoriqueDemande {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", nullable = false, updatable = false)
    private String id;

    @Column(name = "numero_echange")
    private String numeroEchange;

    @Column(name = "fonction")
    private String fonction;

    @Column(name = "etat_atteint")
    private String etatAtteint;

    @Column(name = "date_action")
    private LocalDateTime dateAction;

    @Column(name = "observation", columnDefinition = "TEXT")
    private String observation;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "demande_dfd_id",
            referencedColumnName = "numero_dfd",
            nullable = false
    )
    @JsonBackReference("demande-historique")
    private DemandeFranchise demandeFranchise;

    @PrePersist
    public void prePersist() {
        if (dateAction == null) {
            dateAction = LocalDateTime.now();
        }
    }

    public String getAction() {
        if (etatAtteint != null) {
            return "Changement d'état vers : " + etatAtteint;
        } else {
            return "Action non spécifiée";
        }
    }

    public String getEtat() {
        if (etatAtteint != null) {
            return etatAtteint;
        } else {
            return "État non spécifié";
        }
    }

    public void setAction(String action) {


        // This method is intentionally left blank as the action is derived from etatAtteint
    }

    public void setEtat(String etat) {
        this.etatAtteint = etat;
    }
}