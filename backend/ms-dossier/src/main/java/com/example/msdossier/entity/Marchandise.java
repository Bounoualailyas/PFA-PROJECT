package com.example.msdossier.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "marchandises")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class Marchandise {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nomenclatureDouniere;
    private String designationCommerciale;
    private Double poidsNet;
    private String unitePoids;
    private Double quantiteNormalisee;
    private String uniteComplementaire;
    private String montantFob;
    private String montantFret;
    private String paysProvenance;
    private String paysOrigine;
    private String observation;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "demande_dfd_id")
    @JsonBackReference("demande-marchandise")
    private DemandeFranchise demandeFranchise;

    @OneToMany(mappedBy = "marchandise", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference("marchandise-imputee")
    private List<MarchandiseImputee> marchandiseImputees = new ArrayList<>();
}