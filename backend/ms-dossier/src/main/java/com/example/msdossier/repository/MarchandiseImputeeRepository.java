package com.example.msdossier.repository;

import com.example.msdossier.entity.MarchandiseImputee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MarchandiseImputeeRepository extends JpaRepository<MarchandiseImputee, Long> {

    // Récupérer les imputations liées à une marchandise donnée
    List<MarchandiseImputee> findByMarchandiseId(Long marchandiseId);
}