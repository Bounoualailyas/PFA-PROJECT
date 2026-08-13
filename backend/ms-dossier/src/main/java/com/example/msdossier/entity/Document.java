package com.example.msdossier.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "documents")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class Document {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nomFichier;
    private String typeDocument;
    private String extension;
    private LocalDateTime dateAjout;
    private String description;

    @Column(columnDefinition = "TEXT")
    private String contenue;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "demande_dfd_id")
    @JsonBackReference("demande-document")
    private DemandeFranchise demandeFranchise;
}