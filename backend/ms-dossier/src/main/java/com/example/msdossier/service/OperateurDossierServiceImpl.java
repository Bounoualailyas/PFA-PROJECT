package com.example.msdossier.service;

import com.example.msdossier.client.UserRestClient;
import com.example.msdossier.dto.*;
import com.example.msdossier.entity.*;
import com.example.msdossier.repository.DemandeFranchiseRepository;
import com.example.msdossier.repository.HistoriqueDemandeRepository;

// Imports iText 7 core
import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.kernel.colors.DeviceRgb;
import com.itextpdf.kernel.events.Event;
import com.itextpdf.kernel.events.IEventHandler;
import com.itextpdf.kernel.events.PdfDocumentEvent;
import com.itextpdf.kernel.font.PdfFontFactory;
import com.itextpdf.io.font.constants.StandardFonts;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfPage;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.kernel.pdf.canvas.PdfCanvas;

// Imports iText 7 layout
import com.itextpdf.layout.borders.Border;
import com.itextpdf.layout.borders.SolidBorder;
import com.itextpdf.layout.element.Cell;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.UnitValue;
import com.itextpdf.layout.properties.VerticalAlignment;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.springframework.web.multipart.MultipartFile;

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

    // =========================================================================
    // MAPPERS ENTITY -> DTO
    // =========================================================================

    private DemandeFranchiseDTO toDto(DemandeFranchise d) {
        DemandeFranchiseDTO dto = new DemandeFranchiseDTO();
        dto.setNumeroDfd(d.getNumeroDfd());
        dto.setCategorie(d.getCategorie());
        dto.setEtat(d.getEtat());
        dto.setDateCreation(d.getDateCreation());
        dto.setBureauDouanier(d.getBureauDouanier());
        dto.setExpediteur(d.getExpediteur());
        dto.setAdresseExpediteur(d.getAdresseExpediteur());
        dto.setDevise(d.getDevise());
        dto.setNumeroTitreDeChange(d.getNumeroTitreDeChange());
        dto.setCommentaire(d.getCommentaire());
        dto.setOperateurId(d.getOperateurEmail());
        dto.setAgentId(d.getAgentEmail());
        dto.setSuperviseurId(d.getSuperviseurEmail());
        dto.setCommentaireAgent(d.getCommentaireAgent());

        if (d.getMarchandises() != null) {
            dto.setMarchandises(d.getMarchandises().stream()
                    .map(this::toMarchandiseDto)
                    .toList());
        }

        if (d.getDocuments() != null) {
            dto.setDocuments(d.getDocuments().stream()
                    .map(this::toDocumentDtoSansContenu)
                    .toList());
        }

        if (d.getHistoriques() != null) {
            dto.setHistoriques(
                    d.getHistoriques()
                            .stream()
                            .map(this::toHistoriqueDto)
                            .toList()
            );
        }

        return dto;
    }

    private MarchandiseDTO toMarchandiseDto(Marchandise m) {
        MarchandiseDTO dto = new MarchandiseDTO();
        dto.setNomenclatureDouniere(m.getNomenclatureDouniere());
        dto.setDesignationCommerciale(m.getDesignationCommerciale());
        dto.setPoidsNet(m.getPoidsNet());
        dto.setUnitePoids(m.getUnitePoids());
        dto.setQuantiteNormalisee(m.getQuantiteNormalisee());
        dto.setUniteComplementaire(m.getUniteComplementaire());
        dto.setMontantFob(m.getMontantFob());
        dto.setMontantFret(m.getMontantFret());
        dto.setPaysProvenance(m.getPaysProvenance());
        dto.setPaysOrigine(m.getPaysOrigine());
        dto.setObservation(m.getObservation());

        return dto;
    }

    private DocumentDTO toDocumentDtoSansContenu(Document doc) {
        DocumentDTO dto = new DocumentDTO();
        dto.setId(doc.getId() != null ? String.valueOf(doc.getId()) : null);
        dto.setNomFichier(doc.getNomFichier());
        dto.setTypeDocument(doc.getTypeDocument());
        dto.setExtension(doc.getExtension());
        dto.setDateAjout(doc.getDateAjout());
        dto.setDescription(doc.getDescription());
        return dto;
    }

    // =========================================================================
    // CREER BROUILLON
    // =========================================================================

    @Override
    public DemandeFranchiseDTO creeDemandeBrouillon(DemandeFranchiseDTO dto, String operateurEmail) {
        /*OperateurDTO operateur = userRestClient.getOperateurProfileByEmail(operateurEmail);
        if (operateur == null) {
            throw new RuntimeException("Opérateur non trouvé avec l'email : " + operateurEmail);
        }*/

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
        demande.setOperateurEmail(operateurEmail);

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

        if (dto.getDocuments() != null && !dto.getDocuments().isEmpty()) {
            List<Document> documents = dto.getDocuments().stream().map(dDto -> {
                Document doc = new Document();
                doc.setNomFichier(dDto.getNomFichier());
                doc.setTypeDocument(dDto.getTypeDocument());
                doc.setExtension(dDto.getExtension());
                doc.setDateAjout(dDto.getDateAjout() != null ? dDto.getDateAjout() : LocalDateTime.now());
                doc.setDescription(dDto.getDescription());
                doc.setContenu(dDto.getContenu());
                doc.setDemandeFranchise(demande);
                return doc;
            }).toList();
            demande.setDocuments(documents);
        }

        DemandeFranchise savedDemande = demandeRepository.save(demande);
        addHistorique(savedDemande, "Création du brouillon de demande", EtatDemande.NOUVEAU.name());

        return toDto(savedDemande);
    }

    // =========================================================================
    // MODIFIER BROUILLON
    // =========================================================================

    // =========================================================================
    // MODIFIER BROUILLON (VERSION CORRIGÉE)
    // =========================================================================

    // =========================================================================
    // MODIFIER BROUILLON (VERSION CORRIGÉE ET SÉCURISÉE POUR LES DOCUMENTS)
    // =========================================================================

    @Override
    @Transactional
    public DemandeFranchiseDTO modifierDemandeBrouillon(
            String numeroDfd,
            DemandeFranchiseDTO dto,
            String operateurEmail) {

        // ============================================================
        // 1. RECHERCHER LA DEMANDE
        // ============================================================

        DemandeFranchise demande = demandeRepository.findById(numeroDfd)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Demande non trouvée : " + numeroDfd
                        )
                );

        // ============================================================
        // 2. VÉRIFIER LE PROPRIÉTAIRE
        // ============================================================

        if (demande.getOperateurEmail() == null ||
                !demande.getOperateurEmail().equals(operateurEmail)) {

            throw new RuntimeException(
                    "Accès non autorisé à cette demande."
            );
        }

        // ============================================================
        // 3. VÉRIFIER L'ÉTAT
        // ============================================================

        if (demande.getEtat() != EtatDemande.NOUVEAU &&
                demande.getEtat() != EtatDemande.REJETEE &&
                demande.getEtat() != EtatDemande.COMPLEMENT_DEMANDE &&
                demande.getEtat() != EtatDemande.SOUMISE_MCE) {

            throw new RuntimeException(
                    "Impossible de modifier la demande dans son état actuel : "
                            + demande.getEtat()
            );
        }

        // ============================================================
        // 4. CONSERVER L'ANCIEN ÉTAT POUR L'HISTORIQUE
        // ============================================================

        EtatDemande ancienEtat = demande.getEtat();

        // ============================================================
        // 5. SI REJETÉE / COMPLÉMENT / SOUMISE
        //    => RETOUR À NOUVEAU
        // ============================================================

        if (ancienEtat == EtatDemande.REJETEE ||
                ancienEtat == EtatDemande.COMPLEMENT_DEMANDE ||
                ancienEtat == EtatDemande.SOUMISE_MCE) {

            demande.setEtat(EtatDemande.NOUVEAU);
        }

        // ============================================================
        // 6. MODIFIER LES INFORMATIONS GÉNÉRALES
        // ============================================================

        if (dto.getCategorie() != null) {
            demande.setCategorie(dto.getCategorie());
        }

        if (dto.getBureauDouanier() != null) {
            demande.setBureauDouanier(dto.getBureauDouanier());
        }

        if (dto.getExpediteur() != null) {
            demande.setExpediteur(dto.getExpediteur());
        }

        if (dto.getAdresseExpediteur() != null) {
            demande.setAdresseExpediteur(
                    dto.getAdresseExpediteur()
            );
        }

        if (dto.getDevise() != null) {
            demande.setDevise(dto.getDevise());
        }

        if (dto.getNumeroTitreDeChange() != null) {
            demande.setNumeroTitreDeChange(
                    dto.getNumeroTitreDeChange()
            );
        }

        // ============================================================
        // 7. MODIFIER LE COMMENTAIRE SI PRÉSENT
        // ============================================================

        if (dto.getCommentaire() != null) {
            demande.setCommentaire(dto.getCommentaire());
        }

        // ============================================================
        // 8. MARCHANDISES
        //
        // Les marchandises sont remplacées par les nouvelles données.
        // Les documents NE SONT PAS TOUCHÉS.
        // ============================================================

        if (demande.getMarchandises() == null) {
            demande.setMarchandises(new ArrayList<>());
        } else {
            demande.getMarchandises().clear();
        }

        if (dto.getMarchandises() != null) {

            for (MarchandiseDTO mDto : dto.getMarchandises()) {

                if (mDto == null) {
                    continue;
                }

                Marchandise m = new Marchandise();

                m.setNomenclatureDouniere(
                        mDto.getNomenclatureDouniere()
                );

                m.setDesignationCommerciale(
                        mDto.getDesignationCommerciale()
                );

                m.setPoidsNet(
                        mDto.getPoidsNet()
                );

                m.setUnitePoids(
                        mDto.getUnitePoids() != null
                                ? mDto.getUnitePoids()
                                : "KG"
                );

                m.setQuantiteNormalisee(
                        mDto.getQuantiteNormalisee()
                );

                m.setUniteComplementaire(
                        mDto.getUniteComplementaire() != null
                                ? mDto.getUniteComplementaire()
                                : "U"
                );

                m.setMontantFob(
                        mDto.getMontantFob()
                );

                m.setMontantFret(
                        mDto.getMontantFret()
                );

                m.setPaysProvenance(
                        mDto.getPaysProvenance()
                );

                m.setPaysOrigine(
                        mDto.getPaysOrigine()
                );

                m.setObservation(
                        mDto.getObservation()
                );

                // Relation
                m.setDemandeFranchise(demande);

                demande.getMarchandises().add(m);
            }
        }

        // ============================================================
        // 9. DOCUMENTS
        //
        // IMPORTANT :
        // ON NE TOUCHE PAS AUX DOCUMENTS EXISTANTS.
        //
        // Pas de clear()
        // Pas de removeIf()
        // Pas de remplacement
        // Pas de modification du contenu
        // ============================================================

        // Les documents déjà présents dans demande.getDocuments()
        // restent exactement comme ils sont en base.

        // ============================================================
        // 10. SAUVEGARDER LA DEMANDE
        // ============================================================

        DemandeFranchise updatedDemande =
                demandeRepository.save(demande);

        // ============================================================
        // 11. HISTORIQUE
        // ============================================================

        String observation;

        if (ancienEtat == EtatDemande.REJETEE) {

            observation =
                    "Correction et modification de la demande rejetée";

        } else if (ancienEtat == EtatDemande.COMPLEMENT_DEMANDE) {

            observation =
                    "Modification de la demande suite à une demande de complément";

        } else if (ancienEtat == EtatDemande.SOUMISE_MCE) {

            observation =
                    "Modification de la demande précédemment soumise au MCE";

        } else {

            observation =
                    "Modification de la demande";

        }

        addHistorique(
                updatedDemande,
                observation +
                        " (état précédent : " +
                        ancienEtat.name() +
                        ")",
                updatedDemande.getEtat().name()
        );

        // ============================================================
        // 12. RETOUR DTO
        // ============================================================

        return toDto(updatedDemande);
    }
    // =========================================================================

    @Override
    public void supprimerDemandeBrouillon(String numeroDfd, String operateurEmail) {
        DemandeFranchise demande = demandeRepository.findById(numeroDfd)
                .orElseThrow(() -> new RuntimeException("Demande non trouvée : " + numeroDfd));

        if (!demande.getOperateurEmail().equals(operateurEmail)) {
            throw new RuntimeException("Accès non autorisé à cette demande.");
        }

        if (demande.getEtat() != EtatDemande.NOUVEAU) {
            throw new RuntimeException("Seules les demandes à l'état 'NOUVEAU' peuvent être supprimées.");
        }

        demandeRepository.delete(demande);
    }

    // =========================================================================
    // SOUMETTRE
    // =========================================================================

    @Override
    public DemandeFranchiseDTO soumettreDemande(String numeroDfd, String operateurEmail) {
        DemandeFranchise demande = demandeRepository.findById(numeroDfd)
                .orElseThrow(() -> new RuntimeException("Demande non trouvée : " + numeroDfd));

        if (!demande.getOperateurEmail().equals(operateurEmail)) {
            throw new RuntimeException("Action non autorisée sur cette demande.");
        }

        demande.setEtat(EtatDemande.SOUMISE_MCE);
        DemandeFranchise updated = demandeRepository.save(demande);

        addHistorique(updated, "Soumission de la demande au MCE", EtatDemande.SOUMISE_MCE.name());

        return toDto(updated);
    }

    // =========================================================================
    // LISTE & DETAILS
    // =========================================================================

    @Override
    public List<DemandeFranchiseDTO> getDemandesParOperateur(String operateurEmail) {
        return demandeRepository.findByOperateurEmail(operateurEmail)
                .stream()
                .map(this::toDto)
                .toList();
    }

    @Override
    public DemandeFranchiseDTO getDemandeParNumero(String numeroDfd, String operateurEmail) {
        DemandeFranchise demande = demandeRepository.findById(numeroDfd)
                .orElseThrow(() -> new RuntimeException("Demande non trouvée : " + numeroDfd));

        if (!demande.getOperateurEmail().equals(operateurEmail)) {
            throw new RuntimeException("Accès non autorisé à cette demande.");
        }
        return toDto(demande);
    }

    private DemandeFranchise getEntiteParNumero(String numeroDfd, String operateurEmail) {
        DemandeFranchise demande = demandeRepository.findById(numeroDfd)
                .orElseThrow(() -> new RuntimeException("Demande non trouvée : " + numeroDfd));

        if (!demande.getOperateurEmail().equals(operateurEmail)) {
            throw new RuntimeException("Accès non autorisé à cette demande.");
        }
        return demande;
    }

    // =========================================================================
    //  GÉNÉRATION DU PDF PROFESSIONNEL
    // =========================================================================
    @Override
    public byte[] genererPdfDossier(String numeroDfd, String operateurEmail) {
        DemandeFranchise demande = getEntiteParNumero(numeroDfd, operateurEmail);
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        try {
            PdfWriter writer = new PdfWriter(out);
            PdfDocument pdfDoc = new PdfDocument(writer);

            com.itextpdf.layout.Document document = new com.itextpdf.layout.Document(pdfDoc);
            document.setMargins(40, 36, 50, 36);

            DeviceRgb primaryColor = new DeviceRgb(24, 43, 73);
            DeviceRgb secondaryColor = new DeviceRgb(70, 130, 180);
            DeviceRgb lightGray = new DeviceRgb(245, 247, 250);
            DeviceRgb borderColor = new DeviceRgb(220, 224, 230);

            pdfDoc.addEventHandler(PdfDocumentEvent.END_PAGE, new FooterEventHandler());

            Table headerTable = new Table(UnitValue.createPercentArray(new float[]{70, 30})).useAllAvailableWidth();
            headerTable.setMarginBottom(10);

            Cell titleCell = new Cell()
                    .add(new Paragraph("ADMINISTRATION DES DOUANES")
                            .setFontSize(9)
                            .setBold()
                            .setFontColor(secondaryColor))
                    .add(new Paragraph("DOSSIER DE DEMANDE DE FRANCHISE")
                            .setFontSize(15)
                            .setBold()
                            .setFontColor(primaryColor))
                    .setBorder(Border.NO_BORDER);

            Cell numCell = new Cell()
                    .add(new Paragraph("N° DFD")
                            .setFontSize(8)
                            .setFontColor(ColorConstants.GRAY)
                            .setTextAlignment(TextAlignment.RIGHT))
                    .add(new Paragraph(demande.getNumeroDfd())
                            .setFontSize(11)
                            .setBold()
                            .setFontColor(primaryColor)
                            .setTextAlignment(TextAlignment.RIGHT))
                    .setBorder(Border.NO_BORDER)
                    .setVerticalAlignment(VerticalAlignment.MIDDLE);

            headerTable.addCell(titleCell);
            headerTable.addCell(numCell);
            document.add(headerTable);

            Table lineTable = new Table(1).useAllAvailableWidth();
            lineTable.addCell(new Cell().setHeight(2).setBackgroundColor(primaryColor).setBorder(Border.NO_BORDER));
            document.add(lineTable);
            document.add(new Paragraph("\n").setFontSize(3));

            document.add(createSectionTitle("1. INFORMATIONS GÉNÉRALES DU DOSSIER", primaryColor));

            Table infoTable = new Table(UnitValue.createPercentArray(new float[]{50, 50})).useAllAvailableWidth();
            infoTable.setMarginBottom(15);

            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
            String dateFormatted = demande.getDateCreation() != null ? demande.getDateCreation().format(formatter) : "-";

            Cell leftInfo = new Cell()
                    .setBackgroundColor(lightGray)
                    .setBorder(new SolidBorder(borderColor, 1))
                    .setPadding(8)
                    .add(createKeyValueParagraph("État de la demande : ", demande.getEtat() != null ? demande.getEtat().name() : "-"))
                    .add(createKeyValueParagraph("Catégorie : ", demande.getCategorie() != null ? demande.getCategorie() : "-"))
                    .add(createKeyValueParagraph("Bureau Douanier : ", demande.getBureauDouanier() != null ? demande.getBureauDouanier() : "-"))
                    .add(createKeyValueParagraph("Date de création : ", dateFormatted));

            Cell rightInfo = new Cell()
                    .setBackgroundColor(lightGray)
                    .setBorder(new SolidBorder(borderColor, 1))
                    .setPadding(8)
                    .add(createKeyValueParagraph("Opérateur : ", demande.getOperateurEmail() != null ? demande.getOperateurEmail() : "-"))
                    .add(createKeyValueParagraph("Expéditeur : ", demande.getExpediteur() != null ? demande.getExpediteur() : "-"))
                    .add(createKeyValueParagraph("Adresse Expéditeur : ", demande.getAdresseExpediteur() != null ? demande.getAdresseExpediteur() : "-"))
                    .add(createKeyValueParagraph("N° Titre de Change : ", demande.getNumeroTitreDeChange() != null ? demande.getNumeroTitreDeChange() : "-"));

            infoTable.addCell(leftInfo);
            infoTable.addCell(rightInfo);
            document.add(infoTable);

            document.add(createSectionTitle("2. LISTE DES MARCHANDISES", primaryColor));

            if (demande.getMarchandises() != null && !demande.getMarchandises().isEmpty()) {
                Table table = new Table(UnitValue.createPercentArray(new float[]{2.5f, 3.5f, 1.5f, 1.5f, 1.5f})).useAllAvailableWidth();
                table.setMarginBottom(15);

                String[] headers = {"Nomenclature", "Désignation", "Poids Net", "Montant FOB", "Pays Origine"};
                for (String h : headers) {
                    table.addHeaderCell(new Cell()
                            .setBackgroundColor(primaryColor)
                            .setFontColor(ColorConstants.WHITE)
                            .setBold()
                            .setFontSize(8.5f)
                            .setPadding(5)
                            .setTextAlignment(TextAlignment.CENTER)
                            .add(new Paragraph(h)));
                }

                boolean isEven = false;
                for (Marchandise m : demande.getMarchandises()) {
                    DeviceRgb rowBg = isEven ? lightGray : new DeviceRgb(255, 255, 255);

                    table.addCell(createTableCell(m.getNomenclatureDouniere(), rowBg, borderColor, TextAlignment.LEFT));
                    table.addCell(createTableCell(m.getDesignationCommerciale(), rowBg, borderColor, TextAlignment.LEFT));

                    String poids = (m.getPoidsNet() != null ? m.getPoidsNet().toString() : "-") +
                            (m.getUnitePoids() != null ? " " + m.getUnitePoids() : "");
                    table.addCell(createTableCell(poids, rowBg, borderColor, TextAlignment.RIGHT));

                    String fob = (m.getMontantFob() != null ? m.getMontantFob().toString() : "-") +
                            (demande.getDevise() != null ? " " + demande.getDevise() : "");
                    table.addCell(createTableCell(fob, rowBg, borderColor, TextAlignment.RIGHT));

                    table.addCell(createTableCell(m.getPaysOrigine(), rowBg, borderColor, TextAlignment.CENTER));

                    isEven = !isEven;
                }
                document.add(table);
            } else {
                document.add(new Paragraph("Aucune marchandise associée à cette demande.")
                        .setFontSize(8.5f)
                        .setItalic()
                        .setFontColor(ColorConstants.GRAY)
                        .setMarginBottom(15));
            }

            document.add(createSectionTitle("3. DOCUMENTS JOINTS", primaryColor));

            if (demande.getDocuments() != null && !demande.getDocuments().isEmpty()) {
                Table docTable = new Table(UnitValue.createPercentArray(new float[]{4, 3, 3})).useAllAvailableWidth();
                docTable.setMarginBottom(15);

                String[] docHeaders = {"Nom du fichier", "Type de document", "Description"};
                for (String h : docHeaders) {
                    docTable.addHeaderCell(new Cell()
                            .setBackgroundColor(secondaryColor)
                            .setFontColor(ColorConstants.WHITE)
                            .setBold()
                            .setFontSize(8.5f)
                            .setPadding(5)
                            .setTextAlignment(TextAlignment.LEFT)
                            .add(new Paragraph(h)));
                }

                boolean isEven = false;
                for (Document doc : demande.getDocuments()) {
                    DeviceRgb rowBg = isEven ? lightGray : new DeviceRgb(255, 255, 255);

                    docTable.addCell(createTableCell(doc.getNomFichier(), rowBg, borderColor, TextAlignment.LEFT));
                    docTable.addCell(createTableCell(doc.getTypeDocument(), rowBg, borderColor, TextAlignment.LEFT));
                    docTable.addCell(createTableCell(doc.getDescription(), rowBg, borderColor, TextAlignment.LEFT));

                    isEven = !isEven;
                }
                document.add(docTable);
            } else {
                document.add(new Paragraph("Aucun document joint à ce dossier.")
                        .setFontSize(8.5f)
                        .setItalic()
                        .setFontColor(ColorConstants.GRAY));
            }

            document.close();
        } catch (Exception e) {
            throw new RuntimeException("Erreur lors de la génération du PDF : " + e.getMessage(), e);
        }

        return out.toByteArray();
    }

    // =========================================================================
    // GESTION DES DOCUMENTS
    // =========================================================================

    @Override
    public Document ajouterDocumentPhysique(String numeroDfd, String typeDocument, String description, MultipartFile file, String operateurEmail) {
        DemandeFranchise demande = demandeRepository.findById(numeroDfd)
                .orElseThrow(() -> new RuntimeException("Demande introuvable : " + numeroDfd));

        if (!demande.getOperateurEmail().equals(operateurEmail)) {
            throw new RuntimeException("Accès non autorisé.");
        }
        if (demande.getEtat() != EtatDemande.NOUVEAU &&
                demande.getEtat() != EtatDemande.SOUMISE_MCE) {

            throw new RuntimeException(
                    "Impossible d'ajouter un document dans l'état actuel : "
                            + demande.getEtat()
            );
        }

        try {
            String originalFilename = file.getOriginalFilename();
            String extension = "";
            if (originalFilename != null && originalFilename.contains(".")) {
                extension = originalFilename.substring(originalFilename.lastIndexOf(".") + 1);
            }

            Document doc = new Document();
            doc.setNomFichier(originalFilename);
            doc.setTypeDocument(typeDocument);
            doc.setExtension(extension);
            doc.setDescription(description);
            doc.setDateAjout(LocalDateTime.now());
            doc.setContenu(file.getBytes());
            doc.setDemandeFranchise(demande);

            demande.getDocuments().add(doc);
            demandeRepository.save(demande);

            return doc;
        } catch (IOException e) {
            throw new RuntimeException("Erreur lors du traitement du fichier : " + e.getMessage(), e);
        }
    }

    @Override
    public Document getDocument(String numeroDfd, Long documentId, String operateurEmail) {
        DemandeFranchise demande = demandeRepository.findById(numeroDfd)
                .orElseThrow(() -> new RuntimeException("Demande introuvable : " + numeroDfd));

        return demande.getDocuments().stream()
                .filter(doc -> doc.getId().equals(documentId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Document introuvable avec l'ID : " + documentId));
    }

    // =========================================================================
    // MÉTHODES UTILITAIRES PRIVÉES
    // =========================================================================

    private Paragraph createSectionTitle(String title, DeviceRgb color) {
        return new Paragraph(title)
                .setFontSize(10)
                .setBold()
                .setFontColor(color)
                .setMarginTop(8)
                .setMarginBottom(4);
    }

    private Paragraph createKeyValueParagraph(String key, String value) {
        Paragraph p = new Paragraph().setFontSize(8.5f).setMarginBottom(2);
        p.add(new Paragraph(key).setBold());
        p.add(new Paragraph(value != null ? value : "-"));
        return p;
    }

    private Cell createTableCell(String text, DeviceRgb bgColor, DeviceRgb borderColor, TextAlignment alignment) {
        return new Cell()
                .add(new Paragraph(text != null ? text : "-").setFontSize(8f))
                .setBackgroundColor(bgColor)
                .setBorder(new SolidBorder(borderColor, 0.5f))
                .setPadding(4)
                .setTextAlignment(alignment)
                .setVerticalAlignment(VerticalAlignment.MIDDLE);
    }

    private HistoriqueDTO toHistoriqueDto(HistoriqueDemande h) {
        HistoriqueDTO dto = new HistoriqueDTO();
        dto.setNumeroEchange(h.getNumeroEchange());
        dto.setFonction(h.getFonction());
        dto.setAction(h.getObservation());
        dto.setEtatAtteint(h.getEtatAtteint());
        dto.setDateAction(h.getDateAction());
        dto.setObservation(h.getObservation());
        dto.setUtilisateur(h.getFonction());
        return dto;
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

    private static class FooterEventHandler implements IEventHandler {
        @Override
        public void handleEvent(Event event) {
            PdfDocumentEvent docEvent = (PdfDocumentEvent) event;
            PdfDocument pdfDoc = docEvent.getDocument();
            PdfPage page = docEvent.getPage();
            int pageNum = pdfDoc.getPageNumber(page);

            PdfCanvas canvas = new PdfCanvas(page.newContentStreamBefore(), page.getResources(), pdfDoc);
            canvas.beginText();
            try {
                canvas.setFontAndSize(PdfFontFactory.createFont(StandardFonts.HELVETICA), 8);
            } catch (Exception ignored) {}

            canvas.setFillColor(ColorConstants.GRAY);
            canvas.moveText(230, 20);
            canvas.showText("Dossier de Franchise Douanière — Page " + pageNum);
            canvas.endText();
            canvas.release();
        }
    }

    @Transactional
    @Override
    public Document uploadDocument(
            String numeroDfd,
            MultipartFile file,
            String type,
            String description
    ) throws IOException {

        // ============================================================
        // 1. RECHERCHER LA DEMANDE
        // ============================================================

        DemandeFranchise demande = demandeRepository
                .findById(numeroDfd)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Demande introuvable : " + numeroDfd
                        )
                );

        // ============================================================
        // 2. VÉRIFIER LA COLLECTION DES DOCUMENTS
        // ============================================================

        if (demande.getDocuments() == null) {
            demande.setDocuments(new ArrayList<>());
        }

        // ============================================================
        // 3. VÉRIFIER LE FICHIER
        // ============================================================

        if (file == null || file.isEmpty()) {
            throw new RuntimeException(
                    "Le fichier est vide ou invalide."
            );
        }

        // ============================================================
        // 4. RÉCUPÉRER LE NOM ET L'EXTENSION
        // ============================================================

        String originalFilename = file.getOriginalFilename();

        if (originalFilename == null || originalFilename.isBlank()) {
            originalFilename = "document";
        }

        String extension = "";

        if (originalFilename.contains(".")) {
            extension = originalFilename.substring(
                    originalFilename.lastIndexOf(".") + 1
            );
        }

        // ============================================================
        // 5. CRÉER LE DOCUMENT
        // ============================================================

        Document document = new Document();

        document.setNomFichier(originalFilename);
        document.setTypeDocument(type);
        document.setExtension(extension);
        document.setDescription(description);
        document.setDateAjout(LocalDateTime.now());

        // Contenu physique du fichier
        document.setContenu(file.getBytes());

        // ============================================================
        // 6. RELATION DOCUMENT -> DEMANDE
        // ============================================================

        document.setDemandeFranchise(demande);

        // ============================================================
        // 7. AJOUTER LE DOCUMENT À LA DEMANDE
        // ============================================================

        demande.getDocuments().add(document);

        // ============================================================
        // 8. SAUVEGARDER LA DEMANDE
        // CascadeType.ALL va sauvegarder le document
        // ============================================================

        DemandeFranchise demandeSauvegardee =
                demandeRepository.save(demande);

        // ============================================================
        // 9. RÉCUPÉRER LE DOCUMENT SAUVEGARDÉ
        // ============================================================

        String finalOriginalFilename = originalFilename;
        return demandeSauvegardee
                .getDocuments()
                .stream()
                .filter(doc ->
                        doc.getNomFichier() != null &&
                                doc.getNomFichier().equals(finalOriginalFilename)
                )
                .reduce((first, second) -> second)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Le document n'a pas pu être sauvegardé."
                        )
                );
    }

}