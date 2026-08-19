package com.example.msdossier.repository;

import com.example.msdossier.entity.DecisionTracabilite;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DecisionTracabiliteRepository extends JpaRepository<DecisionTracabilite, String> {

    // Récupérer le bloc Traçabilité Ministère pour une demande
    List<DecisionTracabilite> findByDemandeFranchiseNumeroDfdOrderByDateDecisionDesc(String numeroDfd);
}