package com.example.msdossier.entity;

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
    private byte[] contenu;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "demande_numero_dfd")
    private DemandeFranchise demandeFranchise;

    // Optional helper method if setting content from a UTF-8 String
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