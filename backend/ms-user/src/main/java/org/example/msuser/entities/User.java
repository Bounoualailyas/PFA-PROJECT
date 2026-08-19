package org.example.msuser.entities;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import org.example.msuser.enums.Role;
import jakarta.persistence.Id;

import java.util.UUID;

@Entity
@Data
@Table(name = "users", uniqueConstraints = { @UniqueConstraint(columnNames = "email")})

public class User {

    //ces infos sont pour tout les type d'utilisateur
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @NotBlank
    @Column(nullable = false)
    private String nom;

    @NotBlank
    @Column(nullable = false)
    private String prenom;

    @Email
    @NotBlank
    @Column(nullable = false, unique = true)
    private String email;

    @NotBlank
    @Column(nullable = false)
    private String password;

    @NotBlank
    @Column(nullable = false)
    private String telephoneFixe;

    @NotBlank
    @Column(nullable = false)
    private String telephoneMobile;

    @NotBlank
    @Column(nullable = false)
    private String adresse;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    @Column(columnDefinition = "TEXT")
    private String faceDescriptor;

    //Informations de l'opérateur économique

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

    //Informations Agent

    private String matricule;

    private String bureauRattachement;

    //Informations Superviseur

    private String departement;
}
