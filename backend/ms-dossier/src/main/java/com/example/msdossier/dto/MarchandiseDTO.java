package com.example.msdossier.dto;

import lombok.Data;
import java.util.List;

@Data
public class MarchandiseDTO {
    private String nomenclatureDouniere;
    private String designationCommerciale;
    private Double poidsNet;
    private String unitePoids;
    private Double quantiteNormalisee;
    private String uniteComplementaire;
    private String montantFob;
    private String montantFret;
    private String paysProvenance;
    private String paysOrigine;
    private String observation;

    // Ajout de la liste des imputations
    private List<MarchandiseImputeeDTO> marchandiseImputees;
}