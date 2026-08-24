package com.example.msdossier.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsDTO {

    private long total;

    private long enAttente;

    private long affectees;

    private long validees;

    private long refusees;

    private Map<String, Long> parEtat;
}