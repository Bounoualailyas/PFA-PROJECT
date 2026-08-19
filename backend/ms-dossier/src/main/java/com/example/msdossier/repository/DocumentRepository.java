package com.example.msdossier.repository;

import com.example.msdossier.entity.Document;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DocumentRepository extends JpaRepository<Document, String> {

    // Récupérer la liste des pièces jointes d'un dossier
    List<Document> findByDemandeFranchiseNumeroDfd(String numeroDfd);

    // Filtrer les documents par type (ex: FACTURE, CERTIFICAT_ORIGINE, etc.)
    List<Document> findByDemandeFranchiseNumeroDfdAndTypeDocument(String numeroDfd, String typeDocument);
}