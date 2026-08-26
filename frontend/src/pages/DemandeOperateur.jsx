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
  "Maroc",
  "Afghanistan",
  "Afrique du Sud",
  "Albanie",
  "Algérie",
  "Allemagne",
  "Andorre",
  "Angola",
  "Arabie Saoudite",
  "Argentine",
  "Arménie",
  "Australie",
  "Autriche",
  "Azerbaïdjan",
  "Bahamas",
  "Bahreïn",
  "Bangladesh",
  "Belgique",
  "Bénin",
  "Bhoutan",
  "Biélorussie",
  "Bolivie",
  "Bosnie-Herzégovine",
  "Botswana",
  "Brésil",
  "Bulgarie",
  "Burkina Faso",
  "Burundi",
  "Cambodge",
  "Cameroun",
  "Canada",
  "Cap-Vert",
  "Chili",
  "Chine",
  "Chypre",
  "Colombie",
  "Comores",
  "Congo",
  "Corée du Sud",
  "Costa Rica",
  "Côte d'Ivoire",
  "Croatie",
  "Cuba",
  "Danemark",
  "Djibouti",
  "Égypte",
  "Émirats Arabes Unis",
  "Équateur",
  "Espagne",
  "Estonie",
  "États-Unis",
  "Éthiopie",
  "Finlande",
  "France",
  "Gabon",
  "Gambie",
  "Géorgie",
  "Ghana",
  "Grèce",
  "Guinée",
  "Haïti",
  "Honduras",
  "Hongrie",
  "Inde",
  "Indonésie",
  "Irak",
  "Iran",
  "Irlande",
  "Islande",
  "Israël",
  "Italie",
  "Jamaïque",
  "Japon",
  "Jordanie",
  "Kazakhstan",
  "Kenya",
  "Koweït",
  "Laos",
  "Lesotho",
  "Lettonie",
  "Liban",
  "Libéria",
  "Libye",
  "Lituanie",
  "Luxembourg",
  "Madagascar",
  "Malaisie",
  "Malawi",
  "Maldives",
  "Mali",
  "Malte",
  "Maurice",
  "Mauritanie",
  "Mexique",
  "Moldavie",
  "Monaco",
  "Mongolie",
  "Monténégro",
  "Mozambique",
  "Namibie",
  "Népal",
  "Nicaragua",
  "Niger",
  "Nigéria",
  "Norvège",
  "Nouvelle-Zélande",
  "Oman",
  "Ouganda",
  "Ouzbékistan",
  "Pakistan",
  "Palestine",
  "Panama",
  "Paraguay",
  "Pays-Bas",
  "Pérou",
  "Philippines",
  "Pologne",
  "Portugal",
  "Qatar",
  "République Centrafricaine",
  "République Démocratique du Congo",
  "République Tchèque",
  "Roumanie",
  "Royaume-Uni",
  "Russie",
  "Rwanda",
  "Sénégal",
  "Serbie",
  "Seychelles",
  "Sierra Leone",
  "Singapour",
  "Slovaquie",
  "Slovénie",
  "Somalie",
  "Soudan",
  "Suède",
  "Suisse",
  "Syrie",
  "Tadjikistan",
  "Tanzanie",
  "Tchad",
  "Thaïlande",
  "Togo",
  "Tunisie",
  "Turkménistan",
  "Turquie",
  "Ukraine",
  "Uruguay",
  "Venezuela",
  "Viêt Nam",
  "Yémen",
  "Zambie",
  "Zimbabwe"
];

// ============================================================
// COMPOSANT
// ============================================================

