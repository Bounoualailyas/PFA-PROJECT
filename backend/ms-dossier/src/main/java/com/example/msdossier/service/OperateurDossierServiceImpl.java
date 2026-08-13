package com.example.msdossier.service;

import com.example.msdossier.client.UserRestClient;
import com.example.msdossier.dto.DemandeFranchiseDTO;
import com.example.msdossier.dto.OperateurDTO;
import com.example.msdossier.entity.*;
import com.example.msdossier.repository.DemandeFranchiseRepository;
import com.example.msdossier.repository.HistoriqueDemandeRepository;

// Imports iText 7
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.properties.UnitValue;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class OperateurDossierServiceImpl implements OperateurDossierService {

    private final DemandeFranchiseRepository demandeRepository;
    private final HistoriqueDemandeRepository historiqueRepository;
    private final UserRestClient userRestClient;

    public OperateurDossierServiceImpl(DemandeFranchiseRepository demandeRepository,
                                       HistoriqueDemandeRepository historiqueRepository,
                                       UserRestClient userRestClient) {
        this.demandeRepository = demandeRepository;
        this.historiqueRepository = historiqueRepository;
        this.userRestClient = userRestClient;
    }

    @Override
    public DemandeFranchise creeDemandeBrouillon(DemandeFranchiseDTO dto, String operateurEmail) {
        // Validation de l'existence de l'opérateur via Feign ms-user
        OperateurDTO operateur = userRestClient.getOperateurProfileByEmail(operateurEmail);
        if (operateur == null) {
            throw new RuntimeException("Opérateur non trouvé avec l'email : " + operateurEmail);
        }

        DemandeFranchise demande = new DemandeFranchise();
        String numeroDfd = (dto.getNumeroDfd() != null && !dto.getNumeroDfd().isBlank())
                ? dto.getNumeroDfd()
                : "DFD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        demande.setNumeroDfd(numeroDfd);
        demande.setCategorie(dto.getCategorie());
        demande.setEtat(EtatDemande.NOUVEAU);
        demande.setDateCreation(LocalDateTime.now());
        demande.setBureauDouanier(dto.getBureauDouanier());
        demande.setExpediteur(dto.getExpediteur());
        demande.setAdresseExpediteur(dto.getAdresseExpediteur());
        demande.setDevise(dto.getDevise());
        demande.setNumeroTitreDeChange(dto.getNumeroTitreDeChange());
        demande.setOperateurId(operateurEmail);

        // Association des marchandises
        if (dto.getMarchandises() != null && !dto.getMarchandises().isEmpty()) {
            List<Marchandise> marchandises = dto.getMarchandises().stream().map(mDto -> {
                Marchandise m = new Marchandise();
                m.setNomenclatureDouniere(mDto.getNomenclatureDouniere());
                m.setDesignationCommerciale(mDto.getDesignationCommerciale());
                m.setPoidsNet(mDto.getPoidsNet());
                m.setUnitePoids(mDto.getUnitePoids() != null ? mDto.getUnitePoids() : "KG");
                m.setQuantiteNormalisee(mDto.getQuantiteNormalisee());
                m.setUniteComplementaire(mDto.getUniteComplementaire() != null ? mDto.getUniteComplementaire() : "U");
                m.setMontantFob(mDto.getMontantFob());
                m.setMontantFret(mDto.getMontantFret());
                m.setPaysProvenance(mDto.getPaysProvenance());
                m.setPaysOrigine(mDto.getPaysOrigine());
                m.setObservation(mDto.getObservation());
                m.setDemandeFranchise(demande);
                return m;
            }).toList();

            demande.setMarchandises(marchandises);
        }

        // Association des documents joints
        if (dto.getDocuments() != null && !dto.getDocuments().isEmpty()) {
            List<Document> documents = dto.getDocuments().stream().map(dDto -> {
                Document doc = new Document();
                doc.setNomFichier(dDto.getNomFichier());
                doc.setTypeDocument(dDto.getTypeDocument());
                doc.setExtension(dDto.getExtension());
                doc.setDateAjout(dDto.getDateAjout() != null ? dDto.getDateAjout() : LocalDateTime.now());
                doc.setDescription(dDto.getDescription());
                doc.setContenue(dDto.getContenue());
                doc.setDemandeFranchise(demande);
                return doc;
            }).toList();
            demande.setDocuments(documents);
        }

        DemandeFranchise savedDemande = demandeRepository.save(demande);

        // Historique de création
        addHistorique(savedDemande, "Création du brouillon de demande", EtatDemande.NOUVEAU.name());

        return savedDemande;
    }

    // ==========================================
    //  NOUVELLE MÉTHODE : UPDATE (MODIFIER)
    // ==========================================
    @Override
    public DemandeFranchise modifierDemandeBrouillon(String numeroDfd, DemandeFranchiseDTO dto, String operateurEmail) {
        DemandeFranchise demande = demandeRepository.findById(numeroDfd)
                .orElseThrow(() -> new RuntimeException("Demande non trouvée : " + numeroDfd));

        // Vérification de sécurité
        if (!demande.getOperateurId().equals(operateurEmail)) {
            throw new RuntimeException("Accès non autorisé à cette demande.");
        }

        // Règle métier : Seule une demande à l'état NOUVEAU peut être modifiée
        if (demande.getEtat() != EtatDemande.NOUVEAU) {
            throw new RuntimeException("Seules les demandes à l'état 'NOUVEAU' (brouillon) peuvent être modifiées.");
        }

        // Mise à jour des champs simples
        demande.setCategorie(dto.getCategorie());
        demande.setBureauDouanier(dto.getBureauDouanier());
        demande.setExpediteur(dto.getExpediteur());
        demande.setAdresseExpediteur(dto.getAdresseExpediteur());
        demande.setDevise(dto.getDevise());
        demande.setNumeroTitreDeChange(dto.getNumeroTitreDeChange());

        // Mise à jour de la liste des Marchandises (Clear + Add pour OrphanRemoval)
        if (demande.getMarchandises() != null) {
            demande.getMarchandises().clear();
        } else {
            demande.setMarchandises(new ArrayList<>());
        }

        if (dto.getMarchandises() != null && !dto.getMarchandises().isEmpty()) {
            for (var mDto : dto.getMarchandises()) {
                Marchandise m = new Marchandise();
                m.setNomenclatureDouniere(mDto.getNomenclatureDouniere());
                m.setDesignationCommerciale(mDto.getDesignationCommerciale());
                m.setPoidsNet(mDto.getPoidsNet());
                m.setUnitePoids(mDto.getUnitePoids() != null ? mDto.getUnitePoids() : "KG");
                m.setQuantiteNormalisee(mDto.getQuantiteNormalisee());
                m.setUniteComplementaire(mDto.getUniteComplementaire() != null ? mDto.getUniteComplementaire() : "U");
                m.setMontantFob(mDto.getMontantFob());
                m.setMontantFret(mDto.getMontantFret());
                m.setPaysProvenance(mDto.getPaysProvenance());
                m.setPaysOrigine(mDto.getPaysOrigine());
                m.setObservation(mDto.getObservation());
                m.setDemandeFranchise(demande);

                demande.getMarchandises().add(m);
            }
        }

        // Mise à jour de la liste des Documents Joints (Clear + Add pour OrphanRemoval)
        if (demande.getDocuments() != null) {
            demande.getDocuments().clear();
        } else {
            demande.setDocuments(new ArrayList<>());
        }

        if (dto.getDocuments() != null && !dto.getDocuments().isEmpty()) {
            for (var dDto : dto.getDocuments()) {
                Document doc = new Document();
                doc.setNomFichier(dDto.getNomFichier());
                doc.setTypeDocument(dDto.getTypeDocument());
                doc.setExtension(dDto.getExtension());
                doc.setDateAjout(dDto.getDateAjout() != null ? dDto.getDateAjout() : LocalDateTime.now());
                doc.setDescription(dDto.getDescription());
                doc.setContenue(dDto.getContenue());
                doc.setDemandeFranchise(demande);

                demande.getDocuments().add(doc);
            }
        }

        DemandeFranchise updatedDemande = demandeRepository.save(demande);

        // Historique de modification
        addHistorique(updatedDemande, "Mise à jour du brouillon de demande", demande.getEtat().name());

        return updatedDemande;
    }

    // ==========================================
    //  NOUVELLE MÉTHODE : DELETE (SUPPRIMER)
    // ==========================================
    @Override
    public void supprimerDemandeBrouillon(String numeroDfd, String operateurEmail) {
        DemandeFranchise demande = demandeRepository.findById(numeroDfd)
                .orElseThrow(() -> new RuntimeException("Demande non trouvée : " + numeroDfd));

        // Vérification de sécurité
        if (!demande.getOperateurId().equals(operateurEmail)) {
            throw new RuntimeException("Accès non autorisé à cette demande.");
        }

        // Règle métier : Seule une demande à l'état NOUVEAU peut être supprimée
        if (demande.getEtat() != EtatDemande.NOUVEAU) {
            throw new RuntimeException("Seules les demandes à l'état 'NOUVEAU' (brouillon) peuvent être supprimées.");
        }

        // Suppression de la demande (CascadeType.ALL supprimera automatiquement Marchandises, Documents, Historiques)
        demandeRepository.delete(demande);
    }

    @Override
    public DemandeFranchise soumettreDemande(String numeroDfd, String operateurEmail) {
        DemandeFranchise demande = demandeRepository.findById(numeroDfd)
                .orElseThrow(() -> new RuntimeException("Demande non trouvée : " + numeroDfd));

        if (!demande.getOperateurId().equals(operateurEmail)) {
            throw new RuntimeException("Action non autorisée sur cette demande.");
        }

        demande.setEtat(EtatDemande.SOUMISE_MCE);
        DemandeFranchise updated = demandeRepository.save(demande);

        addHistorique(updated, "Soumission de la demande au MCE", EtatDemande.SOUMISE_MCE.name());

        return updated;
    }

    @Override
    public List<DemandeFranchise> getDemandesParOperateur(String operateurEmail) {
        return demandeRepository.findByOperateurId(operateurEmail);
    }

    @Override
    public DemandeFranchise getDemandeParNumero(String numeroDfd, String operateurEmail) {
        DemandeFranchise demande = demandeRepository.findById(numeroDfd)
                .orElseThrow(() -> new RuntimeException("Demande non trouvée : " + numeroDfd));

        if (!demande.getOperateurId().equals(operateurEmail)) {
            throw new RuntimeException("Accès non autorisé à cette demande.");
        }
        return demande;
    }

    @Override
    public byte[] genererPdfDossier(String numeroDfd, String operateurEmail) {
        DemandeFranchise demande = getDemandeParNumero(numeroDfd, operateurEmail);

        ByteArrayOutputStream out = new ByteArrayOutputStream();

        try {
            PdfWriter writer = new PdfWriter(out);
            PdfDocument pdfDoc = new PdfDocument(writer);
            com.itextpdf.layout.Document document = new com.itextpdf.layout.Document(pdfDoc);

            // En-tête du document
            document.add(new Paragraph("DEMANDE DE FRANCHISE DOUANIERE")
                    .setBold()
                    .setFontSize(18));

            document.add(new Paragraph("N° DFD : " + demande.getNumeroDfd()).setBold());
            document.add(new Paragraph("État : " + demande.getEtat()));
            document.add(new Paragraph("Date création : " + demande.getDateCreation()));
            document.add(new Paragraph("Bureau Douanier : " + (demande.getBureauDouanier() != null ? demande.getBureauDouanier() : "-")));
            document.add(new Paragraph("Expéditeur : " + (demande.getExpediteur() != null ? demande.getExpediteur() : "-")));
            document.add(new Paragraph("Adresse Expéditeur : " + (demande.getAdresseExpediteur() != null ? demande.getAdresseExpediteur() : "-")));
            document.add(new Paragraph("Opérateur (Email) : " + demande.getOperateurId()));
            document.add(new Paragraph("\n"));

            // Section Marchandises
            document.add(new Paragraph("Liste des Marchandises").setBold().setFontSize(14));

            if (demande.getMarchandises() != null && !demande.getMarchandises().isEmpty()) {
                Table table = new Table(UnitValue.createPercentArray(new float[]{3, 4, 2, 2, 2})).useAllAvailableWidth();
                table.addHeaderCell("Nomenclature");
                table.addHeaderCell("Désignation");
                table.addHeaderCell("Poids Net");
                table.addHeaderCell("Montant FOB");
                table.addHeaderCell("Pays Origine");

                for (Marchandise m : demande.getMarchandises()) {
                    table.addCell(m.getNomenclatureDouniere() != null ? m.getNomenclatureDouniere() : "");
                    table.addCell(m.getDesignationCommerciale() != null ? m.getDesignationCommerciale() : "");
                    table.addCell(m.getPoidsNet() != null ? m.getPoidsNet().toString() : "");
                    table.addCell(m.getMontantFob() != null ? m.getMontantFob().toString() : "");
                    table.addCell(m.getPaysOrigine() != null ? m.getPaysOrigine() : "");
                }
                document.add(table);
            } else {
                document.add(new Paragraph("Aucune marchandise associée."));
            }

            document.add(new Paragraph("\n"));

            // Section Documents joints
            document.add(new Paragraph("Documents Joints").setBold().setFontSize(14));
            if (demande.getDocuments() != null && !demande.getDocuments().isEmpty()) {
                for (Document doc : demande.getDocuments()) {
                    document.add(new Paragraph("- " + doc.getNomFichier() + " (" + doc.getTypeDocument() + ")"));
                }
            } else {
                document.add(new Paragraph("Aucun document joint."));
            }

            document.close();
        } catch (Exception e) {
            throw new RuntimeException("Erreur lors de la génération du PDF : " + e.getMessage(), e);
        }

        return out.toByteArray();
    }

    private void addHistorique(DemandeFranchise demande, String observation, String etat) {
        HistoriqueDemande h = new HistoriqueDemande();
        h.setNumeroEchange(UUID.randomUUID().toString());
        h.setFonction("OPERATEUR");
        h.setEtatAtteint(etat);
        h.setDateAction(LocalDateTime.now());
        h.setObservation(observation);
        h.setDemandeFranchise(demande);
        historiqueRepository.save(h);
    }
}