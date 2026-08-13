import React, { useState, useEffect } from 'react';
import { demandeService } from '../services/demandeService';
import { Plus, Send, Package, Paperclip, Eye, X, Clock, Trash2, Download, Pencil, Search, RotateCcw } from 'lucide-react';

export const PAYS_LIST = [
  "Maroc", "Afghanistan", "Afrique du Sud", "Albanie", "Algérie", "Allemagne", "Andorre", "Angola",
  "Arabie Saoudite", "Argentine", "Arménie", "Australie", "Autriche", "Azerbaïdjan",
  "Bahamas", "Bahreïn", "Bangladesh", "Belgique", "Bénin", "Bhoutan", "Biélorussie",
  "Bolivie", "Bosnie-Herzégovine", "Botswana", "Brésil", "Bulgarie", "Burkina Faso",
  "Burundi", "Cambodge", "Cameroun", "Canada", "Cap-Vert", "Chili", "Chine", "Chypre",
  "Colombie", "Comores", "Congo", "Corée du Sud", "Costa Rica", "Côte d'Ivoire", "Croatie",
  "Cuba", "Danemark", "Djibouti", "Égypte", "Émirats Arabes Unis", "Équateur", "Espagne",
  "Estonie", "États-Unis", "Éthiopie", "Finlande", "France", "Gabon", "Gambie", "Géorgie",
  "Ghana", "Grèce", "Guinée", "Haïti", "Honduras", "Hongrie", "Inde", "Indonésie", "Irak",
  "Iran", "Irlande", "Islande", "Israël", "Italie", "Jamaïque", "Japon", "Jordanie",
  "Kazakhstan", "Kenya", "Koweït", "Laos", "Lesotho", "Lettonie", "Liban", "Libéria",
  "Libye", "Lituanie", "Luxembourg", "Madagascar", "Malaisie", "Malawi", "Maldives",
  "Mali", "Malte", "Maurice", "Mauritanie", "Mexique", "Moldavie", "Monaco",
  "Mongolie", "Monténégro", "Mozambique", "Namibie", "Népal", "Nicaragua", "Niger",
  "Nigéria", "Norvège", "Nouvelle-Zélande", "Oman", "Ouganda", "Ouzbékistan", "Pakistan",
  "Palestine", "Panama", "Paraguay", "Pays-Bas", "Pérou", "Philippines", "Pologne",
  "Portugal", "Qatar", "République Centrafricaine", "République Démocratique du Congo",
  "République Tchèque", "Roumanie", "Royaume-Uni", "Russie", "Rwanda", "Sénégal",
  "Serbie", "Seychelles", "Sierra Leone", "Singapour", "Slovaquie", "Slovénie",
  "Somalie", "Soudan", "Suède", "Suisse", "Syrie", "Tadjikistan", "Tanzanie", "Tchad",
  "Thaïlande", "Togo", "Tunisie", "Turkménistan", "Turquie", "Ukraine", "Uruguay",
  "Venezuela", "Viêt Nam", "Yémen", "Zambie", "Zimbabwe"
];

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

  // État des critères de recherche
  const initialSearchState = {
    numeroDfd: '',
    categorie: '',
    etat: '',
    dateDu: '',
    dateAu: '',
    nomenclatureDouaniere: ''
  };
  const [searchParams, setSearchParams] = useState(initialSearchState);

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

  const [marchandise, setMarchandise] = useState({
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
  });

  const [doc, setDoc] = useState({
    nomFichier: '',
    typeDocument: '',
    extension: 'pdf',
    description: '',
    contenue: ''
  });

  useEffect(() => {
    chargerDemandes();
  }, []);

  const chargerDemandes = async () => {
    try {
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
      console.error("Erreur lors du chargement des demandes :", err);
      setDemandes([]);
      setDemandesFiltrees([]);
    }
  };

  // Traitement du filtrage
  const handleSearch = (e) => {
    if (e) e.preventDefault();
    let resultats = [...demandes];

    if (searchParams.numeroDfd.trim()) {
      resultats = resultats.filter(d =>
        d.numeroDfd?.toLowerCase().includes(searchParams.numeroDfd.trim().toLowerCase())
      );
    }

    if (searchParams.categorie) {
      resultats = resultats.filter(d =>
        d.categorie?.toLowerCase() === searchParams.categorie.toLowerCase()
      );
    }

    if (searchParams.etat) {
      resultats = resultats.filter(d => d.etat === searchParams.etat);
    }

    if (searchParams.dateDu) {
      resultats = resultats.filter(d =>
        d.dateCreation && new Date(d.dateCreation) >= new Date(searchParams.dateDu)
      );
    }

    if (searchParams.dateAu) {
      resultats = resultats.filter(d =>
        d.dateCreation && new Date(d.dateCreation) <= new Date(searchParams.dateAu)
      );
    }

    if (searchParams.nomenclatureDouaniere.trim()) {
      resultats = resultats.filter(d =>
        d.marchandises?.some(m =>
          m.nomenclatureDouniere?.toLowerCase().includes(searchParams.nomenclatureDouaniere.trim().toLowerCase())
        )
      );
    }

    setDemandesFiltrees(resultats);
  };

  const handleResetSearch = () => {
    setSearchParams(initialSearchState);
    setDemandesFiltrees(demandes);
  };

  const resetForm = () => {
    setFormData(initialFormState);
    setEditingNumeroDfd(null);
  };

  const handleToggleForm = () => {
    if (showForm) {
      resetForm();
    }
    setShowForm(!showForm);
  };

  const handleVoirDetails = async (numeroDfd) => {
    try {
      const response = await demandeService.getDemandeDetail(numeroDfd);
      setSelectedDemande(response.data);
    } catch (err) {
      console.error("Erreur lors de la récupération des détails :", err);
      alert("Impossible de charger les détails.");
    }
  };

  const handleTelechargerPdf = async (numeroDfd) => {
    setPdfLoading(true);
    try {
      const response = await demandeService.telechargerPdf(numeroDfd);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', `Dossier_${numeroDfd}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      console.error("Erreur lors du téléchargement du PDF :", err);
      alert("Erreur lors de la génération du PDF.");
    } finally {
      setPdfLoading(false);
    }
  };

  const handleEditDemande = (item) => {
    setEditingNumeroDfd(item.numeroDfd);
    setFormData({
      categorie: item.categorie || '',
      bureauDouanier: item.bureauDouanier || '',
      expediteur: item.expediteur || '',
      adresseExpediteur: item.adresseExpediteur || '',
      devise: item.devise || 'MAD',
      numeroTitreDeChange: item.numeroTitreDeChange || '',
      marchandises: item.marchandises || [],
      documents: item.documents || []
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSupprimerDemande = async (numeroDfd) => {
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer la demande ${numeroDfd} ?`)) return;

    setActionLoading(true);
    try {
      await demandeService.supprimerDemande(numeroDfd);
      setMessage({ type: 'success', text: `Demande ${numeroDfd} supprimée avec succès.` });
      if (selectedDemande && selectedDemande.numeroDfd === numeroDfd) {
        setSelectedDemande(null);
      }
      chargerDemandes();
    } catch (err) {
      console.error("Erreur lors de la suppression :", err);
      setMessage({ type: 'error', text: 'Impossible de supprimer la demande.' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddMarchandise = () => {
    if (!marchandise.designationCommerciale) return;
    setFormData({
      ...formData,
      marchandises: [...formData.marchandises, { ...marchandise }]
    });
    setMarchandise({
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
    });
  };

  const handleRemoveMarchandise = (index) => {
    setFormData({
      ...formData,
      marchandises: formData.marchandises.filter((_, i) => i !== index)
    });
  };

  const handleAddDocument = () => {
    if (!doc.nomFichier) return;
    setFormData({
      ...formData,
      documents: [...formData.documents, { ...doc }]
    });
    setDoc({
      nomFichier: '',
      typeDocument: '',
      extension: 'pdf',
      description: '',
      contenue: ''
    });
  };

  const handleRemoveDocument = (index) => {
    setFormData({
      ...formData,
      documents: formData.documents.filter((_, i) => i !== index)
    });
  };

  const handleSubmitBrouillon = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      if (editingNumeroDfd) {
        await demandeService.modifierDemande(editingNumeroDfd, formData);
        setMessage({ type: 'success', text: 'Brouillon mis à jour avec succès !' });
      } else {
        await demandeService.creerDemande(formData);
        setMessage({ type: 'success', text: 'Brouillon créé avec succès !' });
      }
      setShowForm(false);
      resetForm();
      chargerDemandes();
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: "Erreur lors de l'enregistrement de la demande." });
    } finally {
      setLoading(false);
    }
  };

  const handleSoumettre = async (numeroDfd) => {
    if (!window.confirm(`Voulez-vous vraiment soumettre la demande ${numeroDfd} ?`)) return;

    setActionLoading(true);
    try {
      await demandeService.soumettreDemande(numeroDfd);
      chargerDemandes();
      if (selectedDemande && selectedDemande.numeroDfd === numeroDfd) {
        handleVoirDetails(numeroDfd);
      }
    } catch (err) {
      console.error(err);
      alert("Erreur lors de la soumission de la demande.");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h2 style={styles.mainTitle}>Gestion des demandes</h2>
          <span style={styles.breadcrumb}>Accueil &gt; Gestion des demandes</span>
        </div>
        <button style={styles.btnPrimaryHeader} onClick={handleToggleForm}>
          <Plus size={18} /> {showForm ? 'Fermer' : '+ Ajouter'}
        </button>
      </div>

      {message && (
        <div style={message.type === 'success' ? styles.alertSuccess : styles.alertError}>
          {message.text}
        </div>
      )}

      {/* Barre de Recherche (Paramètres de Recherche) */}
      <div style={styles.searchCard}>
        <h3 style={styles.searchCardTitle}>Paramètres de recherche</h3>
        <form onSubmit={handleSearch}>
          <div style={styles.searchGrid}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>N° DFD</label>
              <input
                type="text"
                placeholder="Ex: 2020300..."
                value={searchParams.numeroDfd}
                onChange={(e) => setSearchParams({ ...searchParams, numeroDfd: e.target.value })}
                style={styles.input}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Catégorie</label>
              <select
                value={searchParams.categorie}
                onChange={(e) => setSearchParams({ ...searchParams, categorie: e.target.value })}
                style={styles.select}
              >
                <option value="">Toutes les catégories</option>
                <option value="CONTIGENT">CONTIGENT</option>
                <option value="Maroc-Sénégal">Maroc-Sénégal</option>
                <option value="Maroc-Algérie">Maroc-Algérie</option>
                <option value="MAROC-LIGUE ARABE">MAROC-LIGUE ARABE</option>
                <option value="MAROC-IRAQUE">MAROC-IRAQUE</option>
                <option value="Industrielle">Industrielle</option>
              </select>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>État</label>
              <select
                value={searchParams.etat}
                onChange={(e) => setSearchParams({ ...searchParams, etat: e.target.value })}
                style={styles.select}
              >
                <option value="">Tous les états</option>
                <option value="NOUVEAU">Nouveau</option>
                <option value="SOUMISE_MCE">Soumise pour visa MCE</option>
                <option value="VALIDE">Validé</option>
              </select>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Du</label>
              <input
                type="datetime-local"
                value={searchParams.dateDu}
                onChange={(e) => setSearchParams({ ...searchParams, dateDu: e.target.value })}
                style={styles.input}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Au</label>
              <input
                type="datetime-local"
                value={searchParams.dateAu}
                onChange={(e) => setSearchParams({ ...searchParams, dateAu: e.target.value })}
                style={styles.input}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Nomenclature douanière</label>
              <div style={styles.inputIconWrapper}>
                <input
                  type="text"
                  placeholder="Code SH..."
                  value={searchParams.nomenclatureDouaniere}
                  onChange={(e) => setSearchParams({ ...searchParams, nomenclatureDouaniere: e.target.value })}
                  style={styles.input}
                />
                <Search size={16} style={styles.searchIconInside} />
              </div>
            </div>
          </div>

          <div style={styles.searchActions}>
            <button type="button" onClick={handleResetSearch} style={styles.btnReset}>
              <RotateCcw size={16} /> Effacer
            </button>
            <button type="submit" style={styles.btnSearch}>
              <Search size={16} /> Rechercher
            </button>
          </div>
        </form>
      </div>

      {/* Formulaire de création / édition */}
      {showForm && (
        <form style={styles.formCard} onSubmit={handleSubmitBrouillon}>
          <h3 style={styles.formTitle}>
            {editingNumeroDfd ? `Modifier le brouillon (${editingNumeroDfd})` : 'Créer une demande (Brouillon)'}
          </h3>

          <div style={styles.grid}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Catégorie *</label>
              <input
                type="text"
                placeholder="Ex: Industrielle"
                value={formData.categorie}
                onChange={(e) => setFormData({ ...formData, categorie: e.target.value })}
                required
                style={styles.input}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Bureau Douanier *</label>
              <input
                type="text"
                placeholder="Ex: Tanger Med"
                value={formData.bureauDouanier}
                onChange={(e) => setFormData({ ...formData, bureauDouanier: e.target.value })}
                required
                style={styles.input}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Expéditeur</label>
              <input
                type="text"
                placeholder="Nom de l'expéditeur"
                value={formData.expediteur}
                onChange={(e) => setFormData({ ...formData, expediteur: e.target.value })}
                style={styles.input}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Adresse Expéditeur</label>
              <input
                type="text"
                placeholder="Adresse complète"
                value={formData.adresseExpediteur}
                onChange={(e) => setFormData({ ...formData, adresseExpediteur: e.target.value })}
                style={styles.input}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Devise</label>
              <input
                type="text"
                placeholder="ex: MAD, EUR, USD"
                value={formData.devise}
                onChange={(e) => setFormData({ ...formData, devise: e.target.value })}
                style={styles.input}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>N° Titre de Change</label>
              <input
                type="text"
                placeholder="Référence titre de change"
                value={formData.numeroTitreDeChange}
                onChange={(e) => setFormData({ ...formData, numeroTitreDeChange: e.target.value })}
                style={styles.input}
              />
            </div>
          </div>

          {/* Section Marchandises */}
          <div style={styles.sectionBlock}>
            <h4 style={styles.sectionTitle}><Package size={18} /> Ajout de Marchandise</h4>
            <div style={styles.grid}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Nomenclature Douanière</label>
                <input
                  type="text"
                  placeholder="Code SH"
                  value={marchandise.nomenclatureDouniere}
                  onChange={(e) => setMarchandise({ ...marchandise, nomenclatureDouniere: e.target.value })}
                  style={styles.input}
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Désignation Commerciale</label>
                <input
                  type="text"
                  placeholder="Nom du produit"
                  value={marchandise.designationCommerciale}
                  onChange={(e) => setMarchandise({ ...marchandise, designationCommerciale: e.target.value })}
                  style={styles.input}
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Poids Net (KG)</label>
                <input
                  type="number"
                  placeholder="Ex: 1500"
                  value={marchandise.poidsNet}
                  onChange={(e) => setMarchandise({ ...marchandise, poidsNet: e.target.value })}
                  style={styles.input}
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Montant FOB</label>
                <input
                  type="text"
                  placeholder="Valeur FOB"
                  value={marchandise.montantFob}
                  onChange={(e) => setMarchandise({ ...marchandise, montantFob: e.target.value })}
                  style={styles.input}
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Pays de Provenance</label>
                <select
                  value={marchandise.paysProvenance}
                  onChange={(e) => setMarchandise({ ...marchandise, paysProvenance: e.target.value })}
                  style={styles.select}
                >
                  {PAYS_LIST.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Pays d'Origine</label>
                <select
                  value={marchandise.paysOrigine}
                  onChange={(e) => setMarchandise({ ...marchandise, paysOrigine: e.target.value })}
                  style={styles.select}
                >
                  {PAYS_LIST.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
            </div>

            <button type="button" onClick={handleAddMarchandise} style={{ ...styles.btnAdd, marginTop: '1rem' }}>
              + Ajouter la marchandise
            </button>

            {formData.marchandises.length > 0 && (
              <ul style={styles.itemList}>
                {formData.marchandises.map((m, idx) => (
                  <li key={idx} style={styles.itemRow}>
                    <span>
                      <strong>{m.designationCommerciale}</strong> ({m.poidsNet} KG) - {m.montantFob} {formData.devise} [Origine: {m.paysOrigine}]
                    </span>
                    <button type="button" style={styles.btnDeleteIcon} onClick={() => handleRemoveMarchandise(idx)}>
                      <Trash2 size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Section Documents */}
          <div style={styles.sectionBlock}>
            <h4 style={styles.sectionTitle}><Paperclip size={18} /> Documents Joints</h4>
            <div style={styles.grid}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Nom du Fichier</label>
                <input
                  type="text"
                  placeholder="ex: Facture_2026.pdf"
                  value={doc.nomFichier}
                  onChange={(e) => setDoc({ ...doc, nomFichier: e.target.value })}
                  style={styles.input}
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Type de Document</label>
                <input
                  type="text"
                  placeholder="ex: Facture, Certificat, BL..."
                  value={doc.typeDocument}
                  onChange={(e) => setDoc({ ...doc, typeDocument: e.target.value })}
                  style={styles.input}
                />
              </div>
            </div>

            <button type="button" onClick={handleAddDocument} style={{ ...styles.btnAdd, marginTop: '1rem' }}>
              + Ajouter le document
            </button>

            {formData.documents.length > 0 && (
              <ul style={styles.itemList}>
                {formData.documents.map((d, idx) => (
                  <li key={idx} style={styles.itemRow}>
                    <span><strong>{d.nomFichier}</strong> ({d.typeDocument})</span>
                    <button type="button" style={styles.btnDeleteIcon} onClick={() => handleRemoveDocument(idx)}>
                      <Trash2 size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
            <button type="submit" style={styles.btnPrimary} disabled={loading}>
              {loading ? 'Enregistrement...' : editingNumeroDfd ? 'Mettre à jour le Brouillon' : 'Enregistrer le Brouillon'}
            </button>
            {editingNumeroDfd && (
              <button type="button" style={styles.btnSecondary} onClick={resetForm}>
                Annuler l'édition
              </button>
            )}
          </div>
        </form>
      )}

      {/* Tableau Liste des demandes */}
      <div style={styles.tableCard}>
        <div style={styles.tableCardHeader}>
          <h3 style={styles.tableCardTitle}>Liste des demandes</h3>
        </div>
        <table style={styles.table}>
          <thead>
            <tr style={styles.tableHeaderRow}>
              <th style={styles.th}>N°</th>
              <th style={styles.th}>Catégorie</th>
              <th style={styles.th}>Date création</th>
              <th style={styles.th}>Bureau douanier</th>
              <th style={styles.th}>Marchandise</th>
              <th style={styles.th}>Etat</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {!Array.isArray(demandesFiltrees) || demandesFiltrees.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '1.5rem', color: '#64748b' }}>
                  Aucune demande trouvée.
                </td>
              </tr>
            ) : (
              demandesFiltrees.map((item) => (
                <tr key={item.numeroDfd} style={styles.tableRow}>
                  <td style={styles.td}><strong>{item.numeroDfd}</strong></td>
                  <td style={styles.td}>{item.categorie}</td>
                  <td style={styles.td}>{item.dateCreation ? new Date(item.dateCreation).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : '-'}</td>
                  <td style={styles.td}>{item.bureauDouanier}</td>
                  <td style={styles.td}>
                    {item.marchandises && item.marchandises.length > 0
                      ? item.marchandises.map(m => m.designationCommerciale || m.nomenclatureDouniere).join(', ')
                      : '-'}
                  </td>
                  <td style={styles.td}>
                    <span style={getBadgeStyle(item.etat)}>
                      {item.etat === 'SOUMISE_MCE' ? 'Soumise pour visa MCE' : item.etat === 'NOUVEAU' ? 'Nouveau' : item.etat}
                    </span>
                  </td>
                  <td style={{ ...styles.td, ...styles.actions }}>
                    <button style={styles.btnIconView} onClick={() => handleVoirDetails(item.numeroDfd)}>
                      <Eye size={16} />
                    </button>
                    <button style={styles.btnIconPdf} disabled={pdfLoading} onClick={() => handleTelechargerPdf(item.numeroDfd)}>
                      <Download size={16} />
                    </button>

                    {item.etat === 'NOUVEAU' && (
                      <>
                        <button style={styles.btnIconEdit} onClick={() => handleEditDemande(item)}>
                          <Pencil size={16} />
                        </button>
                        <button style={styles.btnIconDelete} disabled={actionLoading} onClick={() => handleSupprimerDemande(item.numeroDfd)}>
                          <Trash2 size={16} />
                        </button>
                        <button style={styles.btnIconSubmit} disabled={actionLoading} onClick={() => handleSoumettre(item.numeroDfd)}>
                          <Send size={16} />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal de consultation */}
      {selectedDemande && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h3>Détail de la demande : {selectedDemande.numeroDfd}</h3>
              <button style={styles.btnClose} onClick={() => setSelectedDemande(null)}>
                <X size={20} />
              </button>
            </div>

            <div style={styles.modalBody}>
              <div style={styles.detailSection}>
                <h4>Général</h4>
                <div style={styles.grid2Col}>
                  <p><strong>Catégorie :</strong> {selectedDemande.categorie}</p>
                  <p><strong>Bureau Douanier :</strong> {selectedDemande.bureauDouanier}</p>
                  <p><strong>Expéditeur :</strong> {selectedDemande.expediteur || '-'}</p>
                  <p><strong>N° Titre de Change :</strong> {selectedDemande.numeroTitreDeChange || '-'}</p>
                  <p><strong>État :</strong> <span style={getBadgeStyle(selectedDemande.etat)}>{selectedDemande.etat}</span></p>
                  <p><strong>Date Création :</strong> {new Date(selectedDemande.dateCreation).toLocaleString()}</p>
                </div>
              </div>

              <div style={styles.detailSection}>
                <h4><Package size={16} /> Marchandises ({selectedDemande.marchandises?.length || 0})</h4>
                {selectedDemande.marchandises?.length > 0 ? (
                  <ul>
                    {selectedDemande.marchandises.map((m, i) => (
                      <li key={i}>{m.designationCommerciale} - {m.poidsNet} {m.unitePoids || 'KG'} - {m.montantFob} {selectedDemande.devise} (Origine: {m.paysOrigine})</li>
                    ))}
                  </ul>
                ) : <p style={styles.emptyText}>Aucune marchandise.</p>}
              </div>

              <div style={styles.detailSection}>
                <h4><Paperclip size={16} /> Documents ({selectedDemande.documents?.length || 0})</h4>
                {selectedDemande.documents?.length > 0 ? (
                  <ul>
                    {selectedDemande.documents.map((d, i) => (
                      <li key={i}>{d.nomFichier} ({d.typeDocument})</li>
                    ))}
                  </ul>
                ) : <p style={styles.emptyText}>Aucun document.</p>}
              </div>

              <div style={styles.detailSection}>
                <h4><Clock size={16} /> Historique</h4>
                {selectedDemande.historiques?.length > 0 ? (
                  <ul>
                    {selectedDemande.historiques.map((h, i) => (
                      <li key={i}>{new Date(h.dateAction).toLocaleString()} - {h.observation} [{h.etatAtteint}]</li>
                    ))}
                  </ul>
                ) : <p style={styles.emptyText}>Aucun historique.</p>}
              </div>
            </div>

            <div style={styles.modalFooter}>
              <button style={styles.btnIconPdf} disabled={pdfLoading} onClick={() => handleTelechargerPdf(selectedDemande.numeroDfd)}>
                <Download size={16} /> Imprimer / Télécharger PDF
              </button>
              {selectedDemande.etat === 'NOUVEAU' && (
                <>
                  <button style={styles.btnIconEdit} onClick={() => { setSelectedDemande(null); handleEditDemande(selectedDemande); }}>
                    <Pencil size={16} /> Modifier
                  </button>
                  <button style={styles.btnPrimary} disabled={actionLoading} onClick={() => handleSoumettre(selectedDemande.numeroDfd)}>
                    <Send size={16} /> Soumettre la demande
                  </button>
                </>
              )}
              <button style={styles.btnSecondary} onClick={() => setSelectedDemande(null)}>Fermer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Styles des Badges sous forme de Pilule (Style exact de votre interface)
const getBadgeStyle = (etat) => {
  const isSoumise = etat === 'SOUMISE_MCE';
  return {
    padding: '0.35rem 0.9rem',
    borderRadius: '20px',
    fontSize: '0.75rem',
    fontWeight: '700',
    display: 'inline-block',
    backgroundColor: isSoumise ? '#1d61ac' : '#1b2a4a',
    color: '#ffffff',
    textAlign: 'center'
  };
};

const styles = {
  container: { maxWidth: '1280px', margin: '0 auto', padding: '1.5rem', fontFamily: 'system-ui, -apple-system, sans-serif', color: '#1e293b' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  mainTitle: { margin: 0, fontSize: '1.6rem', color: '#1b2a4a', fontWeight: '800' },
  breadcrumb: { fontSize: '0.85rem', color: '#64748b' },
  btnPrimaryHeader: { backgroundColor: '#1b2a4a', color: '#fff', border: 'none', padding: '0.6rem 1.2rem', borderRadius: '6px', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' },

  // Card Paramètres de recherche
  searchCard: {
    backgroundColor: '#f1f3f6',
    border: '1px solid #dcdfe6',
    borderRadius: '8px',
    padding: '1.25rem 1.5rem',
    marginBottom: '1.5rem'
  },
  searchCardTitle: { margin: '0 0 1rem 0', color: '#1b2a4a', fontSize: '1.1rem', fontWeight: '700' },
  searchGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' },
  searchActions: { display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem' },

  btnSearch: { backgroundColor: '#1b2a4a', color: '#ffffff', border: 'none', padding: '0.5rem 1.25rem', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem' },
  btnReset: { backgroundColor: '#ffffff', color: '#1b2a4a', border: '1px solid #1b2a4a', padding: '0.5rem 1.25rem', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem' },

  inputIconWrapper: { position: 'relative', display: 'flex', alignItems: 'center' },
  searchIconInside: { position: 'absolute', right: '10px', color: '#64748b', pointerEvents: 'none' },

  // Cartes & Blocs Formulaire
  formCard: {
    backgroundColor: '#ffffff',
    padding: '2rem',
    borderRadius: '12px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    border: '1px solid #e2e8f0',
    marginBottom: '2rem'
  },
  formTitle: { margin: '0 0 1.5rem 0', color: '#0f172a', fontSize: '1.25rem', fontWeight: '600' },
  sectionBlock: { marginTop: '2rem', paddingTop: '1.5rem', borderTop: '2px dashed #e2e8f0' },
  sectionTitle: { color: '#334155', fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' },

  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.2rem' },
  grid2Col: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '0.3rem' },
  label: { fontSize: '0.85rem', fontWeight: '600', color: '#334155' },

  input: {
    padding: '0.55rem 0.75rem',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    fontSize: '0.9rem',
    color: '#0f172a',
    outline: 'none',
    boxSizing: 'border-box',
    width: '100%'
  },
  select: {
    padding: '0.55rem 0.75rem',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    fontSize: '0.9rem',
    color: '#0f172a',
    outline: 'none',
    cursor: 'pointer',
    width: '100%',
    boxSizing: 'border-box'
  },

  // Boutons secondaires & formulaire
  btnPrimary: { display: 'inline-flex', alignItems: 'center', gap: '0.5rem', backgroundColor: '#2563eb', color: '#fff', border: 'none', padding: '0.7rem 1.4rem', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem' },
  btnSecondary: { backgroundColor: '#ffffff', color: '#475569', border: '2px solid #cbd5e1', padding: '0.65rem 1.2rem', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' },
  btnAdd: { backgroundColor: '#f1f5f9', color: '#0f172a', border: '2px dashed #94a3b8', padding: '0.6rem 1.2rem', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', width: '100%' },

  btnIconSubmit: { display: 'inline-flex', alignItems: 'center', backgroundColor: '#16a34a', color: '#fff', border: 'none', padding: '0.4rem', borderRadius: '6px', cursor: 'pointer' },
  btnIconEdit: { display: 'inline-flex', alignItems: 'center', backgroundColor: '#d97706', color: '#fff', border: 'none', padding: '0.4rem', borderRadius: '6px', cursor: 'pointer' },
  btnIconDelete: { display: 'inline-flex', alignItems: 'center', backgroundColor: '#dc2626', color: '#fff', border: 'none', padding: '0.4rem', borderRadius: '6px', cursor: 'pointer' },
  btnIconView: { display: 'inline-flex', alignItems: 'center', backgroundColor: '#475569', color: '#fff', border: 'none', padding: '0.4rem', borderRadius: '6px', cursor: 'pointer' },
  btnIconPdf: { display: 'inline-flex', alignItems: 'center', backgroundColor: '#0284c7', color: '#fff', border: 'none', padding: '0.4rem', borderRadius: '6px', cursor: 'pointer' },
  btnDeleteIcon: { background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', padding: '0.2rem' },

  itemList: { marginTop: '1rem', paddingLeft: '0', listStyle: 'none' },
  itemRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 1rem', backgroundColor: '#f1f5f9', borderRadius: '6px', marginBottom: '0.5rem', border: '1px solid #e2e8f0' },

  // Tableau
  tableCard: { backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflow: 'hidden', border: '1px solid #e2e8f0' },
  tableCardHeader: { padding: '1rem 1.25rem', borderBottom: '1px solid #e2e8f0', backgroundColor: '#fafafa' },
  tableCardTitle: { margin: 0, color: '#1b2a4a', fontSize: '1.1rem', fontWeight: '700' },
  table: { width: '100%', borderCollapse: 'collapse', textAlign: 'left' },
  tableHeaderRow: { backgroundColor: '#ffffff', borderBottom: '2px solid #e2e8f0' },
  th: { padding: '0.85rem 1rem', fontSize: '0.85rem', color: '#1b2a4a', fontWeight: '700' },
  td: { padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9', color: '#334155', fontSize: '0.88rem' },
  tableRow: { transition: 'background-color 0.15s ease' },
  actions: { display: 'flex', gap: '0.3rem', alignItems: 'center' },

  // Alertes
  alertSuccess: { padding: '1rem', backgroundColor: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0', borderRadius: '8px', marginBottom: '1.5rem', fontWeight: '500' },
  alertError: { padding: '1rem', backgroundColor: '#fef2f2', color: '#991b1b', border: '1px solid #fecaca', borderRadius: '8px', marginBottom: '1.5rem', fontWeight: '500' },

  // Modal
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
  modalContent: { backgroundColor: '#fff', width: '90%', maxWidth: '750px', maxHeight: '85vh', borderRadius: '12px', overflowY: 'auto', display: 'flex', flexDirection: 'column', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' },
  modalHeader: { padding: '1.25rem 1.5rem', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  modalBody: { padding: '1.5rem', flex: 1 },
  modalFooter: { padding: '1rem 1.5rem', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', backgroundColor: '#f8fafc' },
  btnClose: { background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }
};

export default DemandeOperateur;