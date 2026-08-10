package org.example.msuser.dto;

import jakarta.persistence.Column;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import org.example.msuser.enums.Role;

@Data
public class UserDTO {

    private String id;
    private String nom;
    private String prenom;
    private String email;
    private String password;
    private String telephoneFixe;
    private String telephoneMobile;
    private String adresse;
    private Role role;
}
