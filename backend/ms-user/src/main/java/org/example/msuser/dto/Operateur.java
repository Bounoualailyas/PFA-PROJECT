package org.example.msuser.dto;

import lombok.Data;

@Data
public class Operateur extends UserDTO {
    private String raisonSociale;
    private String centreRC;
    private String ifu;
    private String numeroEnregistrement;
    private String numeroRC;
    private String codePIN;
    private String taxeProfessionnelle;
    private String numeroFichierDCE;
    private String numeroVoie;
    private String LibelleVoie;
    private String codePostal;
    private String localite;
}
