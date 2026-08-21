package com.example.msdossier.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Data;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;

@Entity
@Data
@Table(name = "documents")
@Getter
@Setter
public class Document {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nomFichier;
    private String typeDocument;
    private String extension;
    private LocalDateTime dateAjout;
    private String description;

    @Lob
    @Column(name = "contenu", columnDefinition = "bytea")
    @JdbcTypeCode(SqlTypes.BINARY) // 👈 Force Hibernate à envoyer du binaire pur (bytea) au lieu d'un OID
    @JsonIgnore // Exclut le binaire du JSON global
    private byte[] contenu;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "demande_numero_dfd")
    @JsonBackReference("demande-document") // 👈 Empêche la boucle infinie JSON
    private DemandeFranchise demandeFranchise;


}