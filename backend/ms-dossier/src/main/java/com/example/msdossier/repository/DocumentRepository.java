package com.example.msdossier.repository;

import com.example.msdossier.entity.Document;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface DocumentRepository extends JpaRepository<Document, Long> {

    Optional<Document> findByIdAndDemandeFranchiseNumeroDfd(
            Long id,
            String numeroDfd
    );
}