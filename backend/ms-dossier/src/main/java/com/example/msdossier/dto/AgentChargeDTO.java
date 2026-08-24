package com.example.msdossier.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AgentChargeDTO {

    /**
     * Email de l'agent
     */
    private String agentEmail;

    /**
     * Nombre total de dossiers affectés à l'agent
     */
    private long totalDossiers;

    /**
     * Nombre de dossiers actuellement en cours
     */
    private long dossiersEnCours;

    /**
     * Nombre de dossiers validés / approuvés
     */
    private long dossiersValides;

    /**
     * Nombre de dossiers refusés / rejetés
     */
    private long dossiersRefuses;

    /**
     * Nombre de dossiers pour lesquels
     * un complément a été demandé
     */
    private long complementDemande;

    /**
     * Pourcentage de charge de l'agent
     */
    private double pourcentageCharge;
}