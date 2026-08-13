package com.example.msdossier.repository;

import com.example.msdossier.entity.DemandeFranchise;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DemandeFranchiseRepository extends JpaRepository<DemandeFranchise, String> {

    // Recherche par email de l'opérateur
    List<DemandeFranchise> findByOperateurId(String operateurId);

    // Recherche d'une demande spécifique appartenant à un email
    Optional<DemandeFranchise> findByNumeroDfdAndOperateurId(String numeroDfd, String operateurId);
}