package org.example.msuser.services;

public interface Superviseur_service {

    void affecterDossier(String numDFD, String email);
    void reaffecterDossier(String numDFD, String email);
    void consultetrStatistique();
    void exporterDossier();
    void gererCompteUtilisateur(String email);
}
