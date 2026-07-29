package org.example.msuser.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import org.example.msuser.enums.Role;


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
        private String nationalite;

        @NotBlank
        private Role role;

        @NotBlank
        private String faceDescriptor;

    }