const DemandeOperateur = () => {

  // ============================================================
  // DEMANDES
  // ============================================================

  const [demandes, setDemandes] = useState([]);
  const [demandesFiltrees, setDemandesFiltrees] = useState([]);

  // ============================================================
  // FORMULAIRE
  // ============================================================

  const [showForm, setShowForm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);

  const [message, setMessage] = useState(null);

  const [editingNumeroDfd, setEditingNumeroDfd] = useState(null);
  const [selectedDemande, setSelectedDemande] = useState(null);

  // ============================================================
  // DOCUMENT
  // ============================================================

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

  const [searchParams, setSearchParams] =
    useState(initialSearchState);

  // ============================================================
  // FORM DATA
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

  const [formData, setFormData] =
    useState(initialFormState);

  // ============================================================
  // MARCHANDISE
  // ============================================================

  const initialMarchandiseState = {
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

  const [marchandise, setMarchandise] =
    useState(initialMarchandiseState);

  // ============================================================
  // CHARGEMENT INITIAL
  // ============================================================

  useEffect(() => {

    const token =
      sessionStorage.getItem('accessToken') ||
      sessionStorage.getItem('token');

    if (!token) {
      window.location.replace('/login');
      return;
    }

    chargerDemandes();

  }, []);

  // ============================================================
  // CHARGER DEMANDES
  // ============================================================

  const chargerDemandes = async () => {

    try {

      const response =
        await demandeService.getMesDemandes();

      let data = [];

      if (Array.isArray(response?.data)) {

        data = response.data;

      } else if (
        Array.isArray(response?.data?.content)
      ) {

        data = response.data.content;
      }

      setDemandes(data);
      setDemandesFiltrees(data);

    } catch (err) {

      console.error(
        'Erreur lors du chargement des demandes :',
        err
      );

      setDemandes([]);
      setDemandesFiltrees([]);

      setMessage({
        type: 'error',
        text: 'Impossible de charger les demandes.'
      });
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

    // N° DFD
    if (searchParams.numeroDfd.trim()) {

      resultats = resultats.filter(d =>
        d.numeroDfd
          ?.toLowerCase()
          .includes(
            searchParams.numeroDfd
              .trim()
              .toLowerCase()
          )
      );
    }

    // Catégorie
    if (searchParams.categorie.trim()) {

      resultats = resultats.filter(d =>
        d.categorie
          ?.toLowerCase()
          .includes(
            searchParams.categorie
              .trim()
              .toLowerCase()
          )
      );
    }

    // Etat
    if (searchParams.etat) {

      resultats = resultats.filter(
        d => d.etat === searchParams.etat
      );
    }

    // Date du
    if (searchParams.dateDu) {

      resultats = resultats.filter(d => {

        if (!d.dateCreation) {
          return false;
        }

        return new Date(d.dateCreation) >=
          new Date(searchParams.dateDu);
      });
    }

    // Date au
    if (searchParams.dateAu) {

      resultats = resultats.filter(d => {

        if (!d.dateCreation) {
          return false;
        }

        return new Date(d.dateCreation) <=
          new Date(searchParams.dateAu);
      });
    }

    // Nomenclature
    if (
      searchParams.nomenclatureDouaniere.trim()
    ) {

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
  // RESET FORMULAIRE
  // ============================================================

  const resetForm = () => {

    setFormData(initialFormState);

    setEditingNumeroDfd(null);

    setSelectedFile(null);

    setDocType('');

    setDocDescription('');

    setMarchandise(initialMarchandiseState);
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
  // VOIR DETAILS
  // ============================================================

  const handleVoirDetails = async (numeroDfd) => {

    try {

      setActionLoading(true);

      const response =
        await demandeService.getDemandeDetail(
          numeroDfd
        );

      setSelectedDemande(response?.data || null);

    } catch (err) {

      console.error(
        'Erreur lors de la récupération des détails :',
        err
      );

      setMessage({
        type: 'error',
        text:
          err?.response?.data?.message ||
          'Impossible de charger les détails.'
      });

    } finally {

      setActionLoading(false);
    }
  };

  // ============================================================
  // TELECHARGER PDF
  // ============================================================

  const handleTelechargerPdf = async (
    numeroDfd
  ) => {

    setPdfLoading(true);

    try {

      const response =
        await demandeService.telechargerPdf(
          numeroDfd
        );

      const blob =
        new Blob(
          [response.data],
          {
            type: 'application/pdf'
          }
        );

      const downloadUrl =
        window.URL.createObjectURL(blob);

      const link =
        document.createElement('a');

      link.href = downloadUrl;

      link.setAttribute(
        'download',
        `Dossier_${numeroDfd}.pdf`
      );

      document.body.appendChild(link);

      link.click();

      link.remove();

      window.URL.revokeObjectURL(
        downloadUrl
      );

    } catch (err) {

      console.error(
        'Erreur lors du téléchargement du PDF :',
        err
      );

      setMessage({
        type: 'error',
        text:
          err?.response?.data?.message ||
          'Erreur lors de la génération du PDF.'
      });

    } finally {

      setPdfLoading(false);
    }
  };

  // ============================================================
  // ETATS AUTORISANT LA MODIFICATION
  // ============================================================

  const peutModifierDemande = (etat) => {

    const etatNormalise =
      String(etat || '')
        .trim()
        .toUpperCase()
        .replace(/\s+/g, '_');

    return [
      'NOUVEAU',
      'SOUMISE',
      'SOUMISE_MCE',
      'REJETEE',
      'COMPLEMENT_DEMANDE'
    ].includes(etatNormalise);
  };

  // ============================================================
  // ETATS AUTORISANT L'AJOUT DE DOCUMENT
  // ============================================================

  const peutAjouterDocument = (etat) => {

    const etatNormalise =
      String(etat || '')
        .trim()
        .toUpperCase()
        .replace(/\s+/g, '_');

    return [
      'NOUVEAU',
      'SOUMISE',
      'SOUMISE_MCE',
      'REJETEE',
      'COMPLEMENT_DEMANDE'
    ].includes(etatNormalise);
  };

  // ============================================================
  // EDITION DEMANDE
  // ============================================================

  const handleEditDemande = async (item) => {

    if (!peutModifierDemande(item?.etat)) {

      setMessage({
        type: 'error',
        text:
          `La demande ${item?.numeroDfd || ''} ` +
          `ne peut pas être modifiée dans l'état ` +
          `« ${item?.etat || '-'} ».`
      });

      return;
    }

    try {

      setActionLoading(true);
      setMessage(null);

      const response =
        await demandeService.getDemandeDetail(
          item.numeroDfd
        );

      const detail =
        response?.data || item;

      setSelectedDemande(detail);

      setEditingNumeroDfd(
        detail.numeroDfd
      );

      setFormData({
        categorie:
          detail.categorie || '',

        bureauDouanier:
          detail.bureauDouanier || '',

        expediteur:
          detail.expediteur || '',

        adresseExpediteur:
          detail.adresseExpediteur || '',

        devise:
          detail.devise || 'MAD',

        numeroTitreDeChange:
          detail.numeroTitreDeChange || '',

        marchandises:
          Array.isArray(detail.marchandises)
            ? detail.marchandises
            : [],

        documents:
          Array.isArray(detail.documents)
            ? detail.documents
            : []
      });

      setShowForm(true);

      if (
        detail.etat === 'SOUMISE' ||
        detail.etat === 'SOUMISE_MCE'
      ) {

        setMessage({
          type: 'success',
          text:
            'La demande soumise est ouverte en modification. ' +
            'Vous pouvez également ajouter de nouveaux documents. ' +
            'L’ajout d’un document ne change pas automatiquement l’état de la demande.'
        });

      } else {

        setMessage({
          type: 'success',
          text:
            'La demande est ouverte en modification.'
        });
      }

      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });

    } catch (err) {

      console.error(
        'Erreur lors du chargement de la demande pour modification :',
        err
      );

      setMessage({
        type: 'error',
        text:
          err?.response?.data?.message ||
          'Impossible de charger la demande pour modification.'
      });

    } finally {

      setActionLoading(false);
    }
  };

  // ============================================================
  // SUPPRESSION DEMANDE
  // ============================================================

  const handleSupprimerDemande =
    async (numeroDfd) => {

      if (
        !window.confirm(
          `Êtes-vous sûr de vouloir supprimer la demande ${numeroDfd} ?`
        )
      ) {
        return;
      }

      setActionLoading(true);

      try {

        await demandeService.supprimerDemande(
          numeroDfd
        );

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
          'Erreur lors de la suppression :',
          err
        );

        setMessage({
          type: 'error',
          text:
            err?.response?.data?.message ||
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
      !marchandise.designationCommerciale?.trim()
    ) {

      setMessage({
        type: 'error',
        text:
          'Veuillez renseigner la désignation commerciale.'
      });

      return;
    }

    setFormData(prev => ({

      ...prev,

      marchandises: [
        ...(prev.marchandises || []),
        {
          ...marchandise
        }
      ]
    }));

    setMarchandise(initialMarchandiseState);
  };

  // ============================================================
  // SUPPRIMER MARCHANDISE
  // ============================================================

  const handleRemoveMarchandise = (
    index
  ) => {

    setFormData(prev => ({

      ...prev,

      marchandises:
        (prev.marchandises || [])
          .filter(
            (_, i) => i !== index
          )
    }));
  };

  // ============================================================
  // AJOUT DOCUMENT
  //
  // IMPORTANT :
  // Cette fonction autorise maintenant l'ajout même lorsque
  // la demande est SOUMISE ou SOUMISE_MCE.
  // ============================================================

  const handleAddDocumentPhysique =
    async () => {

      if (!selectedFile) {

        setMessage({
          type: 'error',
          text:
            'Veuillez sélectionner un fichier.'
        });

        return;
      }

      if (!docType) {

        setMessage({
          type: 'error',
          text:
            'Veuillez sélectionner le type du document.'
        });

        return;
      }

      // --------------------------------------------------------
      // Taille maximale : 10 Mo
      // --------------------------------------------------------

      const MAX_FILE_SIZE =
        10 * 1024 * 1024;

      if (
        selectedFile.size > MAX_FILE_SIZE
      ) {

        setMessage({
          type: 'error',
          text:
            'Le fichier ne doit pas dépasser 10 Mo.'
        });

        return;
      }

      // --------------------------------------------------------
      // Demande déjà enregistrée
      // --------------------------------------------------------

      if (editingNumeroDfd) {

        try {

          setActionLoading(true);
          setMessage(null);

          const res =
            await demandeService.uploadDocument(
              editingNumeroDfd,
              selectedFile,
              docType,
              docDescription
            );

          const documentAjoute =
            res?.data;

          // Ajouter immédiatement dans l'interface
          if (documentAjoute) {

            setFormData(prev => ({

              ...prev,

              documents: [
                ...(prev.documents || []),
                documentAjoute
              ]
            }));
          }

          const nomFichier =
            selectedFile.name;

          // Reset champs document
          setSelectedFile(null);
          setDocType('');
          setDocDescription('');

          setMessage({
            type: 'success',
            text:
              `Le document "${nomFichier}" ` +
              `a été ajouté avec succès.`
          });

          // ----------------------------------------------------
          // Recharger les détails
          // ----------------------------------------------------

          try {

            const detailResponse =
              await demandeService.getDemandeDetail(
                editingNumeroDfd
              );

            const detail =
              detailResponse?.data;

            if (detail) {

              setSelectedDemande(detail);

              setFormData(prev => ({

                ...prev,

                documents:
                  Array.isArray(detail.documents)
                    ? detail.documents
                    : prev.documents
              }));
            }

          } catch (refreshError) {

            console.warn(
              'Document ajouté mais impossible de rafraîchir les détails :',
              refreshError
            );
          }

          // Mettre également à jour la liste
          await chargerDemandes();

        } catch (err) {

          console.error(
            'Erreur lors du téléversement :',
            err
          );

          const backendMessage =
            err?.response?.data?.message ||
            err?.response?.data?.error ||
            err?.response?.data ||
            "Impossible d'ajouter le document.";

          setMessage({
            type: 'error',
            text: String(backendMessage)
          });

        } finally {

          setActionLoading(false);
        }

        return;
      }

      // --------------------------------------------------------
      // Nouvelle demande non encore enregistrée
      // --------------------------------------------------------

      const reader =
        new FileReader();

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
              ...(prev.documents || []),
              newDoc
            ]
          }));

          const nomFichier =
            selectedFile.name;

          setSelectedFile(null);
          setDocType('');
          setDocDescription('');

          setMessage({
            type: 'success',
            text:
              `Le document "${nomFichier}" ` +
              `a été ajouté à la demande.`
          });

        } catch (error) {

          console.error(
            'Erreur lors de la lecture du fichier :',
            error
          );

          setMessage({
            type: 'error',
            text:
              'Impossible de lire le fichier.'
          });
        }
      };

      reader.onerror = () => {

        setMessage({
          type: 'error',
          text:
            'Impossible de lire le fichier.'
        });
      };

      reader.readAsDataURL(
        selectedFile
      );
    };

  // ============================================================
  // SUPPRIMER DOCUMENT TEMPORAIRE
  // ============================================================

  const handleRemoveDocument = (
    index
  ) => {

    setFormData(prev => ({

      ...prev,

      documents:
        (prev.documents || [])
          .filter(
            (_, i) => i !== index
          )
    }));
  };

  // ============================================================
  // SAVE / MODIFIER DEMANDE
  // ============================================================

  const handleSubmitBrouillon =
    async (e) => {

      e.preventDefault();

      setLoading(true);
      setMessage(null);

      try {

        // ======================================================
        // MODIFICATION
        // ======================================================

        if (editingNumeroDfd) {

          /*
           * Les documents avec un ID sont déjà en base.
           *
           * On ne renvoie pas leur contenu.
           *
           * Les nouveaux documents ajoutés localement
           * possèdent "contenu" et aucun "id".
           */

          const nouveauxDocuments =
            (formData.documents || [])
              .filter(
                doc =>
                  !doc.id &&
                  doc.contenu
              );

          const payload = {

            ...formData,

            documents:
              nouveauxDocuments
          };

          await demandeService.modifierDemande(
            editingNumeroDfd,
            payload
          );

          setMessage({
            type: 'success',
            text:
              'Demande modifiée avec succès.'
          });

        } else {

          // ====================================================
          // CREATION
          // ====================================================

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
          'Erreur lors de l’enregistrement :',
          err
        );

        setMessage({
          type: 'error',
          text:
            err?.response?.data?.message ||
            err?.response?.data?.error ||
            "Erreur lors de l'enregistrement de la demande."
        });

      } finally {

        setLoading(false);
      }
    };

  // ============================================================
  // SOUMETTRE
  // ============================================================

  const handleSoumettre =
    async (numeroDfd) => {

      if (
        !window.confirm(
          `Voulez-vous vraiment soumettre la demande ${numeroDfd} ?`
        )
      ) {

        return;
      }

      setActionLoading(true);

      try {

        await demandeService.soumettreDemande(
          numeroDfd
        );

        await chargerDemandes();

        if (
          selectedDemande &&
          selectedDemande.numeroDfd === numeroDfd
        ) {

          await handleVoirDetails(
            numeroDfd
          );
        }

        setMessage({
          type: 'success',
          text:
            `La demande ${numeroDfd} a été soumise avec succès.`
        });

      } catch (err) {

        console.error(
          'Erreur lors de la soumission :',
          err
        );

        setMessage({
          type: 'error',
          text:
            err?.response?.data?.message ||
            "Erreur lors de la soumission de la demande."
        });

      } finally {

        setActionLoading(false);
      }
    };

  // ============================================================
  // RENDER
  // ============================================================

  return (

    <div style={styles.container}>

      {/* =====================================================
          HEADER
      ====================================================== */}

      <div style={styles.header}>

        <div>

          <h2 style={styles.mainTitle}>
            Gestion des Demandes de Franchise
          </h2>

          <span style={styles.breadcrumb}>
            Espace Opérateur&nbsp; › &nbsp;
            Liste et Suivi
          </span>

        </div>

        <button
          style={styles.btnPrimaryHeader}
          onClick={handleToggleForm}
        >

          <Plus size={18} />

          {showForm
            ? 'Fermer le formulaire'
            : 'Nouvelle demande'
          }

        </button>

      </div>

      {/* =====================================================
          ALERT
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

        </div>
      )}

      {/* =====================================================
          RECHERCHE
      ====================================================== */}

      <div style={styles.searchCard}>

        <h3 style={styles.searchCardTitle}>

          <Search
            size={18}
            color="#1E3A8A"
          />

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
                value={
                  searchParams.numeroDfd
                }
                onChange={(e) =>
                  setSearchParams({
                    ...searchParams,
                    numeroDfd:
                      e.target.value
                  })
                }
                style={styles.input}
              />

            </div>

            <div style={styles.inputGroup}>

              <label style={styles.label}>
                Catégorie
              </label>

              <input
                type="text"
                placeholder="Rechercher par catégorie..."
                value={
                  searchParams.categorie
                }
                onChange={(e) =>
                  setSearchParams({
                    ...searchParams,
                    categorie:
                      e.target.value
                  })
                }
                style={styles.input}
              />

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
                    etat:
                      e.target.value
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

                <option value="SOUMISE">
                  Soumise
                </option>

                <option value="SOUMISE_MCE">
                  Soumise pour visa MCE
                </option>

                <option value="VALIDE">
                  Validée
                </option>

                <option value="REJETEE">
                  Rejetée - Modification possible
                </option>

                <option value="COMPLEMENT_DEMANDE">
                  Complément demandé - Modification possible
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
                    dateDu:
                      e.target.value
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
                    dateAu:
                      e.target.value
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

      {/* =====================================================
          FORMULAIRE
      ====================================================== */}

      {showForm && (

        <form
          style={styles.formCard}
          onSubmit={handleSubmitBrouillon}
        >

          <h3 style={styles.formTitle}>

            {editingNumeroDfd
              ? `Modification de la demande (${editingNumeroDfd})`
              : "Saisie d'une nouvelle demande"
            }

          </h3>

          {/* =================================================
              INFORMATIONS GENERALES
          ================================================== */}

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
                    categorie:
                      e.target.value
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
                value={
                  formData.bureauDouanier
                }
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    bureauDouanier:
                      e.target.value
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
                value={
                  formData.expediteur
                }
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    expediteur:
                      e.target.value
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
                value={
                  formData.adresseExpediteur
                }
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

              <select
                value={formData.devise}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    devise:
                      e.target.value
                  })
                }
                style={styles.select}
              >

                <option value="MAD">
                  MAD - Dirham marocain
                </option>

                <option value="EUR">
                  EUR - Euro
                </option>

                <option value="USD">
                  USD - Dollar américain
                </option>

                <option value="GBP">
                  GBP - Livre sterling
                </option>

                <option value="CHF">
                  CHF - Franc suisse
                </option>

                <option value="JPY">
                  JPY - Yen japonais
                </option>

                <option value="CNY">
                  CNY - Yuan chinois
                </option>

                <option value="AED">
                  AED - Dirham des Émirats arabes unis
                </option>

                <option value="SAR">
                  SAR - Riyal saoudien
                </option>

                <option value="CAD">
                  CAD - Dollar canadien
                </option>

              </select>

            </div>

            <div style={styles.inputGroup}>

              <label style={styles.label}>
                N° Titre de Change
              </label>

              <input
                type="text"
                placeholder="Référence bancaire"
                value={
                  formData.numeroTitreDeChange
                }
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

          {/* =================================================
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
                  Désignation Commerciale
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
                  placeholder="Ex : 1000"
                  value={
                    marchandise.poidsNet
                  }
                  onChange={(e) =>
                    setMarchandise({
                      ...marchandise,
                      poidsNet:
                        e.target.value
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
                  type="text"
                  placeholder="Valeur FOB"
                  value={
                    marchandise.montantFob
                  }
                  onChange={(e) =>
                    setMarchandise({
                      ...marchandise,
                      montantFob:
                        e.target.value
                    })
                  }
                  style={styles.input}
                />

              </div>

              <div style={styles.inputGroup}>

                <label style={styles.label}>
                  Pays Provenance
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

                  {PAYS_LIST.map(
                    p => (
                      <option
                        key={p}
                        value={p}
                      >
                        {p}
                      </option>
                    )
                  )}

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

                  {PAYS_LIST.map(
                    p => (
                      <option
                        key={p}
                        value={p}
                      >
                        {p}
                      </option>
                    )
                  )}

                </select>

              </div>

            </div>

            <button
              type="button"
              onClick={
                handleAddMarchandise
              }
              style={styles.btnAddItem}
            >

              <Plus size={16} />

              Ajouter la marchandise

            </button>

            {formData.marchandises.length > 0 && (

              <ul style={styles.itemList}>

                {formData.marchandises.map(
                  (m, idx) => (

                    <li
                      key={
                        m.id || idx
                      }
                      style={styles.itemRow}
                    >

                      <span
                        style={{
                          fontSize: '13px',
                          lineHeight: '1.6',
                          color: '#4B5563'
                        }}
                      >

                        <strong
                          style={{
                            color: '#1E3A8A'
                          }}
                        >
                          {m.designationCommerciale}
                        </strong>

                        {' | SH: '}

                        {m.nomenclatureDouniere || '-'}

                        {' | '}

                        {m.poidsNet || '-'} KG

                        {' | '}

                        {m.montantFob || '-'}
                        {' '}
                        {formData.devise}

                        {' | Origine: '}

                        {m.paysOrigine || '-'}

                      </span>

                      <button
                        type="button"
                        style={
                          styles.btnDeleteIcon
                        }
                        onClick={() =>
                          handleRemoveMarchandise(
                            idx
                          )
                        }
                      >

                        <Trash2 size={16} />

                      </button>

                    </li>
                  )
                )}

              </ul>
            )}

          </div>

          {/* =================================================
              DOCUMENTS
          ================================================== */}

          <div style={styles.sectionBlock}>

            <h4 style={styles.sectionTitle}>

              <Paperclip size={18} />

              Pièces jointes

            </h4>

            {/* MESSAGE INFORMATION */}
            {editingNumeroDfd &&
              selectedDemande &&
              peutAjouterDocument(
                selectedDemande.etat
              ) && (

                <div
                  style={{
                    marginBottom: '18px',
                    padding: '12px 14px',
                    borderRadius: '9px',
                    background: '#EFF6FF',
                    border: '1px solid #BFDBFE',
                    color: '#1D4ED8',
                    fontSize: '13px',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '9px'
                  }}
                >

                  <Paperclip
                    size={16}
                    style={{
                      flexShrink: 0,
                      marginTop: '2px'
                    }}
                  />

                  <span>
                    Vous pouvez ajouter des documents
                    supplémentaires à cette demande,
                    même si elle est actuellement
                    à l'état « {formatEtat(
                      selectedDemande.etat
                    )} ».
                  </span>

                </div>
              )}

            <div style={styles.grid}>

              <div style={styles.inputGroup}>

                <label style={styles.label}>
                  Fichier depuis PC *
                </label>

                <input
                  type="file"
                  onChange={(e) =>
                    setSelectedFile(
                      e.target.files?.[0] || null
                    )
                  }
                  style={{
                    ...styles.input,
                    padding: '9px'
                  }}
                />

              </div>

              <div style={styles.inputGroup}>

                <label style={styles.label}>
                  Type de Document *
                </label>

                <select
                  value={docType}
                  onChange={(e) =>
                    setDocType(
                      e.target.value
                    )
                  }
                  style={styles.select}
                >

                  <option value="">
                    -- Sélectionner le type --
                  </option>

                  <option value="FACTURE">
                    Facture Commerciale
                  </option>

                  <option value="CERTIFICAT_ORIGINE">
                    Certificat d'Origine
                  </option>

                  <option value="EUR1">
                    Certificat EUR-1
                  </option>

                  <option value="AUTRE">
                    Autre Document
                  </option>

                </select>

              </div>

              <div style={styles.inputGroup}>

                <label style={styles.label}>
                  Description
                </label>

                <input
                  type="text"
                  placeholder="Remarque ou détails..."
                  value={
                    docDescription
                  }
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
              onClick={
                handleAddDocumentPhysique
              }
              style={{
                ...styles.btnAddItem,
                opacity:
                  (!selectedFile ||
                    !docType ||
                    actionLoading)
                    ? 0.55
                    : 1,
                cursor:
                  (!selectedFile ||
                    !docType ||
                    actionLoading)
                    ? 'not-allowed'
                    : 'pointer'
              }}
              disabled={
                !selectedFile ||
                !docType ||
                actionLoading
              }
            >

              <Upload size={16} />

              {actionLoading
                ? 'Téléversement...'
                : 'Joindre le fichier'
              }

            </button>

            {formData.documents.length > 0 && (

              <ul style={styles.itemList}>

                {formData.documents.map(
                  (d, idx) => (

                    <li
                      key={
                        d.id || idx
                      }
                      style={styles.itemRow}
                    >

                      <span
                        style={{
                          fontSize: '13px',
                          color: '#4B5563',
                          minWidth: 0
                        }}
                      >

                        <strong
                          style={{
                            color: '#1E3A8A'
                          }}
                        >
                          {d.nomFichier ||
                            d.name ||
                            'Document'
                          }
                        </strong>

                        {' '}

                        {d.typeDocument && (
                          <>
                            ({d.typeDocument})
                          </>
                        )}

                        {d.description && (
                          <>
                            {' - '}
                            {d.description}
                          </>
                        )}

                      </span>

                      {/*
                       * Les documents déjà en base possèdent un ID.
                       * On ne les supprime pas depuis cette liste.
                       *
                       * Les nouveaux documents locaux peuvent être
                       * supprimés avant sauvegarde.
                       */}
                      {!d.id && (

                        <button
                          type="button"
                          style={
                            styles.btnDeleteIcon
                          }
                          onClick={() =>
                            handleRemoveDocument(
                              idx
                            )
                          }
                        >

                          <Trash2 size={16} />

                        </button>
                      )}

                    </li>
                  )
                )}

              </ul>
            )}

          </div>

          {/* =================================================
              ACTIONS FORMULAIRE
          ================================================== */}

          <div
            style={{
              display: 'flex',
              gap: '10px',
              marginTop: '28px',
              justifyContent: 'flex-end',
              paddingTop: '20px',
              borderTop:
                '1px solid #E9EDF3'
            }}
          >

            <button
              type="button"
              style={
                styles.btnSecondary
              }
              onClick={() => {

                resetForm();

                setShowForm(false);
              }}
            >
              Annuler
            </button>

            <button
              type="submit"
              style={{
                ...styles.btnPrimary,
                opacity:
                  loading ? 0.6 : 1
              }}
              disabled={loading}
            >

              {loading
                ? 'Enregistrement...'
                : editingNumeroDfd
                  ? 'Enregistrer les modifications'
                  : 'Sauvegarder en brouillon'
              }

            </button>

          </div>

        </form>
      )}

      {/* =====================================================
          TABLEAU
      ====================================================== */}

      <div style={styles.tableCard}>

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
                Actions
              </th>

            </tr>

          </thead>

          <tbody>

            {demandesFiltrees.length === 0 ? (

              <tr>

                <td
                  colSpan="5"
                  style={{
                    textAlign: 'center',
                    padding: '50px 20px',
                    color: '#7A8497',
                    fontSize: '14px'
                  }}
                >

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '10px'
                    }}
                  >

                    <Search
                      size={30}
                      color="#CBD5E1"
                    />

                    <span>
                      Aucune demande trouvée.
                    </span>

                  </div>

                </td>

              </tr>

            ) : (

              demandesFiltrees.map(
                item => (

                  <tr
                    key={
                      item.numeroDfd
                    }
                    style={styles.tr}
                  >

                    <td
                      style={
                        styles.tdBold
                      }
                    >
                      {item.numeroDfd}
                    </td>

                    <td style={styles.td}>
                      {item.categorie || '-'}
                    </td>

                    <td style={styles.td}>
                      {item.bureauDouanier || '-'}
                    </td>

                    <td style={styles.td}>

                      <span
                        style={
                          getBadgeStyle(
                            item.etat
                          )
                        }
                      >
                        {formatEtat(
                          item.etat
                        )}
                      </span>

                    </td>

                    <td
                      style={
                        styles.tdActions
                      }
                    >

                      {/* DETAILS */}

                      <button
                        title="Voir les détails"
                        style={{
                          ...styles.actionBtn,
                          color: '#1E3A8A'
                        }}
                        onClick={() =>
                          handleVoirDetails(
                            item.numeroDfd
                          )
                        }
                      >

                        <Eye size={16} />

                      </button>

                      {/* PDF */}

                      <button
                        title="Télécharger PDF"
                        style={{
                          ...styles.actionBtn,
                          color: '#059669'
                        }}
                        onClick={() =>
                          handleTelechargerPdf(
                            item.numeroDfd
                          )
                        }
                        disabled={
                          pdfLoading
                        }
                      >

                        <Download size={16} />

                      </button>

                      {/* EDIT */}

                      {peutModifierDemande(
                        item.etat
                      ) && (

                        <button
                          title={
                            item.etat === 'SOUMISE' ||
                            item.etat === 'SOUMISE_MCE'
                              ? 'Modifier la demande soumise et ajouter des documents'
                              : item.etat === 'REJETEE'
                                ? 'Modifier la demande rejetée'
                                : item.etat === 'COMPLEMENT_DEMANDE'
                                  ? 'Modifier la demande pour complément'
                                  : 'Modifier le brouillon'
                          }
                          style={{
                            ...styles.actionBtn,
                            color: '#D97706'
                          }}
                          onClick={() =>
                            handleEditDemande(
                              item
                            )
                          }
                          disabled={
                            actionLoading
                          }
                        >

                          <Pencil size={16} />

                        </button>
                      )}

                      {/* SOUMETTRE + SUPPRIMER */}

                      {item.etat === 'NOUVEAU' && (

                        <>

                          <button
                            title="Soumettre la demande"
                            style={{
                              ...styles.actionBtn,
                              color: '#2563EB'
                            }}
                            onClick={() =>
                              handleSoumettre(
                                item.numeroDfd
                              )
                            }
                            disabled={
                              actionLoading
                            }
                          >

                            <Send size={16} />

                          </button>

                          <button
                            title="Supprimer le brouillon"
                            style={{
                              ...styles.actionBtn,
                              color: '#DC2626'
                            }}
                            onClick={() =>
                              handleSupprimerDemande(
                                item.numeroDfd
                              )
                            }
                            disabled={
                              actionLoading
                            }
                          >

                            <Trash2 size={16} />

                          </button>

                        </>
                      )}

                    </td>

                  </tr>
                )
              )
            )}

          </tbody>

        </table>

      </div>

      {/* =====================================================
          MODAL DETAILS
      ====================================================== */}

      {selectedDemande && (

        <div style={styles.modalOverlay}>

          <div style={styles.modalContent}>

            <div style={styles.modalHeader}>

              <div>

                <h3
                  style={{
                    margin: 0,
                    fontSize: '17px',
                    color: '#172033'
                  }}
                >
                  Détails de la demande
                </h3>

                <span
                  style={{
                    display: 'block',
                    marginTop: '4px',
                    color: '#1E3A8A',
                    fontSize: '13px',
                    fontWeight: '650'
                  }}
                >
                  {selectedDemande.numeroDfd}
                </span>

              </div>

              <button
                style={
                  styles.closeBtn
                }
                onClick={() =>
                  setSelectedDemande(null)
                }
              >

                <X size={19} />

              </button>

            </div>

            <div style={styles.modalBody}>

              {/* INFORMATIONS */}

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns:
                    'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '12px',
                  marginBottom: '24px'
                }}
              >

                <DetailBox
                  label="Catégorie"
                  value={
                    selectedDemande.categorie
                  }
                />

                <DetailBox
                  label="Bureau Douanier"
                  value={
                    selectedDemande.bureauDouanier
                  }
                />

                <DetailBox
                  label="Expéditeur"
                  value={
                    selectedDemande.expediteur ||
                    '-'
                  }
                />

                <DetailBox
                  label="État actuel"
                  value={
                    <span
                      style={
                        getBadgeStyle(
                          selectedDemande.etat
                        )
                      }
                    >
                      {formatEtat(
                        selectedDemande.etat
                      )}
                    </span>
                  }
                />

              </div>

              {/* MARCHANDISES */}

              <div
                style={{
                  marginBottom: '24px'
                }}
              >

                <h4
                  style={{
                    fontSize: '15px',
                    color: '#172033',
                    margin: '0 0 12px',
                    paddingBottom: '10px',
                    borderBottom:
                      '1px solid #E5E7EB'
                  }}
                >
                  Marchandises
                </h4>

                {selectedDemande.marchandises?.length > 0 ? (

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px'
                    }}
                  >

                    {selectedDemande.marchandises.map(
                      (m, idx) => (

                        <div
                          key={
                            m.id || idx
                          }
                          style={{
                            background: '#F8FAFC',
                            border:
                              '1px solid #E5E7EB',
                            borderRadius: '9px',
                            padding: '12px 14px'
                          }}
                        >

                          <strong
                            style={{
                              color: '#1E3A8A'
                            }}
                          >
                            {m.designationCommerciale}
                          </strong>

                          <div
                            style={{
                              marginTop: '4px',
                              fontSize: '13px',
                              color: '#64748B'
                            }}
                          >

                            Nomenclature :
                            {' '}
                            {m.nomenclatureDouniere || '-'}

                          </div>

                          <div
                            style={{
                              marginTop: '4px',
                              fontSize: '13px',
                              color: '#64748B'
                            }}
                          >

                            Poids :
                            {' '}
                            {m.poidsNet || '-'}
                            {' '}
                            KG

                          </div>

                          <div
                            style={{
                              marginTop: '4px',
                              fontSize: '13px',
                              color: '#64748B'
                            }}
                          >

                            Origine :
                            {' '}
                            {m.paysOrigine || '-'}

                          </div>

                        </div>
                      )
                    )}

                  </div>

                ) : (

                  <p
                    style={{
                      fontSize: '13px',
                      color: '#9CA3AF'
                    }}
                  >
                    Aucune marchandise enregistrée.
                  </p>
                )}

              </div>

              {/* DOCUMENTS */}

              <div>

                <h4
                  style={{
                    fontSize: '15px',
                    color: '#172033',
                    margin: '0 0 12px',
                    paddingBottom: '10px',
                    borderBottom:
                      '1px solid #E5E7EB'
                  }}
                >
                  Documents
                </h4>

                {selectedDemande.documents?.length > 0 ? (

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px'
                    }}
                  >

                    {selectedDemande.documents.map(
                      (d, idx) => (

                        <div
                          key={
                            d.id || idx
                          }
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            background: '#F8FAFC',
                            border:
                              '1px solid #E5E7EB',
                            borderRadius: '9px',
                            padding: '11px 13px'
                          }}
                        >

                          <Paperclip
                            size={16}
                            color="#1E3A8A"
                          />

                          <span
                            style={{
                              fontSize: '13px'
                            }}
                          >

                            <strong>
                              {d.nomFichier}
                            </strong>

                            <span
                              style={{
                                color: '#64748B'
                              }}
                            >
                              {' '}
                              ({d.typeDocument})
                            </span>

                            {d.description && (

                              <span
                                style={{
                                  color: '#64748B'
                                }}
                              >
                                {' - '}
                                {d.description}
                              </span>
                            )}

                          </span>

                        </div>
                      )
                    )}

                  </div>

                ) : (

                  <p
                    style={{
                      fontSize: '13px',
                      color: '#9CA3AF'
                    }}
                  >
                    Aucun document joint.
                  </p>
                )}

              </div>

            </div>

          </div>

        </div>
      )}

    </div>
  );
};

