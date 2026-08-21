import React, { useState, useEffect } from 'react';
import { demandeService } from '../services/demandeService';

import {
  Plus,
  Send,
  Package,
  Paperclip,
  Eye,
  X,
  Trash2,
  Download,
  Pencil,
  Search,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Upload
} from 'lucide-react';

// ============================================================
// LISTE DES PAYS
// ============================================================

export const PAYS_LIST = [
  "Maroc", "Afghanistan", "Afrique du Sud", "Albanie", "Algérie", "Allemagne",
  "Andorre", "Angola", "Arabie Saoudite", "Argentine", "Arménie", "Australie",
  "Autriche", "Azerbaïdjan", "Bahamas", "Bahreïn", "Bangladesh", "Belgique",
  "Bénin", "Bhoutan", "Biélorussie", "Bolivie", "Bosnie-Herzégovine", "Botswana",
  "Brésil", "Bulgarie", "Burkina Faso", "Burundi", "Cambodge", "Cameroun",
  "Canada", "Cap-Vert", "Chili", "Chine", "Chypre", "Colombie", "Comores",
  "Congo", "Corée du Sud", "Costa Rica", "Côte d'Ivoire", "Croatie", "Cuba",
  "Danemark", "Djibouti", "Égypte", "Émirats Arabes Unis", "Équateur", "Espagne",
  "Estonie", "États-Unis", "Éthiopie", "Finlande", "France", "Gabon", "Gambie",
  "Géorgie", "Ghana", "Grèce", "Guinée", "Haïti", "Honduras", "Hongrie", "Inde",
  "Indonésie", "Irak", "Iran", "Irlande", "Islande", "Israël", "Italie", "Jamaïque",
  "Japon", "Jordanie", "Kazakhstan", "Kenya", "Koweït", "Laos", "Lesotho",
  "Lettonie", "Liban", "Libéria", "Libye", "Lituanie", "Luxembourg", "Madagascar",
  "Malaisie", "Malawi", "Maldives", "Mali", "Malte", "Maurice", "Mauritanie",
  "Mexique", "Moldavie", "Monaco", "Mongolie", "Monténégro", "Mozambique",
  "Namibie", "Népal", "Nicaragua", "Niger", "Nigéria", "Norvège", "Nouvelle-Zélande",
  "Oman", "Ouganda", "Ouzbékistan", "Pakistan", "Palestine", "Panama", "Paraguay",
  "Pays-Bas", "Pérou", "Philippines", "Pologne", "Portugal", "Qatar",
  "République Centrafricaine", "République Démocratique du Congo", "République Tchèque",
  "Roumanie", "Royaume-Uni", "Russie", "Rwanda", "Sénégal", "Serbie", "Seychelles",
  "Sierra Leone", "Singapour", "Slovaquie", "Slovénie", "Somalie", "Soudan",
  "Suède", "Suisse", "Syrie", "Tadjikistan", "Tanzanie", "Tchad", "Thaïlande",
  "Togo", "Tunisie", "Turkménistan", "Turquie", "Ukraine", "Uruguay", "Venezuela",
  "Viêt Nam", "Yémen", "Zambie", "Zimbabwe"
];

// ============================================================
// COMPOSANT PRINCIPAL
// ============================================================

