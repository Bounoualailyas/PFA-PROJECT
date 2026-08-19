package com.example.msdossier.repository;

import com.example.msdossier.entity.Marchandise;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MarchandiseRepository extends JpaRepository<Marchandise, Long> {

    // Récupérer les marchandises d'une demande spécifique
    List<Marchandise> findByDemandeFranchiseNumeroDfd(String numeroDfd);
}