package com.example.msdossier.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class HistoriqueDTO {

    private String numeroEchange;

    private String fonction;

    private String action;

    private String etatAtteint;

    private LocalDateTime dateAction;

    private String observation;

    private String utilisateur;

    public void setId(String s) {
        this.numeroEchange = s;
    }

    public void setEtat(String etat) {

    }
}