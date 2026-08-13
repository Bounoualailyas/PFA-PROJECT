package com.example.msdossier.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "decisions_tracabilite")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class DecisionTracabilite {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    private String typeDecision;
    private String nomDepartement;
    private String numeroVisa;
    private LocalDateTime dateDecision;
    private String commantaire;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "demande_dfd_id")
    @JsonBackReference("demande-decision")
    private DemandeFranchise demandeFranchise;
}