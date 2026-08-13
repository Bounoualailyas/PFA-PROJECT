package com.example.msdossier.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class MarchandiseImputeeDTO {
    private Long id;
    private LocalDateTime dateImputation;
    private Double montantImputation;
    private Double quantite;
    private String devise;
    private String numeroDum;
    private Long marchandiseId;
}