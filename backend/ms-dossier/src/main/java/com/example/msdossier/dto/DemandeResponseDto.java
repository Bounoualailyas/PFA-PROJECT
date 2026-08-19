package com.example.msdossier.dto;

import com.example.msdossier.entity.DemandeFranchise;
import lombok.Data;

@Data
public class DemandeResponseDto {
    private DemandeFranchise demande;
    private UserDto operateur;
    private UserDto agent;
}