// ============================================================
// DETAIL BOX
// ============================================================

const DetailBox = ({
  label,
  value
}) => {

  return (

    <div
      style={{
        padding: '13px',
        background: '#F8FAFC',
        border:
          '1px solid #E5E7EB',
        borderRadius: '9px'
      }}
    >

      <div
        style={{
          fontSize: '11px',
          color: '#7A8497',
          fontWeight: '650',
          textTransform: 'uppercase',
          marginBottom: '5px'
        }}
      >
        {label}
      </div>

      <div
        style={{
          fontSize: '13px',
          color: '#25324A',
          fontWeight: '600'
        }}
      >
        {value}
      </div>

    </div>
  );
};

// ============================================================
// FORMAT ETAT
// ============================================================

const formatEtat = (etat) => {

  switch (etat) {

    case 'NOUVEAU':
      return 'Nouveau';

    case 'SOUMISE':
      return 'Soumise';

    case 'SOUMISE_MCE':
      return 'Soumise pour visa MCE';

    case 'VALIDE':
      return 'Validée';

    case 'REJETEE':
      return 'Rejetée - Modification possible';

    case 'COMPLEMENT_DEMANDE':
      return 'Complément demandé - Modification possible';

    case 'AFFECTEE_AGENT':
      return 'Affectée à un agent';

    case 'EN_COURS':
      return 'En cours de traitement';

    case 'APPROUVEE':
      return 'Approuvée';

    case 'REFUSEE':
      return 'Refusée';

    default:
      return etat || '-';
  }
};

