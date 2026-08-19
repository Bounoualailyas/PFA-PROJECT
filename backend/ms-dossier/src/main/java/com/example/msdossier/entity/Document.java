package com.example.msdossier.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Data;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;

@Entity
@Data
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
    @Column(name = "contenu")
    @JsonIgnore // 👈 Exclut le binaire du JSON global (téléchargement séparé)
    private byte[] contenu;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "demande_numero_dfd")
    @JsonBackReference("demande-document") // 👈 Empêche la boucle infinie JSON
    private DemandeFranchise demandeFranchise;

    public void setContenuFromString(String content) {
        if (content != null) {
            this.contenu = content.getBytes(StandardCharsets.UTF_8);
        }
    }

    public void setContenue(String contenue) {
        if (contenue != null) {
            this.contenu = contenue.getBytes(StandardCharsets.UTF_8);
        }
    }
}