const DemandeOperateur = () => {

  const [demandes, setDemandes] = useState([]);
  const [demandesFiltrees, setDemandesFiltrees] = useState([]);

  const [showForm, setShowForm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);

  const [message, setMessage] = useState(null);

  const [editingNumeroDfd, setEditingNumeroDfd] = useState(null);
  const [selectedDemande, setSelectedDemande] = useState(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [docType, setDocType] = useState('');
  const [docDescription, setDocDescription] = useState('');

  // ============================================================
  // RECHERCHE
  // ============================================================

  const initialSearchState = {
    numeroDfd: '',
    categorie: '',
    etat: '',
    dateDu: '',
    dateAu: '',
    nomenclatureDouaniere: ''
  };

  const [searchParams, setSearchParams] = useState(initialSearchState);

  // ============================================================
  // FORMULAIRE
  // ============================================================

  const initialFormState = {
    categorie: '',
    bureauDouanier: '',
    expediteur: '',
    adresseExpediteur: '',
    devise: 'MAD',
    numeroTitreDeChange: '',
    marchandises: [],
    documents: []
  };

  const [formData, setFormData] = useState(initialFormState);

  // ============================================================
  // MARCHANDISE
  // ============================================================

  const initialMarchandise = {
    nomenclatureDouniere: '',
    designationCommerciale: '',
    poidsNet: '',
    unitePoids: 'KG',
    quantiteNormalisee: '',
    uniteComplementaire: 'U',
    montantFob: '',
    montantFret: '',
    paysProvenance: 'Maroc',
    paysOrigine: 'Maroc',
    observation: ''
  };

  const [marchandise, setMarchandise] = useState(initialMarchandise);

  // ============================================================
  // CHARGEMENT INITIAL
  // ============================================================

  useEffect(() => {
    chargerDemandes();
  }, []);

  // ============================================================
  // CHARGER DEMANDES
  // ============================================================

  const chargerDemandes = async () => {
    try {
      setLoading(true);

      const response = await demandeService.getMesDemandes();

      let data = [];

      if (Array.isArray(response.data)) {
        data = response.data;
      } else if (Array.isArray(response.data?.content)) {
        data = response.data.content;
      }

      setDemandes(data);
      setDemandesFiltrees(data);

    } catch (err) {
      console.error(
        "Erreur lors du chargement des demandes :",
        err
      );

      setDemandes([]);
      setDemandesFiltrees([]);

      setMessage({
        type: 'error',
        text:
          err.response?.data?.message ||
          "Impossible de charger les demandes."
      });

    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // RECHERCHE
  // ============================================================

  const handleSearch = (e) => {

    if (e) {
      e.preventDefault();
    }

    let resultats = [...demandes];

    if (searchParams.numeroDfd.trim()) {

      resultats = resultats.filter(d =>
        d.numeroDfd
          ?.toLowerCase()
          .includes(
            searchParams.numeroDfd.trim().toLowerCase()
          )
      );
    }

    if (searchParams.categorie) {

      resultats = resultats.filter(d =>
        d.categorie?.toLowerCase() ===
        searchParams.categorie.toLowerCase()
      );
    }

    if (searchParams.etat) {

      resultats = resultats.filter(
        d => d.etat === searchParams.etat
      );
    }

    if (searchParams.dateDu) {

      resultats = resultats.filter(d =>
        d.dateCreation &&
        new Date(d.dateCreation) >=
        new Date(searchParams.dateDu)
      );
    }

    if (searchParams.dateAu) {

      resultats = resultats.filter(d =>
        d.dateCreation &&
        new Date(d.dateCreation) <=
        new Date(searchParams.dateAu)
      );
    }

    if (searchParams.nomenclatureDouaniere.trim()) {

      resultats = resultats.filter(d =>
        d.marchandises?.some(m =>
          m.nomenclatureDouniere
            ?.toLowerCase()
            .includes(
              searchParams.nomenclatureDouaniere
                .trim()
                .toLowerCase()
            )
        )
      );
    }

    setDemandesFiltrees(resultats);
  };

  // ============================================================
  // RESET RECHERCHE
  // ============================================================

  const handleResetSearch = () => {

    setSearchParams(initialSearchState);
    setDemandesFiltrees(demandes);
  };

  // ============================================================
  // VOIR DETAILS
  // ============================================================

  const handleVoirDetails = async (numeroDfd) => {

    try {

      setActionLoading(true);

      const response =
        await demandeService.getDemandeDetail(numeroDfd);

      setSelectedDemande(response.data);

    } catch (err) {

      console.error(
        "Erreur lors de la récupération des détails :",
        err
      );

      setMessage({
        type: 'error',
        text:
          err.response?.data?.message ||
          "Impossible de charger les détails."
      });

    } finally {
      setActionLoading(false);
    }
  };

  // ============================================================
  // TELECHARGER DOCUMENT
  // ============================================================

  const handleTelechargerDocument = async (documentItem) => {

    if (!selectedDemande?.numeroDfd) {
      setMessage({
        type: 'error',
        text: "Aucune demande sélectionnée."
      });
      return;
    }

    try {

      setActionLoading(true);

      const response =
        await demandeService.telechargerDocument(
          selectedDemande.numeroDfd,
          documentItem.id
        );

      const blob = new Blob(
        [response.data],
        {
          type:
            response.headers?.['content-type'] ||
            'application/octet-stream'
        }
      );

      const fileName =
        documentItem.nomFichier ||
        documentItem.filename ||
        'document_telecharge';

      const url =
        window.URL.createObjectURL(blob);

      const link =
        document.createElement('a');

      link.href = url;
      link.download = fileName;

      document.body.appendChild(link);

      link.click();

      document.body.removeChild(link);

      window.URL.revokeObjectURL(url);

      setMessage({
        type: 'success',
        text: `Téléchargement réussi : ${fileName}`
      });

    } catch (error) {

      console.error(
        'Erreur lors du téléchargement :',
        error
      );

      setMessage({
        type: 'error',
        text:
          error.response?.data?.message ||
          'Erreur lors du téléchargement du fichier.'
      });

    } finally {

      setActionLoading(false);
    }
  };

  // ============================================================
  // TELECHARGER PDF
  // ============================================================

  const handleTelechargerPdf = async (numeroDfd) => {

    try {

      setPdfLoading(true);

      const response =
        await demandeService.telechargerPdf(numeroDfd);

      const blob =
        new Blob(
          [response.data],
          { type: 'application/pdf' }
        );

      const downloadUrl =
        window.URL.createObjectURL(blob);

      const link =
        document.createElement('a');

      link.href = downloadUrl;

      link.download =
        `Dossier_${numeroDfd}.pdf`;

      document.body.appendChild(link);

      link.click();

      document.body.removeChild(link);

      window.URL.revokeObjectURL(downloadUrl);

      setMessage({
        type: 'success',
        text: `PDF ${numeroDfd} téléchargé avec succès.`
      });

    } catch (err) {

      console.error(
        "Erreur lors du téléchargement du PDF :",
        err
      );

      setMessage({
        type: 'error',
        text:
          err.response?.data?.message ||
          "Erreur lors de la génération du PDF."
      });

    } finally {

      setPdfLoading(false);
    }
  };

  // ============================================================
  // RESET FORMULAIRE
  // ============================================================

  const resetForm = () => {

    setFormData(initialFormState);

    setEditingNumeroDfd(null);

    setSelectedFile(null);

    setDocType('');

    setDocDescription('');

    setMarchandise(initialMarchandise);
  };

  // ============================================================
  // OUVRIR / FERMER FORMULAIRE
  // ============================================================

  const handleToggleForm = () => {

    if (showForm) {
      resetForm();
    }

    setShowForm(!showForm);
  };

  // ============================================================
  // MODIFIER DEMANDE
  // ============================================================

  const handleEditDemande = (item) => {

    setEditingNumeroDfd(item.numeroDfd);

    setFormData({
      categorie: item.categorie || '',
      bureauDouanier: item.bureauDouanier || '',
      expediteur: item.expediteur || '',
      adresseExpediteur:
        item.adresseExpediteur || '',
      devise: item.devise || 'MAD',
      numeroTitreDeChange:
        item.numeroTitreDeChange || '',
      marchandises:
        Array.isArray(item.marchandises)
          ? item.marchandises
          : [],
      documents:
        Array.isArray(item.documents)
          ? item.documents
          : []
    });

    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  // ============================================================
  // SUPPRIMER DEMANDE
  // ============================================================

  const handleSupprimerDemande = async (numeroDfd) => {

    if (
      !window.confirm(
        `Êtes-vous sûr de vouloir supprimer la demande ${numeroDfd} ?`
      )
    ) {
      return;
    }

    try {

      setActionLoading(true);

      await demandeService.supprimerDemande(numeroDfd);

      setMessage({
        type: 'success',
        text:
          `Demande ${numeroDfd} supprimée avec succès.`
      });

      if (
        selectedDemande &&
        selectedDemande.numeroDfd === numeroDfd
      ) {
        setSelectedDemande(null);
      }

      await chargerDemandes();

    } catch (err) {

      console.error(
        "Erreur lors de la suppression :",
        err
      );

      setMessage({
        type: 'error',
        text:
          err.response?.data?.message ||
          'Impossible de supprimer la demande.'
      });

    } finally {

      setActionLoading(false);
    }
  };

  // ============================================================
  // AJOUT MARCHANDISE
  // ============================================================

  const handleAddMarchandise = () => {

    if (
      !marchandise.designationCommerciale.trim()
    ) {

      alert(
        "Veuillez saisir au moins la désignation commerciale."
      );

      return;
    }

    setFormData(prev => ({
      ...prev,

      marchandises: [
        ...prev.marchandises,
        {
          ...marchandise
        }
      ]
    }));

    setMarchandise(initialMarchandise);
  };

  // ============================================================
  // SUPPRIMER MARCHANDISE
  // ============================================================

  const handleRemoveMarchandise = (index) => {

    setFormData(prev => ({
      ...prev,

      marchandises:
        prev.marchandises.filter(
          (_, i) => i !== index
        )
    }));
  };

  // ============================================================
  // AJOUT DOCUMENT
  // ============================================================

  const handleAddDocumentPhysique = async () => {

    if (!selectedFile || !docType) {

      alert(
        "Veuillez sélectionner un fichier et définir son type."
      );

      return;
    }

    // ----------------------------------------------------------
    // DEMANDE EXISTANTE
    // ----------------------------------------------------------

    if (editingNumeroDfd) {

      try {

        setActionLoading(true);

        const res =
          await demandeService.uploadDocument(
            editingNumeroDfd,
            selectedFile,
            docType,
            docDescription
          );

        setFormData(prev => ({
          ...prev,

          documents: [
            ...prev.documents,
            res.data
          ]
        }));

        setSelectedFile(null);
        setDocType('');
        setDocDescription('');

      } catch (err) {

        console.error(
          "Erreur lors du téléversement :",
          err
        );

        alert(
          err.response?.data?.message ||
          "Erreur lors de l'envoi du fichier."
        );

      } finally {

        setActionLoading(false);
      }

      return;
    }

    // ----------------------------------------------------------
    // NOUVELLE DEMANDE
    // ----------------------------------------------------------

    const reader = new FileReader();

    reader.onload = () => {

      try {

        const base64Content =
          reader.result.split(',')[1];

        const extension =
          selectedFile.name.includes('.')
            ? selectedFile.name
                .split('.')
                .pop()
                .toLowerCase()
            : '';

        const newDoc = {

          nomFichier:
            selectedFile.name,

          typeDocument:
            docType,

          extension,

          description:
            docDescription,

          contenu:
            base64Content
        };

        setFormData(prev => ({
          ...prev,

          documents: [
            ...prev.documents,
            newDoc
          ]
        }));

        setSelectedFile(null);
        setDocType('');
        setDocDescription('');

      } catch (error) {

        console.error(
          "Erreur lecture fichier :",
          error
        );

        alert(
          "Impossible de lire le fichier."
        );
      }
    };

    reader.onerror = () => {

      alert(
        "Erreur lors de la lecture du fichier."
      );
    };

    reader.readAsDataURL(selectedFile);
  };

  // ============================================================
  // SUPPRIMER DOCUMENT
  // ============================================================

  const handleRemoveDocument = (index) => {

    setFormData(prev => ({
      ...prev,

      documents:
        prev.documents.filter(
          (_, i) => i !== index
        )
    }));
  };

  // ============================================================
  // ENREGISTRER BROUILLON
  // ============================================================

  const handleSubmitBrouillon = async (e) => {

    e.preventDefault();

    try {

      setLoading(true);
      setMessage(null);

      if (editingNumeroDfd) {

        await demandeService.modifierDemande(
          editingNumeroDfd,
          formData
        );

        setMessage({
          type: 'success',
          text:
            'Demande mise à jour et remise en brouillon avec succès !'
        });

      } else {

        await demandeService.creerDemande(
          formData
        );

        setMessage({
          type: 'success',
          text:
            'Brouillon créé avec succès !'
        });
      }

      setShowForm(false);

      resetForm();

      await chargerDemandes();

    } catch (err) {

      console.error(
        "Erreur enregistrement :",
        err
      );

      setMessage({
        type: 'error',
        text:
          err.response?.data?.message ||
          "Erreur lors de l'enregistrement de la demande."
      });

    } finally {

      setLoading(false);
    }
  };

  // ============================================================
  // SOUMETTRE
  // ============================================================

  const handleSoumettre = async (numeroDfd) => {

    if (
      !window.confirm(
        `Voulez-vous vraiment soumettre la demande ${numeroDfd} ?`
      )
    ) {
      return;
    }

    try {

      setActionLoading(true);

      await demandeService.soumettreDemande(
        numeroDfd
      );

      await chargerDemandes();

      if (
        selectedDemande &&
        selectedDemande.numeroDfd === numeroDfd
      ) {
        await handleVoirDetails(numeroDfd);
      }

      setMessage({
        type: 'success',
        text:
          `La demande ${numeroDfd} a été soumise avec succès.`
      });

    } catch (err) {

      console.error(
        "Erreur lors de la soumission :",
        err
      );

      setMessage({
        type: 'error',
        text:
          err.response?.data?.message ||
          "Erreur lors de la soumission de la demande."
      });

    } finally {

      setActionLoading(false);
    }
  };

  // ============================================================
  // BADGE ETAT
  // ============================================================

  const getBadgeStyle = (etat) => {

    switch (etat) {

      case 'NOUVEAU':
        return styles.badgeNouveau;

      case 'REJETEE':
      case 'REFUSEE':
        return styles.badgeRejetee;

      case 'COMPLEMENT_DEMANDE':
        return styles.badgeComplement;

      case 'VALIDEE':
      case 'VALIDE':
      case 'APPROUVEE':
        return styles.badgeValide;

      case 'SOUMISE_MCE':
      case 'ENVOIE_ADIL':
      case 'AFFECTEE_AGENT':
      case 'EN_COURS':
        return styles.badgeSoumis;

      default:
        return styles.badgeSoumis;
    }
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (

    <div style={styles.container}>

      {/* ======================================================
          HEADER
      ====================================================== */}

      <div style={styles.header}>

        <div>

          <h2 style={styles.mainTitle}>
            Gestion des Demandes de Franchise
          </h2>

          <span style={styles.breadcrumb}>
            Espace Opérateur&nbsp; › &nbsp;Liste et Suivi
          </span>

        </div>

        <button
          type="button"
          style={styles.btnPrimaryHeader}
          onClick={handleToggleForm}
        >
          <Plus size={18} />

          {showForm
            ? 'Fermer le formulaire'
            : 'Nouvelle demande'}
        </button>

      </div>

      {/* ======================================================
          MESSAGE
      ====================================================== */}

      {message && (

        <div
          style={
            message.type === 'success'
              ? styles.alertSuccess
              : styles.alertError
          }
        >

          {message.type === 'success'
            ? <CheckCircle2 size={19} />
            : <AlertCircle size={19} />
          }

          <span>
            {message.text}
          </span>

          <button
            type="button"
            onClick={() => setMessage(null)}
            style={styles.alertClose}
          >
            <X size={15} />
          </button>

        </div>
      )}

      {/* ======================================================
          RECHERCHE
      ====================================================== */}

      <div style={styles.searchCard}>

        <h3 style={styles.searchCardTitle}>

          <Search size={18} color="#1E3A8A" />

          Filtres de recherche

        </h3>

        <form onSubmit={handleSearch}>

          <div style={styles.searchGrid}>

            <div style={styles.inputGroup}>

              <label style={styles.label}>
                N° DFD
              </label>

              <input
                type="text"
                placeholder="Ex : DFD-12345"
                value={searchParams.numeroDfd}
                onChange={(e) =>
                  setSearchParams({
                    ...searchParams,
                    numeroDfd: e.target.value
                  })
                }
                style={styles.input}
              />

            </div>

            <div style={styles.inputGroup}>

              <label style={styles.label}>
                Catégorie
              </label>

              <select
                value={searchParams.categorie}
                onChange={(e) =>
                  setSearchParams({
                    ...searchParams,
                    categorie: e.target.value
                  })
                }
                style={styles.select}
              >

                <option value="">
                  Toutes les catégories
                </option>

                <option value="CONTIGENT">
                  CONTIGENT
                </option>

                <option value="Maroc-Sénégal">
                  Maroc-Sénégal
                </option>

                <option value="Maroc-Algérie">
                  Maroc-Algérie
                </option>

                <option value="MAROC-LIGUE ARABE">
                  MAROC-LIGUE ARABE
                </option>

                <option value="MAROC-IRAQUE">
                  MAROC-IRAQUE
                </option>

                <option value="Industrielle">
                  Industrielle
                </option>

              </select>

            </div>

            <div style={styles.inputGroup}>

              <label style={styles.label}>
                État
              </label>

              <select
                value={searchParams.etat}
                onChange={(e) =>
                  setSearchParams({
                    ...searchParams,
                    etat: e.target.value
                  })
                }
                style={styles.select}
              >

                <option value="">
                  Tous les états
                </option>

                <option value="NOUVEAU">
                  Nouveau - Brouillon
                </option>

                <option value="REJETEE">
                  Rejetée
                </option>

                <option value="COMPLEMENT_DEMANDE">
                  Complément demandé
                </option>

                <option value="SOUMISE_MCE">
                  Soumise pour visa MCE
                </option>

                <option value="VALIDEE">
                  Validée
                </option>

              </select>

            </div>

            <div style={styles.inputGroup}>

              <label style={styles.label}>
                Du
              </label>

              <input
                type="datetime-local"
                value={searchParams.dateDu}
                onChange={(e) =>
                  setSearchParams({
                    ...searchParams,
                    dateDu: e.target.value
                  })
                }
                style={styles.input}
              />

            </div>

            <div style={styles.inputGroup}>

              <label style={styles.label}>
                Au
              </label>

              <input
                type="datetime-local"
                value={searchParams.dateAu}
                onChange={(e) =>
                  setSearchParams({
                    ...searchParams,
                    dateAu: e.target.value
                  })
                }
                style={styles.input}
              />

            </div>

            <div style={styles.inputGroup}>

              <label style={styles.label}>
                Nomenclature douanière
              </label>

              <input
                type="text"
                placeholder="Code SH..."
                value={
                  searchParams.nomenclatureDouaniere
                }
                onChange={(e) =>
                  setSearchParams({
                    ...searchParams,
                    nomenclatureDouaniere:
                      e.target.value
                  })
                }
                style={styles.input}
              />

            </div>

          </div>

          <div style={styles.searchActions}>

            <button
              type="button"
              onClick={handleResetSearch}
              style={styles.btnReset}
            >
              <RotateCcw size={16} />
              Réinitialiser
            </button>

            <button
              type="submit"
              style={styles.btnSearch}
            >
              <Search size={16} />
              Rechercher
            </button>

          </div>

        </form>

      </div>

      {/* ======================================================
          FORMULAIRE
      ====================================================== */}

      {showForm && (

        <form
          style={styles.formCard}
          onSubmit={handleSubmitBrouillon}
        >

          <h3 style={styles.formTitle}>

            {editingNumeroDfd
              ? `Modification / Correction de la demande (${editingNumeroDfd})`
              : "Saisie d'une nouvelle demande"}

          </h3>

          <div style={styles.grid}>

            <div style={styles.inputGroup}>

              <label style={styles.label}>
                Catégorie *
              </label>

              <input
                type="text"
                placeholder="Ex : Industrielle"
                value={formData.categorie}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    categorie: e.target.value
                  })
                }
                required
                style={styles.input}
              />

            </div>

            <div style={styles.inputGroup}>

              <label style={styles.label}>
                Bureau Douanier *
              </label>

              <input
                type="text"
                placeholder="Ex : Tanger Med"
                value={formData.bureauDouanier}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    bureauDouanier: e.target.value
                  })
                }
                required
                style={styles.input}
              />

            </div>

            <div style={styles.inputGroup}>

              <label style={styles.label}>
                Expéditeur
              </label>

              <input
                type="text"
                placeholder="Nom ou raison sociale"
                value={formData.expediteur}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    expediteur: e.target.value
                  })
                }
                style={styles.input}
              />

            </div>

            <div style={styles.inputGroup}>

              <label style={styles.label}>
                Adresse Expéditeur
              </label>

              <input
                type="text"
                placeholder="Adresse complète"
                value={formData.adresseExpediteur}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    adresseExpediteur:
                      e.target.value
                  })
                }
                style={styles.input}
              />

            </div>

            <div style={styles.inputGroup}>

              <label style={styles.label}>
                Devise
              </label>

              <input
                type="text"
                value={formData.devise}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    devise: e.target.value
                  })
                }
                style={styles.input}
              />

            </div>

            <div style={styles.inputGroup}>

              <label style={styles.label}>
                N° Titre de Change
              </label>

              <input
                type="text"
                placeholder="Référence bancaire"
                value={formData.numeroTitreDeChange}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    numeroTitreDeChange:
                      e.target.value
                  })
                }
                style={styles.input}
              />

            </div>

          </div>

          {/* ==================================================
              MARCHANDISES
          ================================================== */}

          <div style={styles.sectionBlock}>

            <h4 style={styles.sectionTitle}>

              <Package size={18} />

              Liste des marchandises

            </h4>

            <div style={styles.grid}>

              <div style={styles.inputGroup}>

                <label style={styles.label}>
                  Nomenclature Douanière
                </label>

                <input
                  type="text"
                  placeholder="Code SH"
                  value={
                    marchandise.nomenclatureDouniere
                  }
                  onChange={(e) =>
                    setMarchandise({
                      ...marchandise,
                      nomenclatureDouniere:
                        e.target.value
                    })
                  }
                  style={styles.input}
                />

              </div>

              <div style={styles.inputGroup}>

                <label style={styles.label}>
                  Désignation Commerciale *
                </label>

                <input
                  type="text"
                  placeholder="Nom ou description"
                  value={
                    marchandise.designationCommerciale
                  }
                  onChange={(e) =>
                    setMarchandise({
                      ...marchandise,
                      designationCommerciale:
                        e.target.value
                    })
                  }
                  style={styles.input}
                />

              </div>

              <div style={styles.inputGroup}>

                <label style={styles.label}>
                  Poids Net (KG)
                </label>

                <input
                  type="number"
                  value={marchandise.poidsNet}
                  onChange={(e) =>
                    setMarchandise({
                      ...marchandise,
                      poidsNet: e.target.value
                    })
                  }
                  style={styles.input}
                />

              </div>

              <div style={styles.inputGroup}>

                <label style={styles.label}>
                  Montant FOB
                </label>

                <input
                  type="number"
                  value={marchandise.montantFob}
                  onChange={(e) =>
                    setMarchandise({
                      ...marchandise,
                      montantFob: e.target.value
                    })
                  }
                  style={styles.input}
                />

              </div>

              <div style={styles.inputGroup}>

                <label style={styles.label}>
                  Montant Fret
                </label>

                <input
                  type="number"
                  value={marchandise.montantFret}
                  onChange={(e) =>
                    setMarchandise({
                      ...marchandise,
                      montantFret: e.target.value
                    })
                  }
                  style={styles.input}
                />

              </div>

              <div style={styles.inputGroup}>

                <label style={styles.label}>
                  Pays de Provenance
                </label>

                <select
                  value={
                    marchandise.paysProvenance
                  }
                  onChange={(e) =>
                    setMarchandise({
                      ...marchandise,
                      paysProvenance:
                        e.target.value
                    })
                  }
                  style={styles.select}
                >

                  {PAYS_LIST.map(pays => (
                    <option
                      key={pays}
                      value={pays}
                    >
                      {pays}
                    </option>
                  ))}

                </select>

              </div>

              <div style={styles.inputGroup}>

                <label style={styles.label}>
                  Pays d'Origine
                </label>

                <select
                  value={
                    marchandise.paysOrigine
                  }
                  onChange={(e) =>
                    setMarchandise({
                      ...marchandise,
                      paysOrigine:
                        e.target.value
                    })
                  }
                  style={styles.select}
                >

                  {PAYS_LIST.map(pays => (
                    <option
                      key={pays}
                      value={pays}
                    >
                      {pays}
                    </option>
                  ))}

                </select>

              </div>

            </div>

            <button
              type="button"
              onClick={handleAddMarchandise}
              style={styles.btnAddItem}
            >
              <Plus size={16} />
              Ajouter cette marchandise
            </button>

            {formData.marchandises.length > 0 && (

              <table style={styles.subTable}>

                <thead>

                  <tr>

                    <th style={styles.th}>
                      Nomenclature
                    </th>

                    <th style={styles.th}>
                      Désignation
                    </th>

                    <th style={styles.th}>
                      Poids Net
                    </th>

                    <th style={styles.th}>
                      FOB
                    </th>

                    <th style={styles.th}>
                      Actions
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {formData.marchandises.map(
                    (m, index) => (

                      <tr key={index}>

                        <td style={styles.td}>
                          {m.nomenclatureDouniere}
                        </td>

                        <td style={styles.td}>
                          {m.designationCommerciale}
                        </td>

                        <td style={styles.td}>
                          {m.poidsNet}
                          {' '}
                          {m.unitePoids}
                        </td>

                        <td style={styles.td}>
                          {m.montantFob}
                        </td>

                        <td style={styles.td}>

                          <button
                            type="button"
                            onClick={() =>
                              handleRemoveMarchandise(index)
                            }
                            style={styles.btnDeleteRow}
                          >
                            <Trash2 size={14} />
                          </button>

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>
            )}

          </div>

          {/* ==================================================
              DOCUMENTS
          ================================================== */}

          <div style={styles.sectionBlock}>

            <h4 style={styles.sectionTitle}>

              <Paperclip size={18} />

              Documents joints

            </h4>

            <div style={styles.grid}>

              <div style={styles.inputGroup}>

                <label style={styles.label}>
                  Fichier
                </label>

                <input
                  type="file"
                  onChange={(e) =>
                    setSelectedFile(
                      e.target.files?.[0] || null
                    )
                  }
                  style={styles.input}
                />

              </div>

              <div style={styles.inputGroup}>

                <label style={styles.label}>
                  Type de document
                </label>

                <input
                  type="text"
                  placeholder="Ex : Facture"
                  value={docType}
                  onChange={(e) =>
                    setDocType(e.target.value)
                  }
                  style={styles.input}
                />

              </div>

              <div style={styles.inputGroup}>

                <label style={styles.label}>
                  Description
                </label>

                <input
                  type="text"
                  placeholder="Description optionnelle"
                  value={docDescription}
                  onChange={(e) =>
                    setDocDescription(
                      e.target.value
                    )
                  }
                  style={styles.input}
                />

              </div>

            </div>

            <button
              type="button"
              onClick={handleAddDocumentPhysique}
              disabled={actionLoading}
              style={styles.btnAddItem}
            >

              <Upload size={16} />

              {actionLoading
                ? 'Téléversement...'
                : 'Joindre le fichier'}

            </button>

            {formData.documents.length > 0 && (

              <table style={styles.subTable}>

                <thead>

                  <tr>

                    <th style={styles.th}>
                      Nom du fichier
                    </th>

                    <th style={styles.th}>
                      Type
                    </th>

                    <th style={styles.th}>
                      Actions
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {formData.documents.map(
                    (doc, index) => (

                      <tr key={index}>

                        <td style={styles.td}>
                          {doc.nomFichier}
                        </td>

                        <td style={styles.td}>
                          {doc.typeDocument}
                        </td>

                        <td style={styles.td}>

                          <button
                            type="button"
                            onClick={() =>
                              handleRemoveDocument(index)
                            }
                            style={styles.btnDeleteRow}
                          >
                            <Trash2 size={14} />
                          </button>

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>
            )}

          </div>

          {/* ==================================================
              ACTIONS FORMULAIRE
          ================================================== */}

          <div style={styles.formActions}>

            <button
              type="button"
              onClick={handleToggleForm}
              style={styles.btnCancel}
            >
              Annuler
            </button>

            <button
              type="submit"
              disabled={loading}
              style={styles.btnSubmit}
            >

              {loading
                ? 'Enregistrement...'
                : 'Enregistrer et remettre en brouillon'}

            </button>

          </div>

        </form>
      )}

      {/* ======================================================
          TABLEAU
      ====================================================== */}

      <div style={styles.tableCard}>

        <h3 style={styles.tableCardTitle}>

          <Package size={18} />

          Liste des demandes
          {' '}
          ({demandesFiltrees.length})

        </h3>

        <div style={styles.tableResponsive}>

          <table style={styles.table}>

            <thead>

              <tr>

                <th style={styles.th}>
                  N° DFD
                </th>

                <th style={styles.th}>
                  Catégorie
                </th>

                <th style={styles.th}>
                  Bureau
                </th>

                <th style={styles.th}>
                  État
                </th>

                <th style={styles.th}>
                  Date
                </th>

                <th style={styles.th}>
                  Actions
                </th>

              </tr>

            </thead>

            <tbody>

              {loading ? (

                <tr>

                  <td
                    colSpan="6"
                    style={styles.noData}
                  >
                    Chargement des demandes...
                  </td>

                </tr>

              ) : demandesFiltrees.length > 0 ? (

                demandesFiltrees.map(d => (

                  <tr key={d.numeroDfd}>

                    <td style={styles.td}>
                      <strong>
                        {d.numeroDfd}
                      </strong>
                    </td>

                    <td style={styles.td}>
                      {d.categorie}
                    </td>

                    <td style={styles.td}>
                      {d.bureauDouanier}
                    </td>

                    <td style={styles.td}>

                      <span
                        style={getBadgeStyle(d.etat)}
                      >
                        {d.etat}
                      </span>

                    </td>

                    <td style={styles.td}>

                      {d.dateCreation
                        ? new Date(
                            d.dateCreation
                          ).toLocaleDateString(
                            'fr-FR'
                          )
                        : '-'}

                    </td>

                    <td style={styles.td}>

                      <div
                        style={styles.actionButtons}
                      >

                        {/* VOIR */}

                        <button
                          type="button"
                          onClick={() =>
                            handleVoirDetails(
                              d.numeroDfd
                            )
                          }
                          title="Voir les détails"
                          style={styles.btnActionInfo}
                          disabled={actionLoading}
                        >
                          <Eye size={16} />
                        </button>

                        {/* PDF */}

                        <button
                          type="button"
                          onClick={() =>
                            handleTelechargerPdf(
                              d.numeroDfd
                            )
                          }
                          disabled={pdfLoading}
                          title="Télécharger le PDF"
                          style={styles.btnActionPdf}
                        >
                          <Download size={16} />
                        </button>

                        {/* MODIFIER */}

                        {(
                          d.etat === 'NOUVEAU' ||
                          d.etat === 'REJETEE' ||
                          d.etat === 'COMPLEMENT_DEMANDE'
                        ) && (

                          <button
                            type="button"
                            onClick={() =>
                              handleEditDemande(d)
                            }
                            title="Modifier / Corriger"
                            style={styles.btnActionEdit}
                          >
                            <Pencil size={16} />
                          </button>

                        )}

                        {/* SOUMETTRE */}

                        {d.etat === 'NOUVEAU' && (

                          <button
                            type="button"
                            onClick={() =>
                              handleSoumettre(
                                d.numeroDfd
                              )
                            }
                            title="Soumettre"
                            style={styles.btnActionSubmit}
                            disabled={actionLoading}
                          >
                            <Send size={16} />
                          </button>

                        )}

                        {/* SUPPRIMER */}

                        {d.etat === 'NOUVEAU' && (

                          <button
                            type="button"
                            onClick={() =>
                              handleSupprimerDemande(
                                d.numeroDfd
                              )
                            }
                            title="Supprimer"
                            style={styles.btnActionDelete}
                            disabled={actionLoading}
                          >
                            <Trash2 size={16} />
                          </button>

                        )}

                      </div>

                    </td>

                  </tr>

                ))

              ) : (

                <tr>

                  <td
                    colSpan="6"
                    style={styles.noData}
                  >
                    Aucune demande trouvée.
                  </td>

                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* ======================================================
          MODAL DETAILS
      ====================================================== */}

      {selectedDemande && (

        <div style={styles.modalOverlay}>

          <div style={styles.modalContent}>

            <div style={styles.modalHeader}>

              <h3>
                Détails de la demande :
                {' '}
                {selectedDemande.numeroDfd}
              </h3>

              <button
                type="button"
                onClick={() =>
                  setSelectedDemande(null)
                }
                style={styles.btnCloseModal}
              >
                <X size={20} />
              </button>

            </div>

            <div style={styles.modalBody}>

              <p>
                <strong>
                  Catégorie :
                </strong>
                {' '}
                {selectedDemande.categorie}
              </p>

              <p>
                <strong>
                  Bureau Douanier :
                </strong>
                {' '}
                {selectedDemande.bureauDouanier}
              </p>

              <p>

                <strong>
                  État :
                </strong>
                {' '}

                <span
                  style={getBadgeStyle(
                    selectedDemande.etat
                  )}
                >
                  {selectedDemande.etat}
                </span>

              </p>

              <p>

                <strong>
                  Expéditeur :
                </strong>
                {' '}
                {selectedDemande.expediteur || '-'}

              </p>

              <h4 style={{ marginTop: '15px' }}>
                Documents associés :
              </h4>

              {selectedDemande.documents &&
              selectedDemande.documents.length > 0 ? (

                <ul style={styles.docList}>

                  {selectedDemande.documents.map(
                    (doc, idx) => (

                      <li
                        key={doc.id || idx}
                        style={styles.docItem}
                      >

                        <div style={styles.docInfo}>

                          <Paperclip size={15} />

                          <span>
                            {doc.nomFichier}
                            {' '}
                            (
                            {doc.typeDocument}
                            )
                          </span>

                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            handleTelechargerDocument(
                              doc
                            )
                          }
                          style={
                            styles.btnDownloadDoc
                          }
                          disabled={actionLoading}
                        >

                          <Download size={14} />

                          {actionLoading
                            ? '...'
                            : 'Télécharger'}

                        </button>

                      </li>

                    )
                  )}

                </ul>

              ) : (

                <p
                  style={{
                    fontSize: '13px',
                    color: '#666'
                  }}
                >
                  Aucun document disponible.
                </p>

              )}

            </div>

          </div>

        </div>

      )}

    </div>
  );
};

// ============================================================
// STYLES
// ============================================================

const styles = {

  container: {
    padding: '20px',
    fontFamily: 'Segoe UI, sans-serif',
    backgroundColor: '#F8FAFC',
    minHeight: '100vh'
  },

  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px'
  },

  mainTitle: {
    fontSize: '22px',
    fontWeight: 'bold',
    color: '#1E3A8A',
    margin: 0
  },

  breadcrumb: {
    fontSize: '12px',
    color: '#64748B'
  },

  btnPrimaryHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: '#1E3A8A',
    color: '#FFF',
    border: 'none',
    padding: '10px 16px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600'
  },

  alertSuccess: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    backgroundColor: '#DEF7EC',
    color: '#03543F',
    padding: '12px',
    borderRadius: '6px',
    marginBottom: '20px',
    border: '1px solid #BCE8D8'
  },

  alertError: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    backgroundColor: '#FDE8E8',
    color: '#9B1C1C',
    padding: '12px',
    borderRadius: '6px',
    marginBottom: '20px',
    border: '1px solid #F8B4B4'
  },

  alertClose: {
    marginLeft: 'auto',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: 'inherit'
  },

  searchCard: {
    backgroundColor: '#FFF',
    padding: '20px',
    borderRadius: '8px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    marginBottom: '20px'
  },

  searchCardTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '16px',
    fontWeight: '600',
    color: '#1E3A8A',
    marginBottom: '15px'
  },

  searchGrid: {
    display: 'grid',
    gridTemplateColumns:
      'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '15px',
    marginBottom: '15px'
  },

  searchActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '10px'
  },

  btnReset: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    backgroundColor: '#E2E8F0',
    color: '#334155',
    border: 'none',
    padding: '8px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '13px'
  },

  btnSearch: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    backgroundColor: '#1E3A8A',
    color: '#FFF',
    border: 'none',
    padding: '8px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: '600'
  },

  formCard: {
    backgroundColor: '#FFF',
    padding: '25px',
    borderRadius: '8px',
    boxShadow:
      '0 4px 6px -1px rgba(0,0,0,0.1)',
    marginBottom: '20px'
  },

  formTitle: {
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#1E3A8A',
    marginBottom: '20px'
  },

  grid: {
    display: 'grid',
    gridTemplateColumns:
      'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '15px',
    marginBottom: '15px'
  },

  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px'
  },

  label: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#334155'
  },

  input: {
    padding: '8px 12px',
    borderRadius: '4px',
    border: '1px solid #CBD5E1',
    fontSize: '14px'
  },

  select: {
    padding: '8px 12px',
    borderRadius: '4px',
    border: '1px solid #CBD5E1',
    fontSize: '14px',
    backgroundColor: '#FFF'
  },

  sectionBlock: {
    marginTop: '20px',
    padding: '15px',
    border: '1px solid #E2E8F0',
    borderRadius: '6px',
    backgroundColor: '#FAFAFA'
  },

  sectionTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '15px',
    fontWeight: '600',
    color: '#334155',
    marginBottom: '15px'
  },

  btnAddItem: {
    backgroundColor: '#0284C7',
    color: '#FFF',
    border: 'none',
    padding: '8px 12px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '13px',
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    marginTop: '10px'
  },

  subTable: {
    width: '100%',
    marginTop: '15px',
    borderCollapse: 'collapse',
    backgroundColor: '#FFF'
  },

  th: {
    backgroundColor: '#F1F5F9',
    padding: '8px',
    fontSize: '12px',
    textAlign: 'left',
    color: '#475569',
    borderBottom: '1px solid #CBD5E1'
  },

  td: {
    padding: '8px',
    fontSize: '13px',
    borderBottom: '1px solid #E2E8F0'
  },

  btnDeleteRow: {
    backgroundColor: '#EF4444',
    color: '#FFF',
    border: 'none',
    padding: '4px 8px',
    borderRadius: '4px',
    cursor: 'pointer'
  },

  formActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '10px',
    marginTop: '20px'
  },

  btnCancel: {
    backgroundColor: '#94A3B8',
    color: '#FFF',
    border: 'none',
    padding: '10px 16px',
    borderRadius: '6px',
    cursor: 'pointer'
  },

  btnSubmit: {
    backgroundColor: '#10B981',
    color: '#FFF',
    border: 'none',
    padding: '10px 16px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600'
  },

  tableCard: {
    backgroundColor: '#FFF',
    padding: '20px',
    borderRadius: '8px',
    boxShadow:
      '0 1px 3px rgba(0,0,0,0.1)'
  },

  tableCardTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '16px',
    fontWeight: '600',
    color: '#1E3A8A',
    marginBottom: '15px'
  },

  tableResponsive: {
    overflowX: 'auto'
  },

  table: {
    width: '100%',
    borderCollapse: 'collapse'
  },

  badgeNouveau: {
    backgroundColor: '#FEF3C7',
    color: '#D97706',
    padding: '4px 8px',
    borderRadius: '12px',
    fontSize: '11px',
    fontWeight: '600'
  },

  badgeRejetee: {
    backgroundColor: '#FDE8E8',
    color: '#9B1C1C',
    padding: '4px 8px',
    borderRadius: '12px',
    fontSize: '11px',
    fontWeight: '600'
  },

  badgeComplement: {
    backgroundColor: '#FFEDD5',
    color: '#C2410C',
    padding: '4px 8px',
    borderRadius: '12px',
    fontSize: '11px',
    fontWeight: '600'
  },

  badgeSoumis: {
    backgroundColor: '#E0E7FF',
    color: '#4F46E5',
    padding: '4px 8px',
    borderRadius: '12px',
    fontSize: '11px',
    fontWeight: '600'
  },

  badgeValide: {
    backgroundColor: '#DEF7EC',
    color: '#03543F',
    padding: '4px 8px',
    borderRadius: '12px',
    fontSize: '11px',
    fontWeight: '600'
  },

  actionButtons: {
    display: 'flex',
    gap: '5px'
  },

  btnActionInfo: {
    backgroundColor: '#3B82F6',
    color: '#FFF',
    border: 'none',
    padding: '6px',
    borderRadius: '4px',
    cursor: 'pointer'
  },

  btnActionPdf: {
    backgroundColor: '#64748B',
    color: '#FFF',
    border: 'none',
    padding: '6px',
    borderRadius: '4px',
    cursor: 'pointer'
  },

  btnActionEdit: {
    backgroundColor: '#F59E0B',
    color: '#FFF',
    border: 'none',
    padding: '6px',
    borderRadius: '4px',
    cursor: 'pointer'
  },

  btnActionSubmit: {
    backgroundColor: '#10B981',
    color: '#FFF',
    border: 'none',
    padding: '6px',
    borderRadius: '4px',
    cursor: 'pointer'
  },

  btnActionDelete: {
    backgroundColor: '#EF4444',
    color: '#FFF',
    border: 'none',
    padding: '6px',
    borderRadius: '4px',
    cursor: 'pointer'
  },

  noData: {
    textAlign: 'center',
    padding: '20px',
    color: '#64748B',
    fontStyle: 'italic'
  },

  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000
  },

  modalContent: {
    backgroundColor: '#FFF',
    width: '600px',
    maxWidth: '90%',
    maxHeight: '85vh',
    overflowY: 'auto',
    borderRadius: '8px',
    padding: '20px',
    boxShadow:
      '0 10px 15px -3px rgba(0,0,0,0.1)'
  },

  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid #E2E8F0',
    paddingBottom: '10px',
    marginBottom: '15px'
  },

  btnCloseModal: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#64748B'
  },

  modalBody: {
    fontSize: '14px',
    color: '#334155',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },

  docList: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },

  docItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '10px',
    padding: '8px',
    backgroundColor: '#F8FAFC',
    borderRadius: '4px',
    border: '1px solid #E2E8F0'
  },

  docInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    minWidth: 0
  },

  btnDownloadDoc: {
    backgroundColor: '#0284C7',
    color: '#FFF',
    border: 'none',
    padding: '5px 10px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    flexShrink: 0
  }
};

export default DemandeOperateur;