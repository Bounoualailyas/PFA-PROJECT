package com.example.msdossier.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "historiques_demandes")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class HistoriqueDemande {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    private String numeroEchange;
    private String fonction;
    private String etatAtteint;
    private LocalDateTime dateAction;
    private String observation;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "demande_dfd_id")
    @JsonBackReference("demande-historique")
    private DemandeFranchise demandeFranchise;
}