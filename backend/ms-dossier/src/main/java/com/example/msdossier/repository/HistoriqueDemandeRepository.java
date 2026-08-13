package com.example.msdossier.repository;

import com.example.msdossier.entity.HistoriqueDemande;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HistoriqueDemandeRepository extends JpaRepository<HistoriqueDemande, String> {

    /**
     * Optionnel : Permet d'extraire l'historique d'une demande par son numéro DFD.
     */
    List<HistoriqueDemande> findByDemandeFranchiseNumeroDfd(String numeroDfd);
}