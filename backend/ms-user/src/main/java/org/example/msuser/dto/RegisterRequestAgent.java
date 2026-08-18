package org.example.msuser.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import org.example.msuser.enums.Role;

@Data
public class RegisterRequestAgent {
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
    private String matricule;

    @NotBlank
    private String bureauRattachement;
}
