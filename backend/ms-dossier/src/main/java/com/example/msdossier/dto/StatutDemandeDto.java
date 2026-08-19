package com.example.msdossier.dto;

import com.example.msdossier.entity.EtatDemande;
import lombok.Data;

@Data
public class StatutDemandeDto {
    private EtatDemande nouvelEtat; // ACCEPTA, REJET, COMPLEMENT_DEMANDE, etc.
    private String commentaire;    // Remarque / Motif de l'agent
}