package org.example.msauthentication.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class RegisterRequest {
    @NotBlank
    private String nom;

    @NotBlank
    private String prenom;

    @Email
    @NotBlank
    private String email;

    @NotBlank
    private String password;

    @NotBlank
    private String telephoneFixe;

    @NotBlank
    private String telephoneMobile;

    @NotBlank
    private String adresse;

    @NotBlank
    private Role role;

    @NotBlank
    private String faceDescriptor;

    //infos Opérateur Économique

    @NotBlank
    private String raisonSociale;

    @NotBlank
    private String centreRC;

    @NotBlank
    private String ifu;

    @NotBlank
    private String numeroEnregistrement;

    @NotBlank
    private String numeroRC;

    @NotBlank
    private String codePIN;

    @NotBlank
    private String taxeProfessionnelle;

    @NotBlank
    private String numeroFichierDCE;

    @NotBlank
    private String numeroVoie;

    @NotBlank
    private String LibelleVoie;

    @NotBlank
    private String codePostal;

    @NotBlank
    private String localite;
}
