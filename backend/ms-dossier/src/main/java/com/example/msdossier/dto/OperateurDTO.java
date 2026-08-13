package com.example.msdossier.dto;

import lombok.Data;

@Data
public class OperateurDTO {
    private String id;
    private String nom;
    private String prenom;
    private String email;
    private String raisonSociale;
    private String centreRC;
    private String ifu;
    private String numeroRC;
}