// ============================================================
// BADGES
// ============================================================

const getBadgeStyle = (etat) => {

  const base = {

    padding: '6px 10px',

    borderRadius: '999px',

    fontSize: '11px',

    fontWeight: '700',

    display: 'inline-flex',

    alignItems: 'center',

    whiteSpace: 'nowrap',

    border:
      '1px solid transparent'
  };

  switch (etat) {

    case 'NOUVEAU':

      return {

        ...base,

        backgroundColor: '#FFF7D6',

        color: '#9A6700',

        borderColor: '#FDE68A'
      };

    case 'SOUMISE':

    case 'SOUMISE_MCE':

      return {

        ...base,

        backgroundColor: '#EAF2FF',

        color: '#1D4ED8',

        borderColor: '#BFDBFE'
      };

    case 'VALIDE':

      return {

        ...base,

        backgroundColor: '#EAFBF3',

        color: '#047857',

        borderColor: '#A7F3D0'
      };

    case 'REJETEE':

      return {

        ...base,

        backgroundColor: '#FEF2F2',

        color: '#B91C1C',

        borderColor: '#FECACA'
      };

    case 'COMPLEMENT_DEMANDE':

      return {

        ...base,

        backgroundColor: '#FFF7ED',

        color: '#C2410C',

        borderColor: '#FED7AA'
      };

    case 'AFFECTEE_AGENT':

    case 'EN_COURS':

      return {

        ...base,

        backgroundColor: '#F5F3FF',

        color: '#6D28D9',

        borderColor: '#DDD6FE'
      };

    case 'APPROUVEE':

      return {

        ...base,

        backgroundColor: '#ECFDF5',

        color: '#047857',

        borderColor: '#A7F3D0'
      };

    case 'REFUSEE':

      return {

        ...base,

        backgroundColor: '#FEF2F2',

        color: '#991B1B',

        borderColor: '#FECACA'
      };

    default:

      return {

        ...base,

        backgroundColor: '#F1F5F9',

        color: '#475569',

        borderColor: '#E2E8F0'
      };
  }
};

