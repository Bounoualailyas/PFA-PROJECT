package com.example.msdossier.dto;

import lombok.Data;

@Data
public class UserDto {
    private String id;
    private String nom;
    private String prenom;
    private String email;
    private String telephoneFixe;
    private String telephoneMobile;
    private String adresse;
    private String role;
    private String raisonSociale;
    private String numeroRC;
    private String ifu;
    private String matricule;
    private String bureauRattachement;
}