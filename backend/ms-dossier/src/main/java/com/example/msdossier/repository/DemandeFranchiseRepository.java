package com.example.msdossier.repository;

import com.example.msdossier.entity.DemandeFranchise;
import com.example.msdossier.entity.EtatDemande;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DemandeFranchiseRepository
        extends JpaRepository<DemandeFranchise, String> {

    List<DemandeFranchise> findByOperateurEmail(String operateurEmail);

    Optional<DemandeFranchise> findByNumeroDfdAndOperateurEmail(String numeroDfd, String operateurEmail);

    List<DemandeFranchise> findByEtat(EtatDemande etatDemande);

    List<DemandeFranchise> findByAgentEmail(String agentEmail);
    List<DemandeFranchise> findByAgentEmailIsNotNull();

    // ✅ Correction du type de retour : List<DemandeFranchise>
    List<DemandeFranchise> findByAgentEmailIgnoreCase(String agentEmail);
}