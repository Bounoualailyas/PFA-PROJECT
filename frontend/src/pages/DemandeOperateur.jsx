import React, { useState, useEffect } from 'react';
import { demandeService } from '../services/demandeService';
import {
  Plus, Send, Package, Paperclip, Eye, X, Clock, Trash2,
  Download, Pencil, Search, RotateCcw, FileText, CheckCircle2, AlertCircle
} from 'lucide-react';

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
          <h2 style={styles.mainTitle}>Gestion des Demandes de Franchise</h2>
          <span style={styles.breadcrumb}>Espace Opérateur &gt; Liste et Suivi</span>
        </div>
        <button style={styles.btnPrimaryHeader} onClick={handleToggleForm}>
          <Plus size={18} /> {showForm ? 'Fermer le Formulaire' : 'Nouvelle Demande'}
        </button>
      </div>

      {message && (
        <div style={message.type === 'success' ? styles.alertSuccess : styles.alertError}>
          {message.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Barre de Recherche */}
      <div style={styles.searchCard}>
        <h3 style={styles.searchCardTitle}>
          <Search size={18} style={{ color: '#1E3A8A' }} /> Filtres de recherche
        </h3>
        <form onSubmit={handleSearch}>
          <div style={styles.searchGrid}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>N° DFD</label>
              <input
                type="text"
                placeholder="Ex: DFD-12345..."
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
                <option value="NOUVEAU">Nouveau (Brouillon)</option>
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
              <input
                type="text"
                placeholder="Code SH..."
                value={searchParams.nomenclatureDouaniere}
                onChange={(e) => setSearchParams({ ...searchParams, nomenclatureDouaniere: e.target.value })}
                style={styles.input}
              />
            </div>
          </div>

          <div style={styles.searchActions}>
            <button type="button" onClick={handleResetSearch} style={styles.btnReset}>
              <RotateCcw size={16} /> Réinitialiser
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
            {editingNumeroDfd ? `Modification du brouillon (${editingNumeroDfd})` : 'Saisie d\'une nouvelle demande'}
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
                placeholder="Nom ou Raison sociale"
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
                placeholder="MAD, EUR, USD..."
                value={formData.devise}
                onChange={(e) => setFormData({ ...formData, devise: e.target.value })}
                style={styles.input}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>N° Titre de Change</label>
              <input
                type="text"
                placeholder="Référence bancaire"
                value={formData.numeroTitreDeChange}
                onChange={(e) => setFormData({ ...formData, numeroTitreDeChange: e.target.value })}
                style={styles.input}
              />
            </div>
          </div>

          {/* Section Marchandises */}
          <div style={styles.sectionBlock}>
            <h4 style={styles.sectionTitle}><Package size={18} /> Liste des marchandises</h4>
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
                  placeholder="Nom ou description"
                  value={marchandise.designationCommerciale}
                  onChange={(e) => setMarchandise({ ...marchandise, designationCommerciale: e.target.value })}
                  style={styles.input}
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Poids Net (KG)</label>
                <input
                  type="number"
                  placeholder="Ex: 1000"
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
                <label style={styles.label}>Pays Provenance</label>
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

            <button type="button" onClick={handleAddMarchandise} style={styles.btnAddItem}>
              + Ajouter la marchandise
            </button>

            {formData.marchandises.length > 0 && (
              <ul style={styles.itemList}>
                {formData.marchandises.map((m, idx) => (
                  <li key={idx} style={styles.itemRow}>
                    <span style={{ fontSize: '0.875rem' }}>
                      <strong>{m.designationCommerciale}</strong> | SH: {m.nomenclatureDouniere || '-'} | {m.poidsNet} KG - {m.montantFob} {formData.devise} (Origine: {m.paysOrigine})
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
            <h4 style={styles.sectionTitle}><Paperclip size={18} /> Pièces jointes</h4>
            <div style={styles.grid}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Nom du fichier</label>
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
                  placeholder="ex: Facture, Certificat..."
                  value={doc.typeDocument}
                  onChange={(e) => setDoc({ ...doc, typeDocument: e.target.value })}
                  style={styles.input}
                />
              </div>
            </div>

            <button type="button" onClick={handleAddDocument} style={styles.btnAddItem}>
              + Ajouter le document
            </button>

            {formData.documents.length > 0 && (
              <ul style={styles.itemList}>
                {formData.documents.map((d, idx) => (
                  <li key={idx} style={styles.itemRow}>
                    <span style={{ fontSize: '0.875rem' }}>
                      <strong>{d.nomFichier}</strong> ({d.typeDocument})
                    </span>
                    <button type="button" style={styles.btnDeleteIcon} onClick={() => handleRemoveDocument(idx)}>
                      <Trash2 size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', justifyContent: 'flex-end' }}>
            {editingNumeroDfd && (
              <button type="button" style={styles.btnSecondary} onClick={resetForm}>
                Annuler
              </button>
            )}
            <button type="submit" style={styles.btnPrimary} disabled={loading}>
              {loading ? 'Enregistrement...' : editingNumeroDfd ? 'Mettre à jour' : 'Enregistrer le Brouillon'}
            </button>
          </div>
        </form>
      )}

      {/* Tableau Liste des demandes */}
      <div style={styles.tableCard}>
        <div style={styles.tableCardHeader}>
          <h3 style={styles.tableCardTitle}>
            <FileText size={18} style={{ color: '#1E3A8A' }} /> Liste des demandes ({demandesFiltrees.length})
          </h3>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeaderRow}>
                <th style={styles.th}>N° DFD</th>
                <th style={styles.th}>Catégorie</th>
                <th style={styles.th}>Date Création</th>
                <th style={styles.th}>Bureau Douanier</th>
                <th style={styles.th}>Marchandises</th>
                <th style={styles.th}>État</th>
                <th style={{ ...styles.th, textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {!Array.isArray(demandesFiltrees) || demandesFiltrees.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: '#64748B', fontSize: '0.9rem' }}>
                    Aucune demande enregistrée ou ne correspond aux critères.
                  </td>
                </tr>
              ) : (
                demandesFiltrees.map((item) => (
                  <tr key={item.numeroDfd} style={styles.tableRow}>
                    <td style={styles.td}><strong style={{ color: '#1E3A8A' }}>{item.numeroDfd}</strong></td>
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
                    <td style={{ ...styles.td, ...styles.actionsCell }}>
                      <button title="Détails" style={styles.btnIconView} onClick={() => handleVoirDetails(item.numeroDfd)}>
                        <Eye size={16} />
                      </button>
                      <button title="Télécharger PDF" style={styles.btnIconPdf} disabled={pdfLoading} onClick={() => handleTelechargerPdf(item.numeroDfd)}>
                        <Download size={16} />
                      </button>

                      {item.etat === 'NOUVEAU' && (
                        <>
                          <button title="Modifier" style={styles.btnIconEdit} onClick={() => handleEditDemande(item)}>
                            <Pencil size={16} />
                          </button>
                          <button title="Supprimer" style={styles.btnIconDelete} disabled={actionLoading} onClick={() => handleSupprimerDemande(item.numeroDfd)}>
                            <Trash2 size={16} />
                          </button>
                          <button title="Soumettre" style={styles.btnIconSubmit} disabled={actionLoading} onClick={() => handleSoumettre(item.numeroDfd)}>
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
      </div>

      {/* Modal de consultation des détails */}
      {selectedDemande && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <div>
                <h3 style={styles.modalTitle}>Détail de la demande</h3>
                <span style={{ fontSize: '0.85rem', color: '#64748B' }}>Réf: {selectedDemande.numeroDfd}</span>
              </div>
              <button style={styles.btnClose} onClick={() => setSelectedDemande(null)}>
                <X size={20} />
              </button>
            </div>

            <div style={styles.modalBody}>
              <div style={styles.detailCard}>
                <h4 style={styles.detailCardTitle}>Informations Générales</h4>
                <div style={styles.grid2Col}>
                  <p style={styles.detailText}><strong>Catégorie :</strong> {selectedDemande.categorie}</p>
                  <p style={styles.detailText}><strong>Bureau Douanier :</strong> {selectedDemande.bureauDouanier}</p>
                  <p style={styles.detailText}><strong>Expéditeur :</strong> {selectedDemande.expediteur || '-'}</p>
                  <p style={styles.detailText}><strong>N° Titre de Change :</strong> {selectedDemande.numeroTitreDeChange || '-'}</p>
                  <p style={styles.detailText}>
                    <strong>État :</strong> <span style={getBadgeStyle(selectedDemande.etat)}>{selectedDemande.etat}</span>
                  </p>
                  <p style={styles.detailText}><strong>Date de création :</strong> {new Date(selectedDemande.dateCreation).toLocaleString()}</p>
                </div>
              </div>

              <div style={styles.detailCard}>
                <h4 style={styles.detailCardTitle}><Package size={16} /> Marchandises ({selectedDemande.marchandises?.length || 0})</h4>
                {selectedDemande.marchandises?.length > 0 ? (
                  <div style={styles.detailList}>
                    {selectedDemande.marchandises.map((m, i) => (
                      <div key={i} style={styles.detailListItem}>
                        <strong>{m.designationCommerciale}</strong> (Poids: {m.poidsNet} {m.unitePoids || 'KG'}) - {m.montantFob} {selectedDemande.devise} | Origine: {m.paysOrigine}
                      </div>
                    ))}
                  </div>
                ) : <p style={styles.emptyText}>Aucune marchandise associée.</p>}
              </div>

              <div style={styles.detailCard}>
                <h4 style={styles.detailCardTitle}><Paperclip size={16} /> Documents joints ({selectedDemande.documents?.length || 0})</h4>
                {selectedDemande.documents?.length > 0 ? (
                  <div style={styles.detailList}>
                    {selectedDemande.documents.map((d, i) => (
                      <div key={i} style={styles.detailListItem}>
                        <FileText size={14} style={{ marginRight: '6px', color: '#1E3A8A' }} />
                        <strong>{d.nomFichier}</strong> — Type: {d.typeDocument}
                      </div>
                    ))}
                  </div>
                ) : <p style={styles.emptyText}>Aucun document joint.</p>}
              </div>

              <div style={styles.detailCard}>
                <h4 style={styles.detailCardTitle}><Clock size={16} /> Historique du dossier</h4>
                {selectedDemande.historiques?.length > 0 ? (
                  <div style={styles.detailList}>
                    {selectedDemande.historiques.map((h, i) => (
                      <div key={i} style={styles.detailListItem}>
                        <span style={{ fontSize: '0.75rem', color: '#64748B', display: 'block' }}>{new Date(h.dateAction).toLocaleString()}</span>
                        <span>{h.observation} <strong>[{h.etatAtteint}]</strong></span>
                      </div>
                    ))}
                  </div>
                ) : <p style={styles.emptyText}>Aucun historique enregistré.</p>}
              </div>
            </div>

            <div style={styles.modalFooter}>
              <button style={styles.btnPdfDownload} disabled={pdfLoading} onClick={() => handleTelechargerPdf(selectedDemande.numeroDfd)}>
                <Download size={16} /> Exporter en PDF
              </button>

              {selectedDemande.etat === 'NOUVEAU' && (
                <>
                  <button style={styles.btnSecondary} onClick={() => { setSelectedDemande(null); handleEditDemande(selectedDemande); }}>
                    <Pencil size={16} /> Modifier
                  </button>
                  <button style={styles.btnPrimary} disabled={actionLoading} onClick={() => handleSoumettre(selectedDemande.numeroDfd)}>
                    <Send size={16} /> Soumettre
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

// Fonction dynamique de badge d'état
const getBadgeStyle = (etat) => {
  const isSoumise = etat === 'SOUMISE_MCE';
  const isValide = etat === 'VALIDE';

  let bg = '#F1F5F9';
  let color = '#475569';
  let border = '#CBD5E1';

  if (isSoumise) {
    bg = '#FEF3C7';
    color = '#92400E';
    border = '#FCD34D';
  } else if (isValide) {
    bg = '#D1FAE5';
    color = '#065F46';
    border = '#6EE7B7';
  } else if (etat === 'NOUVEAU') {
    bg = '#EFF6FF';
    color = '#1E40AF';
    border = '#BFDBFE';
  }

  return {
    padding: '0.3rem 0.8rem',
    borderRadius: '20px',
    fontSize: '0.75rem',
    fontWeight: '600',
    display: 'inline-block',
    backgroundColor: bg,
    color: color,
    border: `1px solid ${border}`
  };
};

// =========================================================================
// ARCHITECTURE DES STYLES CSS-IN-JS COMPLÈTE & PROFESSIONNELLE
// =========================================================================
const styles = {
  container: {
    padding: '2rem',
    backgroundColor: '#F8FAFC',
    minHeight: '100vh',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    color: '#1E293B'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem'
  },
  mainTitle: {
    fontSize: '1.6rem',
    fontWeight: '700',
    color: '#0F172A',
    margin: 0
  },
  breadcrumb: {
    fontSize: '0.85rem',
    color: '#64748B'
  },
  btnPrimaryHeader: {
    backgroundColor: '#1E3A8A',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.6rem 1.2rem',
    fontSize: '0.875rem',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    boxShadow: '0 2px 4px rgba(30, 58, 138, 0.2)',
    transition: 'all 0.2s'
  },
  alertSuccess: {
    padding: '0.85rem 1.2rem',
    backgroundColor: '#ECFDF5',
    color: '#065F46',
    border: '1px solid #A7F3D0',
    borderRadius: '8px',
    marginBottom: '1.5rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
    fontSize: '0.875rem'
  },
  alertError: {
    padding: '0.85rem 1.2rem',
    backgroundColor: '#FEF2F2',
    color: '#991B1B',
    border: '1px solid #FECACA',
    borderRadius: '8px',
    marginBottom: '1.5rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
    fontSize: '0.875rem'
  },
  searchCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    padding: '1.25rem 1.5rem',
    marginBottom: '1.5rem',
    border: '1px solid #E2E8F0',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
  },
  searchCardTitle: {
    fontSize: '1rem',
    fontWeight: '600',
    marginBottom: '1rem',
    color: '#1E293B',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem'
  },
  searchGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '1rem'
  },
  searchActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '0.75rem',
    marginTop: '1.25rem'
  },
  btnReset: {
    backgroundColor: '#F1F5F9',
    color: '#475569',
    border: '1px solid #CBD5E1',
    borderRadius: '6px',
    padding: '0.5rem 1rem',
    fontSize: '0.85rem',
    fontWeight: '500',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem'
  },
  btnSearch: {
    backgroundColor: '#1E3A8A',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '6px',
    padding: '0.5rem 1.25rem',
    fontSize: '0.85rem',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem'
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    padding: '1.5rem',
    marginBottom: '1.5rem',
    border: '1px solid #E2E8F0',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
  },
  formTitle: {
    fontSize: '1.1rem',
    fontWeight: '700',
    color: '#1E3A8A',
    marginBottom: '1.25rem',
    paddingBottom: '0.5rem',
    borderBottom: '2px solid #F1F5F9'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '1rem'
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.35rem'
  },
  label: {
    fontSize: '0.8rem',
    fontWeight: '600',
    color: '#475569'
  },
  input: {
    padding: '0.55rem 0.75rem',
    borderRadius: '6px',
    border: '1px solid #CBD5E1',
    fontSize: '0.875rem',
    outline: 'none',
    backgroundColor: '#FFFFFF'
  },
  select: {
    padding: '0.55rem 0.75rem',
    borderRadius: '6px',
    border: '1px solid #CBD5E1',
    fontSize: '0.875rem',
    outline: 'none',
    backgroundColor: '#FFFFFF'
  },
  sectionBlock: {
    marginTop: '1.5rem',
    padding: '1rem',
    backgroundColor: '#F8FAFC',
    borderRadius: '8px',
    border: '1px solid #E2E8F0'
  },
  sectionTitle: {
    fontSize: '0.95rem',
    fontWeight: '600',
    color: '#334155',
    marginBottom: '1rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem'
  },
  btnAddItem: {
    backgroundColor: '#2563EB',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '6px',
    padding: '0.45rem 0.9rem',
    fontSize: '0.8rem',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '1rem'
  },
  itemList: {
    listStyle: 'none',
    padding: 0,
    marginTop: '0.75rem'
  },
  itemRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0.5rem 0.75rem',
    backgroundColor: '#FFFFFF',
    borderRadius: '6px',
    border: '1px solid #E2E8F0',
    marginBottom: '0.5rem'
  },
  btnDeleteIcon: {
    background: 'none',
    border: 'none',
    color: '#EF4444',
    cursor: 'pointer',
    padding: '0.2rem'
  },
  btnPrimary: {
    backgroundColor: '#1E3A8A',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '6px',
    padding: '0.6rem 1.2rem',
    fontSize: '0.875rem',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem'
  },
  btnSecondary: {
    backgroundColor: '#F1F5F9',
    color: '#475569',
    border: '1px solid #CBD5E1',
    borderRadius: '6px',
    padding: '0.6rem 1.2rem',
    fontSize: '0.875rem',
    fontWeight: '500',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem'
  },
  tableCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    border: '1px solid #E2E8F0',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
    overflow: 'hidden'
  },
  tableCardHeader: {
    padding: '1rem 1.5rem',
    borderBottom: '1px solid #E2E8F0',
    backgroundColor: '#FFFFFF'
  },
  tableCardTitle: {
    fontSize: '1rem',
    fontWeight: '700',
    color: '#0F172A',
    margin: 0,
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
    fontSize: '0.875rem'
  },
  tableHeaderRow: {
    backgroundColor: '#F8FAFC',
    borderBottom: '1px solid #E2E8F0'
  },
  th: {
    padding: '0.85rem 1rem',
    color: '#475569',
    fontWeight: '600',
    fontSize: '0.8rem',
    textTransform: 'uppercase',
    letterSpacing: '0.025em'
  },
  tableRow: {
    borderBottom: '1px solid #F1F5F9',
    transition: 'background-color 0.15s'
  },
  td: {
    padding: '0.85rem 1rem',
    verticalAlignment: 'middle'
  },
  actionsCell: {
    display: 'flex',
    gap: '0.4rem',
    justifyContent: 'center',
    alignItems: 'center'
  },
  btnIconView: {
    backgroundColor: '#EFF6FF',
    color: '#2563EB',
    border: 'none',
    borderRadius: '6px',
    padding: '0.4rem',
    cursor: 'pointer'
  },
  btnIconPdf: {
    backgroundColor: '#F1F5F9',
    color: '#475569',
    border: 'none',
    borderRadius: '6px',
    padding: '0.4rem',
    cursor: 'pointer'
  },
  btnIconEdit: {
    backgroundColor: '#FEF3C7',
    color: '#D97706',
    border: 'none',
    borderRadius: '6px',
    padding: '0.4rem',
    cursor: 'pointer'
  },
  btnIconDelete: {
    backgroundColor: '#FEE2E2',
    color: '#DC2626',
    border: 'none',
    borderRadius: '6px',
    padding: '0.4rem',
    cursor: 'pointer'
  },
  btnIconSubmit: {
    backgroundColor: '#D1FAE5',
    color: '#059669',
    border: 'none',
    borderRadius: '6px',
    padding: '0.4rem',
    cursor: 'pointer'
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    padding: '1rem'
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    width: '100%',
    maxWidth: '700px',
    maxHeight: '90vh',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
  },
  modalHeader: {
    padding: '1.25rem 1.5rem',
    borderBottom: '1px solid #E2E8F0',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  modalTitle: {
    fontSize: '1.1rem',
    fontWeight: '700',
    color: '#0F172A',
    margin: 0
  },
  btnClose: {
    background: 'none',
    border: 'none',
    color: '#64748B',
    cursor: 'pointer'
  },
  modalBody: {
    padding: '1.5rem',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem'
  },
  detailCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: '8px',
    padding: '1rem',
    border: '1px solid #E2E8F0'
  },
  detailCardTitle: {
    fontSize: '0.9rem',
    fontWeight: '700',
    color: '#1E3A8A',
    marginBottom: '0.75rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem'
  },
  grid2Col: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '0.75rem'
  },
  detailText: {
    fontSize: '0.85rem',
    margin: 0,
    color: '#334155'
  },
  detailList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem'
  },
  detailListItem: {
    fontSize: '0.825rem',
    backgroundColor: '#FFFFFF',
    padding: '0.5rem 0.75rem',
    borderRadius: '6px',
    border: '1px solid #E2E8F0'
  },
  emptyText: {
    fontSize: '0.825rem',
    color: '#94A3B8',
    fontStyle: 'italic',
    margin: 0
  },
  modalFooter: {
    padding: '1rem 1.5rem',
    borderTop: '1px solid #E2E8F0',
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '0.75rem',
    backgroundColor: '#F8FAFC',
    borderBottomLeftRadius: '12px',
    borderBottomRightRadius: '12px'
  },
  btnPdfDownload: {
    backgroundColor: '#0F172A',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '6px',
    padding: '0.5rem 1rem',
    fontSize: '0.85rem',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem'
  }
};

export default DemandeOperateur;