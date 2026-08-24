package com.example.msdossier.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AgentChargeDTO {

    private String agentEmail;

    private long totalDossiers;

    private long dossiersEnCours;

    private long dossiersValides;

    private long dossiersRefuses;

    private double pourcentageCharge;
}