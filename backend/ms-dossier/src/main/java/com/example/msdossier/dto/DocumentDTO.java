package com.example.msdossier.dto;

import lombok.Data;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Data
public class DocumentDTO {

    private String id;

    private String nomFichier;

    private String typeDocument;

    private String extension;

    private LocalDateTime dateAjout;

    private String description;

    private byte[] contenu;


}

