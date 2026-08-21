package com.example.msdossier.dto;

import lombok.*;

import java.util.Map;
@Data
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Setter
public class DashboardStatsDTO {

    private long totalDemandes;
    private long demandesEnAttente;
    private long demandesAffectees;
    private long demandesValidees;
    private long demandesRefusees;
    private Map<String, Long> demandesParEtat;


}