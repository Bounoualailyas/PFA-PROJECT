import React, { useState, useEffect } from 'react';
import { demandeService } from '../services/demandeService';
import { Plus, Send, Package, Paperclip, Eye, X, Clock, Trash2, Download, Pencil } from 'lucide-react';

const DemandeOperateur = () => {
  const [demandes, setDemandes] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [message, setMessage] = useState(null);

  // Mode Édition : null si création, contient le numeroDfd si modification
  const [editingNumeroDfd, setEditingNumeroDfd] = useState(null);

  // Modal de consultation
  const [selectedDemande, setSelectedDemande] = useState(null);

  // État initial du formulaire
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

  // État du formulaire principal
  const [formData, setFormData] = useState(initialFormState);

  // État pour la marchandise en cours de saisie
  const [marchandise, setMarchandise] = useState({
    nomenclatureDouniere: '',
    designationCommerciale: '',
    poidsNet: '',
    unitePoids: 'KG',
    quantiteNormalisee: '',
    uniteComplementaire: 'U',
    montantFob: '',
    montantFret: '',
    paysProvenance: '',
    paysOrigine: '',
    observation: ''
  });

  // État pour le document en cours de saisie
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

  // 1. Récupérer la liste des demandes
  const chargerDemandes = async () => {
    try {
      const response = await demandeService.getMesDemandes();
      if (Array.isArray(response.data)) {
        setDemandes(response.data);
      } else if (Array.isArray(response.data?.content)) {
        setDemandes(response.data.content);
      } else {
        setDemandes([]);
      }
    } catch (err) {
      console.error("Erreur lors du chargement des demandes :", err);
      setDemandes([]);
    }
  };

  // Réinitialiser le formulaire
  const resetForm = () => {
    setFormData(initialFormState);
    setEditingNumeroDfd(null);
  };

  // Basculer l'affichage du formulaire
  const handleToggleForm = () => {
    if (showForm) {
      resetForm();
    }
    setShowForm(!showForm);
  };

  // 2. Consulter les détails d'une demande
  const handleVoirDetails = async (numeroDfd) => {
    try {
      const response = await demandeService.getDemandeDetail(numeroDfd);
      setSelectedDemande(response.data);
    } catch (err) {
      console.error("Erreur lors de la récupération des détails :", err);
      alert("Impossible de charger les détails.");
    }
  };

  // 3. Télécharger le PDF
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

  // 4. Préparer la modification d'un brouillon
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

  // 5. Supprimer un brouillon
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

  // 6. Gestion des Marchandises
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
      paysProvenance: '',
      paysOrigine: '',
      observation: ''
    });
  };

  const handleRemoveMarchandise = (index) => {
    setFormData({
      ...formData,
      marchandises: formData.marchandises.filter((_, i) => i !== index)
    });
  };

  // 7. Gestion des Documents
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

  // 8. Enregistrer (Créer ou Modifier le Brouillon)
  const handleSubmitBrouillon = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      if (editingNumeroDfd) {
        // Mode Édition
        await demandeService.modifierDemande(editingNumeroDfd, formData);
        setMessage({ type: 'success', text: 'Brouillon mis à jour avec succès !' });
      } else {
        // Mode Création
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

  // 9. Soumettre la demande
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
      <div style={styles.header}>
        <h2>Espace Opérateur - Demandes de Franchise</h2>
        <button style={styles.btnPrimary} onClick={handleToggleForm}>
          <Plus size={18} /> {showForm ? 'Fermer le formulaire' : 'Nouvelle Demande'}
        </button>
      </div>

      {message && (
        <div style={message.type === 'success' ? styles.alertSuccess : styles.alertError}>
          {message.text}
        </div>
      )}

      {/* Formulaire de création / édition */}
      {showForm && (
        <form style={styles.formCard} onSubmit={handleSubmitBrouillon}>
          <h3>{editingNumeroDfd ? `Modifier le brouillon (${editingNumeroDfd})` : 'Créer une demande (Brouillon)'}</h3>

          <div style={styles.grid}>
            <input
              type="text"
              placeholder="Catégorie"
              value={formData.categorie}
              onChange={(e) => setFormData({ ...formData, categorie: e.target.value })}
              required
              style={styles.input}
            />
            <input
              type="text"
              placeholder="Bureau Douanier"
              value={formData.bureauDouanier}
              onChange={(e) => setFormData({ ...formData, bureauDouanier: e.target.value })}
              required
              style={styles.input}
            />
            <input
              type="text"
              placeholder="Expéditeur"
              value={formData.expediteur}
              onChange={(e) => setFormData({ ...formData, expediteur: e.target.value })}
              style={styles.input}
            />
            <input
              type="text"
              placeholder="Adresse Expéditeur"
              value={formData.adresseExpediteur}
              onChange={(e) => setFormData({ ...formData, adresseExpediteur: e.target.value })}
              style={styles.input}
            />
            <input
              type="text"
              placeholder="Devise (ex: MAD, EUR)"
              value={formData.devise}
              onChange={(e) => setFormData({ ...formData, devise: e.target.value })}
              style={styles.input}
            />
            <input
              type="text"
              placeholder="N° Titre de Change"
              value={formData.numeroTitreDeChange}
              onChange={(e) => setFormData({ ...formData, numeroTitreDeChange: e.target.value })}
              style={styles.input}
            />
          </div>

          {/* Section Marchandises */}
          <div style={styles.sectionBlock}>
            <h4><Package size={18} /> Marchandises</h4>
            <div style={styles.grid}>
              <input
                type="text"
                placeholder="Nomenclature Douanière"
                value={marchandise.nomenclatureDouniere}
                onChange={(e) => setMarchandise({ ...marchandise, nomenclatureDouniere: e.target.value })}
                style={styles.input}
              />
              <input
                type="text"
                placeholder="Désignation Commerciale"
                value={marchandise.designationCommerciale}
                onChange={(e) => setMarchandise({ ...marchandise, designationCommerciale: e.target.value })}
                style={styles.input}
              />
              <input
                type="number"
                placeholder="Poids Net"
                value={marchandise.poidsNet}
                onChange={(e) => setMarchandise({ ...marchandise, poidsNet: e.target.value })}
                style={styles.input}
              />
              <input
                type="text"
                placeholder="Montant FOB"
                value={marchandise.montantFob}
                onChange={(e) => setMarchandise({ ...marchandise, montantFob: e.target.value })}
                style={styles.input}
              />
              <input
                type="text"
                placeholder="Pays Origine"
                value={marchandise.paysOrigine}
                onChange={(e) => setMarchandise({ ...marchandise, paysOrigine: e.target.value })}
                style={styles.input}
              />
            </div>

            <button type="button" onClick={handleAddMarchandise} style={{ ...styles.btnSecondary, marginTop: '0.8rem' }}>
              + Ajouter la marchandise
            </button>

            {formData.marchandises.length > 0 && (
              <ul style={styles.itemList}>
                {formData.marchandises.map((m, idx) => (
                  <li key={idx} style={styles.itemRow}>
                    <span>
                      <strong>{m.designationCommerciale}</strong> ({m.poidsNet} KG) - {m.montantFob} {formData.devise}
                    </span>
                    <button type="button" style={styles.btnDeleteIcon} onClick={() => handleRemoveMarchandise(idx)}>
                      <Trash2 size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Section Documents */}
          <div style={styles.sectionBlock}>
            <h4><Paperclip size={18} /> Documents</h4>
            <div style={styles.grid}>
              <input
                type="text"
                placeholder="Nom du Fichier"
                value={doc.nomFichier}
                onChange={(e) => setDoc({ ...doc, nomFichier: e.target.value })}
                style={styles.input}
              />
              <input
                type="text"
                placeholder="Type de document (Facture, BL...)"
                value={doc.typeDocument}
                onChange={(e) => setDoc({ ...doc, typeDocument: e.target.value })}
                style={styles.input}
              />
            </div>
            <button type="button" onClick={handleAddDocument} style={{ ...styles.btnSecondary, marginTop: '0.5rem' }}>
              + Ajouter le document
            </button>

            {formData.documents.length > 0 && (
              <ul style={styles.itemList}>
                {formData.documents.map((d, idx) => (
                  <li key={idx} style={styles.itemRow}>
                    <span>{d.nomFichier} ({d.typeDocument})</span>
                    <button type="button" style={styles.btnDeleteIcon} onClick={() => handleRemoveDocument(idx)}>
                      <Trash2 size={14} />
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

      {/* Tableau des Demandes */}
      <div style={styles.tableCard}>
        <table style={styles.table}>
          <thead>
            <tr style={styles.tableHeaderRow}>
              <th style={styles.th}>N° DFD</th>
              <th style={styles.th}>Catégorie</th>
              <th style={styles.th}>Bureau Douanier</th>
              <th style={styles.th}>Date Création</th>
              <th style={styles.th}>État</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {!Array.isArray(demandes) || demandes.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '1.5rem', color: '#64748b' }}>
                  Aucune demande disponible.
                </td>
              </tr>
            ) : (
              demandes.map((item) => (
                <tr key={item.numeroDfd} style={styles.tableRow}>
                  <td style={styles.td}><strong>{item.numeroDfd}</strong></td>
                  <td style={styles.td}>{item.categorie}</td>
                  <td style={styles.td}>{item.bureauDouanier}</td>
                  <td style={styles.td}>{item.dateCreation ? new Date(item.dateCreation).toLocaleDateString() : '-'}</td>
                  <td style={styles.td}>
                    <span style={getBadgeStyle(item.etat)}>{item.etat}</span>
                  </td>
                  <td style={{ ...styles.td, ...styles.actions }}>
                    <button style={styles.btnIconView} onClick={() => handleVoirDetails(item.numeroDfd)}>
                      <Eye size={16} /> Détails
                    </button>
                    <button style={styles.btnIconPdf} disabled={pdfLoading} onClick={() => handleTelechargerPdf(item.numeroDfd)}>
                      <Download size={16} /> PDF
                    </button>

                    {/* Actions disponibles uniquement si l'état est NOUVEAU */}
                    {item.etat === 'NOUVEAU' && (
                      <>
                        <button style={styles.btnIconEdit} onClick={() => handleEditDemande(item)}>
                          <Pencil size={16} /> Modifier
                        </button>
                        <button style={styles.btnIconDelete} disabled={actionLoading} onClick={() => handleSupprimerDemande(item.numeroDfd)}>
                          <Trash2 size={16} /> Supprimer
                        </button>
                        <button style={styles.btnIconSubmit} disabled={actionLoading} onClick={() => handleSoumettre(item.numeroDfd)}>
                          <Send size={16} /> Soumettre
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
                      <li key={i}>{m.designationCommerciale} - {m.poidsNet} {m.unitePoids || 'KG'} - {m.montantFob} {selectedDemande.devise}</li>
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

// Application des styles en JS
const getBadgeStyle = (etat) => ({
  padding: '0.25rem 0.6rem',
  borderRadius: '12px',
  fontSize: '0.75rem',
  fontWeight: 'bold',
  backgroundColor: etat === 'NOUVEAU' ? '#fef3c7' : etat === 'SOUMISE_MCE' ? '#e0f2fe' : '#dcfce7',
  color: etat === 'NOUVEAU' ? '#d97706' : etat === 'SOUMISE_MCE' ? '#0284c7' : '#15803d'
});

const styles = {
  container: { maxWidth: '1200px', margin: '0 auto', padding: '1rem' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  btnPrimary: { display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: '#0284c7', color: '#fff', border: 'none', padding: '0.6rem 1.2rem', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  btnSecondary: { backgroundColor: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer' },
  btnIconSubmit: { display: 'flex', alignItems: 'center', gap: '0.3rem', backgroundColor: '#16a34a', color: '#fff', border: 'none', padding: '0.4rem 0.8rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' },
  btnIconEdit: { display: 'flex', alignItems: 'center', gap: '0.3rem', backgroundColor: '#eab308', color: '#fff', border: 'none', padding: '0.4rem 0.8rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' },
  btnIconDelete: { display: 'flex', alignItems: 'center', gap: '0.3rem', backgroundColor: '#ef4444', color: '#fff', border: 'none', padding: '0.4rem 0.8rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' },
  btnIconView: { display: 'flex', alignItems: 'center', gap: '0.3rem', backgroundColor: '#64748b', color: '#fff', border: 'none', padding: '0.4rem 0.8rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' },
  btnIconPdf: { display: 'flex', alignItems: 'center', gap: '0.3rem', backgroundColor: '#d97706', color: '#fff', border: 'none', padding: '0.4rem 0.8rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' },
  btnDeleteIcon: { background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.2rem' },
  formCard: { backgroundColor: '#fff', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', marginBottom: '2rem' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginTop: '1rem' },
  grid2Col: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' },
  input: { padding: '0.5rem', borderRadius: '4px', border: '1px solid #cbd5e1', width: '100%', boxSizing: 'border-box' },
  sectionBlock: { marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' },
  itemList: { marginTop: '0.5rem', paddingLeft: '0', listStyle: 'none' },
  itemRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.4rem 0.8rem', backgroundColor: '#f8fafc', borderRadius: '4px', marginBottom: '0.4rem' },
  tableCard: { backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflow: 'hidden' },
  table: { width: '100%', borderCollapse: 'collapse', textAlign: 'left' },
  tableHeaderRow: { backgroundColor: '#f1f5f9', borderBottom: '1px solid #cbd5e1' },
  th: { padding: '0.8rem 1rem', fontSize: '0.85rem', color: '#475569', fontWeight: 'bold' },
  td: { padding: '0.8rem 1rem', borderBottom: '1px solid #f1f5f9' },
  actions: { display: 'flex', gap: '0.4rem', flexWrap: 'wrap' },
  alertSuccess: { padding: '0.8rem', backgroundColor: '#dcfce7', color: '#15803d', borderRadius: '6px', marginBottom: '1rem' },
  alertError: { padding: '0.8rem', backgroundColor: '#fee2e2', color: '#b91c1c', borderRadius: '6px', marginBottom: '1rem' },
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
  modalContent: { backgroundColor: '#fff', width: '90%', maxWidth: '700px', maxHeight: '90vh', borderRadius: '8px', overflowY: 'auto', display: 'flex', flexDirection: 'column' },
  modalHeader: { padding: '1rem 1.5rem', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  modalBody: { padding: '1.5rem', flex: 1 },
  modalFooter: { padding: '1rem 1.5rem', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' },
  btnClose: { background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' },
  detailSection: { marginBottom: '1.5rem' },
  emptyText: { color: '#94a3b8', fontSize: '0.875rem' }
};

export default DemandeOperateur;