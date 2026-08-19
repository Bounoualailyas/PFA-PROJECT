package com.example.msdossier.repository;

import com.example.msdossier.entity.HistoriqueDemande;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HistoriqueDemandeRepository
        extends JpaRepository<HistoriqueDemande, String> {

    List<HistoriqueDemande> findByDemandeFranchiseNumeroDfdOrderByDateActionDesc(
            String numeroDfd
    );
}