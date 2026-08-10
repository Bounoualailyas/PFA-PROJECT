package org.example.msuser.dto;

import lombok.Data;

@Data
public class Agent extends UserDTO {
    private String matricule;
    private String bureauRattachement;
}
