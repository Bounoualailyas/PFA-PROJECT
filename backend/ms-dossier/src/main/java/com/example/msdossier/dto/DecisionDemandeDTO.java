package com.example.msdossier.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DecisionDemandeDTO {

    private String nouvelleDecision;

    private String commentaire;

    private String nomDepartement;

    private String numeroVisa;
}