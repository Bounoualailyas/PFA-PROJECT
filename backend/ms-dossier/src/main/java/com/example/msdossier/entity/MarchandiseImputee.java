package com.example.msdossier.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "marchandises_imputees")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class MarchandiseImputee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDateTime dateImputation;
    private Double montantImputation;
    private Double quantite;
    private String devise;
    private String numeroDum;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "marchandise_id", nullable = false)
    @JsonBackReference("marchandise-imputee")
    private Marchandise marchandise;
}