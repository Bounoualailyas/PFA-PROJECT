package com.example.msdossier.entity;

public enum EtatDemande {
    NOUVEAU,
    SOUMISE_MCE,
    ENVOIE_ADIL,
    VALIDEE,
    APPROUVEE,
    REFUSEE,
    REJETEE, // <-- Ajouté ici
    COMPLEMENT_DEMANDE,
    AFFECTEE_AGENT,
    CLOTUREE
}