// ============================================================
// STYLES
// ============================================================

const styles = {

  container: {

    minHeight: '100vh',

    width: '100%',

    boxSizing: 'border-box',

    padding: '32px',

    background: '#F5F7FB',

    fontFamily:
      '"Inter", "Segoe UI", system-ui, -apple-system, sans-serif',

    color: '#172033'
  },

  // ==========================================================
  // HEADER
  // ==========================================================

  header: {

    display: 'flex',

    justifyContent: 'space-between',

    alignItems: 'center',

    gap: '20px',

    marginBottom: '28px',

    padding: '24px 28px',

    background:
      'linear-gradient(135deg, #FFFFFF 0%, #F8FAFF 100%)',

    border:
      '1px solid #E6EAF2',

    borderRadius: '18px',

    boxShadow:
      '0 4px 18px rgba(15, 23, 42, 0.06)'
  },

  mainTitle: {

    fontSize: '26px',

    fontWeight: '750',

    color: '#172033',

    margin: 0,

    letterSpacing: '-0.5px'
  },

  breadcrumb: {

    display: 'block',

    marginTop: '7px',

    fontSize: '13px',

    color: '#7A8497',

    fontWeight: '500'
  },

  btnPrimaryHeader: {

    display: 'inline-flex',

    alignItems: 'center',

    justifyContent: 'center',

    gap: '9px',

    background:
      'linear-gradient(135deg, #1E3A8A, #2563EB)',

    color: '#FFFFFF',

    border: 'none',

    padding: '12px 19px',

    borderRadius: '10px',

    cursor: 'pointer',

    fontWeight: '650',

    fontSize: '14px',

    boxShadow:
      '0 5px 14px rgba(37, 99, 235, 0.22)',

    transition:
      'all 0.2s ease'
  },

  // ==========================================================
  // ALERT
  // ==========================================================

  alertSuccess: {

    display: 'flex',

    alignItems: 'center',

    gap: '10px',

    background: '#ECFDF5',

    color: '#047857',

    border:
      '1px solid #A7F3D0',

    padding: '14px 17px',

    borderRadius: '11px',

    marginBottom: '22px',

    fontSize: '14px',

    fontWeight: '550'
  },

  alertError: {

    display: 'flex',

    alignItems: 'center',

    gap: '10px',

    background: '#FEF2F2',

    color: '#B91C1C',

    border:
      '1px solid #FECACA',

    padding: '14px 17px',

    borderRadius: '11px',

    marginBottom: '22px',

    fontSize: '14px',

    fontWeight: '550'
  },

  // ==========================================================
  // SEARCH
  // ==========================================================

  searchCard: {

    background: '#FFFFFF',

    padding: '25px',

    borderRadius: '16px',

    border:
      '1px solid #E6EAF2',

    boxShadow:
      '0 4px 16px rgba(15, 23, 42, 0.05)',

    marginBottom: '24px'
  },

  searchCardTitle: {

    fontSize: '16px',

    fontWeight: '700',

    color: '#172033',

    display: 'flex',

    alignItems: 'center',

    gap: '9px',

    margin: '0 0 20px'
  },

  searchGrid: {

    display: 'grid',

    gridTemplateColumns:
      'repeat(auto-fit, minmax(210px, 1fr))',

    gap: '18px'
  },

  searchActions: {

    display: 'flex',

    justifyContent: 'flex-end',

    gap: '10px',

    marginTop: '22px',

    paddingTop: '18px',

    borderTop:
      '1px solid #EEF1F6'
  },

  // ==========================================================
  // INPUTS
  // ==========================================================

  inputGroup: {

    display: 'flex',

    flexDirection: 'column',

    gap: '7px'
  },

  label: {

    fontSize: '13px',

    fontWeight: '650',

    color: '#39445A'
  },

  input: {

    width: '100%',

    boxSizing: 'border-box',

    padding: '11px 13px',

    border:
      '1px solid #D9DFEA',

    borderRadius: '9px',

    fontSize: '14px',

    color: '#1F2937',

    background: '#FFFFFF',

    outline: 'none',

    transition:
      'all 0.2s ease'
  },

  select: {

    width: '100%',

    boxSizing: 'border-box',

    padding: '11px 13px',

    border:
      '1px solid #D9DFEA',

    borderRadius: '9px',

    fontSize: '14px',

    color: '#1F2937',

    backgroundColor: '#FFFFFF',

    outline: 'none',

    cursor: 'pointer',

    transition:
      'all 0.2s ease'
  },

  btnReset: {

    display: 'inline-flex',

    alignItems: 'center',

    justifyContent: 'center',

    gap: '7px',

    background: '#F1F4F8',

    color: '#4B5563',

    border:
      '1px solid #E1E6EE',

    padding: '10px 16px',

    borderRadius: '9px',

    cursor: 'pointer',

    fontSize: '13px',

    fontWeight: '600'
  },

  btnSearch: {

    display: 'inline-flex',

    alignItems: 'center',

    justifyContent: 'center',

    gap: '7px',

    background:
      'linear-gradient(135deg, #1E3A8A, #F5B719)',

    color: '#FFFFFF',

    border: 'none',

    padding: '10px 18px',

    borderRadius: '9px',

    cursor: 'pointer',

    fontSize: '13px',

    fontWeight: '650',

    boxShadow:
      '0 4px 10px rgba(37, 99, 235, 0.18)'
  },

  // ==========================================================
  // FORM
  // ==========================================================

  formCard: {

    background: '#FFFFFF',

    padding: '28px',

    borderRadius: '16px',

    border:
      '1px solid #E6EAF2',

    boxShadow:
      '0 5px 20px rgba(15, 23, 42, 0.06)',

    marginBottom: '24px'
  },

  formTitle: {

    fontSize: '19px',

    fontWeight: '750',

    margin: '0 0 25px',

    color: '#1E3A8A',

    paddingBottom: '17px',

    borderBottom:
      '1px solid #E8ECF3'
  },

  grid: {

    display: 'grid',

    gridTemplateColumns:
      'repeat(auto-fit, minmax(230px, 1fr))',

    gap: '20px'
  },

  // ==========================================================
  // SECTIONS
  // ==========================================================

  sectionBlock: {

    marginTop: '30px',

    padding: '23px',

    background: '#F9FAFC',

    border:
      '1px solid #E7EBF2',

    borderRadius: '13px'
  },

  sectionTitle: {

    fontSize: '15px',

    fontWeight: '700',

    color: '#25324A',

    display: 'flex',

    alignItems: 'center',

    gap: '9px',

    margin: '0 0 20px'
  },

  // ==========================================================
  // ADD ITEM
  // ==========================================================

  btnAddItem: {

    marginTop: '18px',

    display: 'inline-flex',

    alignItems: 'center',

    justifyContent: 'center',

    gap: '7px',

    background: '#EFF6FF',

    color: '#1D4ED8',

    border:
      '1px solid #BFDBFE',

    padding: '10px 15px',

    borderRadius: '9px',

    cursor: 'pointer',

    fontSize: '13px',

    fontWeight: '650',

    transition:
      'all 0.2s ease'
  },

  // ==========================================================
  // ITEMS
  // ==========================================================

  itemList: {

    listStyle: 'none',

    padding: 0,

    margin: '18px 0 0',

    display: 'flex',

    flexDirection: 'column',

    gap: '9px'
  },

  itemRow: {

    display: 'flex',

    justifyContent: 'space-between',

    alignItems: 'center',

    gap: '15px',

    background: '#FFFFFF',

    padding: '13px 15px',

    borderRadius: '10px',

    border:
      '1px solid #E2E7EF',

    boxShadow:
      '0 2px 6px rgba(15, 23, 42, 0.03)'
  },

  btnDeleteIcon: {

    display: 'flex',

    alignItems: 'center',

    justifyContent: 'center',

    background: '#FEF2F2',

    border:
      '1px solid #FECACA',

    color: '#DC2626',

    cursor: 'pointer',

    width: '34px',

    height: '34px',

    borderRadius: '8px',

    flexShrink: 0
  },

  // ==========================================================
  // FORM BUTTONS
  // ==========================================================

  btnSecondary: {

    background: '#FFFFFF',

    color: '#4B5563',

    border:
      '1px solid #D9DFEA',

    padding: '11px 18px',

    borderRadius: '9px',

    cursor: 'pointer',

    fontWeight: '600',

    fontSize: '13px'
  },

  btnPrimary: {

     background:
               'linear-gradient(135deg, #1E3A8A, #F5B719)',

    color: '#FFFFFF',

    border: 'none',

    padding: '11px 20px',

    borderRadius: '9px',

    cursor: 'pointer',

    fontWeight: '650',

    fontSize: '13px',

    boxShadow:
      '0 4px 11px rgba(37, 99, 235, 0.2)'
  },

  // ==========================================================
  // TABLE
  // ==========================================================

  tableCard: {

    background: '#FFFFFF',

    borderRadius: '16px',

    border:
      '1px solid #E6EAF2',

    boxShadow:
      '0 4px 16px rgba(15, 23, 42, 0.05)',

    overflow: 'auto'
  },

  table: {

    width: '100%',

    minWidth: '850px',

    borderCollapse: 'separate',

    borderSpacing: 0,

    textAlign: 'left'
  },

  th: {

    background: '#F7F9FC',

    padding: '15px 18px',

    fontSize: '11px',

    fontWeight: '750',

    color: '#6B7280',

    textTransform: 'uppercase',

    letterSpacing: '0.5px',

    borderBottom:
      '1px solid #E5E9F0',

    whiteSpace: 'nowrap'
  },

  tr: {

    borderBottom:
      '1px solid #EEF1F5',

    transition:
      'background 0.15s ease'
  },

  td: {

    padding: '16px 18px',

    fontSize: '13px',

    color: '#4B5563',

    borderBottom:
      '1px solid #EEF1F5'
  },

  tdBold: {

    padding: '16px 18px',

    fontSize: '13px',

    fontWeight: '700',

    color: '#1E3A8A',

    borderBottom:
      '1px solid #EEF1F5'
  },

  tdActions: {

    padding: '13px 18px',

    display: 'flex',

    alignItems: 'center',

    gap: '7px',

    borderBottom:
      '1px solid #EEF1F5'
  },

  actionBtn: {

    width: '34px',

    height: '34px',

    display: 'inline-flex',

    alignItems: 'center',

    justifyContent: 'center',

    background: '#F8FAFC',

    border:
      '1px solid #E2E8F0',

    borderRadius: '8px',

    cursor: 'pointer',

    transition:
      'all 0.2s ease'
  },

  // ==========================================================
  // MODAL
  // ==========================================================

  modalOverlay: {

    position: 'fixed',

    inset: 0,

    backgroundColor:
      'rgba(15, 23, 42, 0.58)',

    backdropFilter:
      'blur(4px)',

    display: 'flex',

    alignItems: 'center',

    justifyContent: 'center',

    padding: '20px',

    zIndex: 1000
  },

  modalContent: {

    backgroundColor: '#FFFFFF',

    borderRadius: '18px',

    width: '100%',

    maxWidth: '650px',

    maxHeight: '85vh',

    overflowY: 'auto',

    boxShadow:
      '0 25px 70px rgba(15, 23, 42, 0.25)',

    border:
      '1px solid #E5E7EB'
  },

  modalHeader: {

    display: 'flex',

    justifyContent: 'space-between',

    alignItems: 'center',

    padding: '20px 24px',

    borderBottom:
      '1px solid #E9EDF3',

    background: '#F9FAFC',

    position: 'sticky',

    top: 0,

    zIndex: 2
  },

  closeBtn: {

    display: 'flex',

    alignItems: 'center',

    justifyContent: 'center',

    width: '36px',

    height: '36px',

    background: '#FFFFFF',

    color: '#6B7280',

    border:
      '1px solid #E1E6ED',

    borderRadius: '9px',

    cursor: 'pointer'
  },

  modalBody: {

    padding: '24px',

    fontSize: '14px',

    color: '#4B5563',

    lineHeight: '1.7'
  }
};

export default DemandeOperateur;