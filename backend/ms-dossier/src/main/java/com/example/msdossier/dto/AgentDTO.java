package com.example.msdossier.dto;

import lombok.Data;
import lombok.Getter;
import lombok.Setter;

@Data
@Getter
@Setter
public class AgentDTO {
    private String id;
    private String nom;
    private String prenom;
    private String email;
    private String telephoneFixe;
    private String telephoneMobile;
    private String adresse;
    private String bureauRattachement;
}
