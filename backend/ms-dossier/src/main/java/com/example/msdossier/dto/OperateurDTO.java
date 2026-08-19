package com.example.msdossier.dto;

import lombok.Data;
import lombok.Getter;
import lombok.Setter;

@Data
@Getter
@Setter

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