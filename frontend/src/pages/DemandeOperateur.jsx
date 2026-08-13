import React, { useState, useEffect } from 'react';
import { demandeService } from '../services/demandeService';
import { Plus, Send, Package, Paperclip, Eye, X, Clock, Trash2, Download, Layers } from 'lucide-react';

const DemandeOperateur = () => {
  const [demandes, setDemandes] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [message, setMessage] = useState(null);

  // Modal de consultation
  const [selectedDemande, setSelectedDemande] = useState(null);

  // État du formulaire principal
  const [formData, setFormData] = useState({
    categorie: '',
    bureauDouanier: '',
    expediteur: '',
    adresseExpediteur: '',
    devise: 'MAD',
    numeroTitreDeChange: '',
    marchandises: [],
    documents: []
  });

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
    observation: '',
    marchandiseImputees: []
  });

  // État pour la marchandise imputée en cours de saisie
  const [imputee, setImputee] = useState({
    montantImputation: '',
    quantite: '',
    devise: 'MAD',
    numeroDum: ''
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

  // 1. OPERATION: Récupérer les demandes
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

  // 2. OPERATION: Voir les détails d'une demande
  const handleVoirDetails = async (numeroDfd) => {
    try {
      const response = await demandeService.getDemandeDetail(numeroDfd);
      setSelectedDemande(response.data);
    } catch (err) {
      console.error("Erreur lors de la récupération des détails :", err);
      alert("Impossible de charger les détails.");
    }
  };

  // 3. OPERATION: Télécharger le PDF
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

  // Ajout/Suppression d'imputations au sein de la marchandise en cours
  const handleAddImputation = () => {
    if (!imputee.numeroDum || !imputee.montantImputation) return;
    setMarchandise({
      ...marchandise,
      marchandiseImputees: [...marchandise.marchandiseImputees, { ...imputee }]
    });
    setImputee({
      montantImputation: '',
      quantite: '',
      devise: 'MAD',
      numeroDum: ''
    });
  };

  const handleRemoveImputation = (index) => {
    setMarchandise({
      ...marchandise,
      marchandiseImputees: marchandise.marchandiseImputees.filter((_, i) => i !== index)
    });
  };

  // Ajout/Suppression globale des marchandises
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
      observation: '',
      marchandiseImputees: []
    });
  };

  const handleRemoveMarchandise = (index) => {
    setFormData({
      ...formData,
      marchandises: formData.marchandises.filter((_, i) => i !== index)
    });
  };

  // Ajout/Suppression des documents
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

  // 4. OPERATION: Créer le brouillon
  const handleSubmitBrouillon = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      await demandeService.creerDemande(formData);
      setMessage({ type: 'success', text: 'Brouillon créé avec succès !' });
      setShowForm(false);
      setFormData({
        categorie: '',
        bureauDouanier: '',
        expediteur: '',
        adresseExpediteur: '',
        devise: 'MAD',
        numeroTitreDeChange: '',
        marchandises: [],
        documents: []
      });
      chargerDemandes();
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Erreur lors de la création de la demande.' });
    } finally {
      setLoading(false);
    }
  };

  // 5. OPERATION: Soumettre la demande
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
        <button style={styles.btnPrimary} onClick={() => setShowForm(!showForm)}>
          <Plus size={18} /> {showForm ? 'Fermer le formulaire' : 'Nouvelle Demande'}
        </button>
      </div>

      {message && (
        <div style={message.type === 'success' ? styles.alertSuccess : styles.alertError}>
          {message.text}
        </div>
      )}

      {/* Formulaire de création */}
      {showForm && (
        <form style={styles.formCard} onSubmit={handleSubmitBrouillon}>
          <h3>Créer une demande (Brouillon)</h3>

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

            {/* Sous-section Imputations pour la marchandise courante */}
            <div style={styles.imputationBlock}>
              <h5 style={styles.subTitle}><Layers size={14} /> Imputations pour cette marchandise</h5>
              <div style={styles.subGrid}>
                <input
                  type="text"
                  placeholder="N° DUM"
                  value={imputee.numeroDum}
                  onChange={(e) => setImputee({ ...imputee, numeroDum: e.target.value })}
                  style={styles.inputSmall}
                />
                <input
                  type="number"
                  placeholder="Montant Imputation"
                  value={imputee.montantImputation}
                  onChange={(e) => setImputee({ ...imputee, montantImputation: e.target.value })}
                  style={styles.inputSmall}
                />
                <input
                  type="number"
                  placeholder="Quantité"
                  value={imputee.quantite}
                  onChange={(e) => setImputee({ ...imputee, quantite: e.target.value })}
                  style={styles.inputSmall}
                />
                <button type="button" onClick={handleAddImputation} style={styles.btnSmallAdd}>
                  + Ajouter Imputation
                </button>
              </div>

              {marchandise.marchandiseImputees.length > 0 && (
                <ul style={styles.subList}>
                  {marchandise.marchandiseImputees.map((imp, idx) => (
                    <li key={idx} style={styles.subListRow}>
                      <span>DUM: {imp.numeroDum} | Montant: {imp.montantImputation} {imp.devise} | Qté: {imp.quantite}</span>
                      <button type="button" style={styles.btnDeleteIcon} onClick={() => handleRemoveImputation(idx)}>
                        <Trash2 size={12} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <button type="button" onClick={handleAddMarchandise} style={{ ...styles.btnSecondary, marginTop: '0.8rem' }}>
              + Valider cette marchandise
            </button>

            {formData.marchandises.length > 0 && (
              <ul style={styles.itemList}>
                {formData.marchandises.map((m, idx) => (
                  <li key={idx} style={styles.itemRow}>
                    <span>
                      <strong>{m.designationCommerciale}</strong> ({m.poidsNet} KG) - {m.montantFob} {formData.devise}
                      <em> [{m.marchandiseImputees?.length || 0} imputation(s)]</em>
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

          <button type="submit" style={{ ...styles.btnPrimary, marginTop: '1.5rem' }} disabled={loading}>
            {loading ? 'Enregistrement...' : 'Enregistrer le Brouillon'}
          </button>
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
                    <span style={getBadgeStyle(item.etat)}>
                      {item.etat}
                    </span>
                  </td>
                  <td style={{ ...styles.td, ...styles.actions }}>
                    <button
                      title="Détails"
                      style={styles.btnIconView}
                      onClick={() => handleVoirDetails(item.numeroDfd)}
                    >
                      <Eye size={16} /> Détails
                    </button>

                    <button
                      title="Télécharger PDF"
                      style={styles.btnIconPdf}
                      disabled={pdfLoading}
                      onClick={() => handleTelechargerPdf(item.numeroDfd)}
                    >
                      <Download size={16} /> PDF
                    </button>

                    {item.etat === 'NOUVEAU' && (
                      <button
                        title="Soumettre au MCE"
                        style={styles.btnIconSubmit}
                        disabled={actionLoading}
                        onClick={() => handleSoumettre(item.numeroDfd)}
                      >
                        <Send size={16} /> Soumettre
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL DE CONSULTATION */}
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
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {selectedDemande.marchandises.map((m, i) => (
                      <div key={i} style={styles.modalMarchandiseCard}>
                        <div><strong>{m.designationCommerciale}</strong> (Code: {m.nomenclatureDouniere || '-'})</div>
                        <div style={{ fontSize: '0.8rem', color: '#475569' }}>
                          Poids: {m.poidsNet} {m.unitePoids} | FOB: {m.montantFob} {selectedDemande.devise} | Origine: {m.paysOrigine || '-'}
                        </div>
                        {m.marchandiseImputees?.length > 0 && (
                          <div style={styles.modalImputationsList}>
                            <div style={{ fontWeight: 'bold', fontSize: '0.75rem', color: '#0369a1' }}>Imputations :</div>
                            {m.marchandiseImputees.map((imp, impIdx) => (
                              <div key={impIdx} style={{ fontSize: '0.75rem' }}>
                                • DUM {imp.numeroDum} : {imp.montantImputation} {imp.devise} (Qté: {imp.quantite})
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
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
              <button
                style={styles.btnIconPdf}
                disabled={pdfLoading}
                onClick={() => handleTelechargerPdf(selectedDemande.numeroDfd)}
              >
                <Download size={16} /> Imprimer / Télécharger PDF
              </button>
              {selectedDemande.etat === 'NOUVEAU' && (
                <button
                  style={styles.btnPrimary}
                  disabled={actionLoading}
                  onClick={() => handleSoumettre(selectedDemande.numeroDfd)}
                >
                  <Send size={16} /> Soumettre la demande
                </button>
              )}
              <button style={styles.btnSecondary} onClick={() => setSelectedDemande(null)}>Fermer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Styles
const getBadgeStyle = (etat) => ({
  padding: '0.25rem 0.6rem',
  borderRadius: '12px',
  fontSize: '0.75rem',
  fontWeight: 'bold',
  backgroundColor: etat === 'NOUVEAU' ? '#fef3c7' : etat === 'SOUMISE_MCE' ? '#e0f2fe' : '#dcfce7',
  color: etat === 'NOUVEAU' ? '#d97706' : etat === 'SOUMISE_MCE' ? '#0284c7' : '#15803d'
});

const styles = {
  container: { maxWidth: '1100px', margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  btnPrimary: { display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: '#0284c7', color: '#fff', border: 'none', padding: '0.6rem 1.2rem', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  btnSecondary: { backgroundColor: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer' },
  btnIconSubmit: { display: 'flex', alignItems: 'center', gap: '0.3rem', backgroundColor: '#16a34a', color: '#fff', border: 'none', padding: '0.4rem 0.8rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' },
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
  td: { padding: '0.8rem 1rem', borderBottom: '1px solid #f1f5f9', fontSize: '0.9rem' },
  tableRow: { transition: 'background-color 0.2s' },
  actions: { display: 'flex', gap: '0.5rem' },
  alertSuccess: { backgroundColor: '#dcfce7', color: '#15803d', padding: '0.8rem', borderRadius: '6px', marginBottom: '1rem' },
  alertError: { backgroundColor: '#fee2e2', color: '#b91c1c', padding: '0.8rem', borderRadius: '6px', marginBottom: '1rem' },
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
  modalContent: { backgroundColor: '#fff', borderRadius: '8px', width: '90%', maxWidth: '650px', maxHeight: '85vh', overflowY: 'auto', padding: '1.5rem' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.8rem' },
  btnClose: { background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' },
  modalBody: { padding: '1rem 0' },
  modalFooter: { display: 'flex', justifyContent: 'flex-end', gap: '1rem', borderTop: '1px solid #e2e8f0', paddingTop: '1rem' },
  detailSection: { marginBottom: '1rem', padding: '0.8rem', backgroundColor: '#f8fafc', borderRadius: '6px' },
  emptyText: { fontSize: '0.85rem', color: '#94a3b8', fontStyle: 'italic' },

  // Styles spécifiques ajoutés pour les Imputations
  imputationBlock: { marginTop: '1rem', padding: '0.8rem', backgroundColor: '#f1f5f9', borderRadius: '6px', border: '1px solid #e2e8f0' },
  subTitle: { display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: '#334155', marginBottom: '0.5rem' },
  subGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.5rem' },
  inputSmall: { padding: '0.35rem 0.5rem', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '0.8rem', width: '100%', boxSizing: 'border-box' },
  btnSmallAdd: { backgroundColor: '#334155', color: '#fff', border: 'none', padding: '0.35rem 0.6rem', borderRadius: '4px', fontSize: '0.75rem', cursor: 'pointer' },
  subList: { marginTop: '0.5rem', paddingLeft: '0', listStyle: 'none' },
  subListRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: '#475569', padding: '0.2rem 0' },
  modalMarchandiseCard: { padding: '0.6rem', backgroundColor: '#fff', borderRadius: '4px', border: '1px solid #e2e8f0' },
  modalImputationsList: { marginTop: '0.4rem', paddingLeft: '0.5rem', borderLeft: '2px solid #0284c7' }
};

export default DemandeOperateur;