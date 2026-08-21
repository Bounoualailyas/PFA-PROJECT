import React, { useState, useEffect } from 'react';
import {
  FileText,
  RefreshCw,
  Search,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  MessageSquare,
  Eye,
  CheckSquare,
  AlertCircle
} from 'lucide-react';
import agentService from '../services/agentService';
import './AgentDashboard.css';

const AgentDashboard = () => {
  const [dossiers, setDossiers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [selectedDossier, setSelectedDossier] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showCommentModal, setShowCommentModal] = useState(false);
  const [showDecisionModal, setShowDecisionModal] = useState(false);

  const [activeTab, setActiveTab] = useState('details');

  const [annotationInput, setAnnotationInput] = useState('');
  const [decisionForm, setDecisionForm] = useState({
    nouvelleDecision: 'APPROUVEE',
    commentaire: '',
    nomDepartement: 'ADMINISTRATION DOUANIÈRE',
    numeroVisa: ''
  });
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    chargerDonnees();
  }, []);

  const chargerDonnees = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await agentService.getDossiersAffectes();
      setDossiers(data || []);
    } catch (err) {
      console.error("Erreur de chargement des dossiers agent:", err);
      setError("Impossible de récupérer les dossiers affectés. Vérifiez votre session.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAnnotation = async (e) => {
    e.preventDefault();
    if (!selectedDossier) return;

    setActionLoading(true);
    try {
      await agentService.enregistrerCommentaire(selectedDossier.numeroDfd, annotationInput);
      setShowCommentModal(false);
      setAnnotationInput('');
      setSelectedDossier(null);
      await chargerDonnees();
    } catch (err) {
      alert("Erreur lors de l'enregistrement de l'annotation : " + (err.response?.data?.message || err.message));
    } finally {
      setActionLoading(false);
    }
  };

  const handleStatuer = async (e) => {
    e.preventDefault();
    if (!selectedDossier || !decisionForm.commentaire.trim()) return;

    setActionLoading(true);
    try {
      await agentService.statuerDemande(selectedDossier.numeroDfd, decisionForm);
      setShowDecisionModal(false);
      setDecisionForm({
        nouvelleDecision: 'APPROUVEE',
        commentaire: '',
        nomDepartement: 'ADMINISTRATION DOUANIÈRE',
        numeroVisa: ''
      });
      setSelectedDossier(null);
      await chargerDonnees();
    } catch (err) {
      alert("Erreur lors du traitement de la décision : " + (err.response?.data?.message || err.message));
    } finally {
      setActionLoading(false);
    }
  };

  const filteredDossiers = dossiers.filter((d) =>
    d.numeroDfd?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.expediteur?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.bureauDouanier?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.categorie?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const renderBadge = (etat) => {
    switch (etat) {
      case 'APPROUVEE':
      case 'VALIDEE':
        return <span className="badge badge-success"><CheckCircle size={12} /> Approuvée</span>;
      case 'REFUSEE':
      case 'REJETEE':
        return <span className="badge badge-danger"><XCircle size={12} /> Refusée</span>;
      case 'COMPLEMENT_DEMANDE':
      case 'INCOMPLETE':
        return <span className="badge badge-warning"><AlertTriangle size={12} /> Incomplète</span>;
      default:
        return <span className="badge badge-info"><Clock size={12} /> {etat || 'SOUMISE'}</span>;
    }
  };

  return (
    <div className="agent-container">
      <header className="dashboard-header">
        <div>
          <h1>Espace Agent Douanier</h1>
          <p>Gestion, instruction et décision sur les dossiers de franchise</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn-refresh" onClick={chargerDonnees} disabled={loading}>
            <RefreshCw className={loading ? "spin" : ""} size={16} />
            Actualiser
          </button>
        </div>
      </header>

      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-icon"><FileText size={22} /></div>
          <div className="stat-info">
            <h3>{dossiers.length}</h3>
            <p>Dossiers attribués</p>
          </div>
        </div>
        <div className="stat-card yellow">
          <div className="stat-icon"><Clock size={22} /></div>
          <div className="stat-info">
            <h3>{dossiers.filter(d => d.etat !== 'APPROUVEE' && d.etat !== 'REFUSEE' && d.etat !== 'REJETEE').length}</h3>
            <p>En cours de traitement</p>
          </div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon"><CheckCircle size={22} /></div>
          <div className="stat-info">
            <h3>{dossiers.filter(d => d.etat === 'APPROUVEE' || d.etat === 'VALIDEE').length}</h3>
            <p>Dossiers approuvés</p>
          </div>
        </div>
      </div>

      <div className="table-actions">
        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            placeholder="Rechercher par N° DFD, Expéditeur, Bureau..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {error && (
        <div className="error-banner mb-4 p-3 bg-red-50 text-red-700 rounded-lg flex items-center gap-2 text-xs">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="table-container">
        {loading ? (
          <div className="p-8 text-center text-gray-400 text-sm">Chargement des dossiers affectés...</div>
        ) : filteredDossiers.length === 0 ? (
          <div className="p-8 text-center text-gray-400 text-sm">Aucun dossier trouvé.</div>
        ) : (
          <table className="agent-table">
            <thead>
              <tr>
                <th>N° DFD</th>
                <th>Expéditeur</th>
                <th>Catégorie</th>
                <th>Bureau Douanier</th>
                <th>Date Création</th>
                <th>État</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDossiers.map((d) => (
                <tr key={d.numeroDfd}>
                  <td className="font-mono font-bold">{d.numeroDfd}</td>
                  <td>{d.expediteur || '-'}</td>
                  <td>{d.categorie || '-'}</td>
                  <td>{d.bureauDouanier || '-'}</td>
                  <td>{d.dateCreation ? new Date(d.dateCreation).toLocaleDateString('fr-FR') : '-'}</td>
                  <td>{renderBadge(d.etat)}</td>
                  <td className="actions-cell">
                    <button
                      className="btn-action btn-view"
                      title="Consulter le dossier"
                      onClick={() => {
                        setSelectedDossier(d);
                        setActiveTab('details');
                        setShowDetailModal(true);
                      }}
                    >
                      <Eye size={15} /> Détails
                    </button>
                    <button
                      className="btn-action btn-comment"
                      title="Annoter le dossier"
                      onClick={() => {
                        setSelectedDossier(d);
                        setAnnotationInput(d.commentaireAgent || '');
                        setShowCommentModal(true);
                      }}
                    >
                      <MessageSquare size={15} /> Annoter
                    </button>
                    <button
                      className="btn-action btn-decide"
                      title="Statuer sur le dossier"
                      onClick={() => {
                        setSelectedDossier(d);
                        setShowDecisionModal(true);
                      }}
                    >
                      <CheckSquare size={15} /> Statuer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showDetailModal && selectedDossier && (
        <div className="modal-overlay">
          <div className="modal-card modal-lg">
            <h3 className="text-lg font-bold text-gray-800 mb-2">
              Consultation du dossier N° {selectedDossier.numeroDfd}
            </h3>

            <div className="tabs-header">
              <button className={`tab-btn ${activeTab === 'details' ? 'active' : ''}`} onClick={() => setActiveTab('details')}>Informations</button>
              <button className={`tab-btn ${activeTab === 'marchandises' ? 'active' : ''}`} onClick={() => setActiveTab('marchandises')}>Marchandises ({selectedDossier.marchandises?.length || 0})</button>
              <button className={`tab-btn ${activeTab === 'documents' ? 'active' : ''}`} onClick={() => setActiveTab('documents')}>Documents ({selectedDossier.documents?.length || 0})</button>
              <button className={`tab-btn ${activeTab === 'historique' ? 'active' : ''}`} onClick={() => setActiveTab('historique')}>Historique</button>
            </div>

            {activeTab === 'details' && (
              <div className="details-grid">
                <div className="details-item"><span>Expéditeur</span>{selectedDossier.expediteur || 'N/A'}</div>
                <div className="details-item"><span>Adresse Expéditeur</span>{selectedDossier.adresseExpediteur || 'N/A'}</div>
                <div className="details-item"><span>Catégorie</span>{selectedDossier.categorie || 'N/A'}</div>
                <div className="details-item"><span>Bureau Douanier</span>{selectedDossier.bureauDouanier || 'N/A'}</div>
                <div className="details-item"><span>Devise</span>{selectedDossier.devise || 'N/A'}</div>
                <div className="details-item"><span>N° Titre de Change</span>{selectedDossier.numeroTitreDeChange || 'N/A'}</div>
              </div>
            )}

            {activeTab === 'marchandises' && (
              <table className="modal-table">
                <thead>
                  <tr>
                    <th>Nomenclature</th>
                    <th>Désignation</th>
                    <th>Poids</th>
                    <th>Montant FOB</th>
                    <th>Origine</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedDossier.marchandises?.map((m, idx) => (
                    <tr key={idx}>
                      <td className="font-mono">{m.nomenclatureDouniere}</td>
                      <td>{m.designationCommerciale}</td>
                      <td>{m.poidsNet} {m.unitePoids}</td>
                      <td>{m.montantFob} {selectedDossier.devise}</td>
                      <td>{m.paysOrigine}</td>
                    </tr>
                  )) || <tr><td colSpan="5" className="text-center p-4">Aucune marchandise</td></tr>}
                </tbody>
              </table>
            )}

            {activeTab === 'documents' && (
              <table className="modal-table">
                <thead>
                  <tr>
                    <th>Nom du Fichier</th>
                    <th>Type</th>
                    <th>Extension</th>
                    <th>Date d'ajout</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedDossier.documents?.map((doc, idx) => (
                    <tr key={idx}>
                      <td className="font-semibold">{doc.nomFichier}</td>
                      <td>{doc.typeDocument}</td>
                      <td>{doc.extension}</td>
                      <td>{doc.dateAjout ? new Date(doc.dateAjout).toLocaleDateString() : '-'}</td>
                    </tr>
                  )) || <tr><td colSpan="4" className="text-center p-4">Aucun document rattaché</td></tr>}
                </tbody>
              </table>
            )}

            {activeTab === 'historique' && (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {selectedDossier.historiques?.map((h, idx) => (
                  <div key={idx} className="p-2.5 bg-gray-50 border-l-2 border-blue-500 rounded text-xs">
                    <div className="flex justify-between font-semibold text-gray-700">
                      <span>{h.fonction} - ({h.etatAtteint})</span>
                      <span>{new Date(h.dateAction).toLocaleString('fr-FR')}</span>
                    </div>
                    <p className="mt-1 text-gray-600">{h.observation || h.action}</p>
                  </div>
                )) || <p className="text-xs text-gray-400">Aucun historique disponible.</p>}
              </div>
            )}

            <div className="modal-actions">
              <button type="button" className="btn-cancel" onClick={() => setShowDetailModal(false)}>Fermer</button>
            </div>
          </div>
        </div>
      )}

      {showCommentModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <h3 className="text-base font-bold text-gray-800">Annotation interne - N° {selectedDossier?.numeroDfd}</h3>
            <p className="text-xs text-gray-500 mt-1">Cette observation restera attachée au dossier pour le suivi de l'instruction.</p>

            <form onSubmit={handleSaveAnnotation}>
              <div className="form-group">
                <label>Remarques / Annotations</label>
                <textarea
                  rows="4"
                  placeholder="Ex : Document facture en attente d'authentification..."
                  value={annotationInput}
                  onChange={(e) => setAnnotationInput(e.target.value)}
                ></textarea>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowCommentModal(false)} disabled={actionLoading}>Annuler</button>
                <button type="submit" className="btn-submit" disabled={actionLoading}>{actionLoading ? "Enregistrement..." : "Enregistrer"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDecisionModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <h3 className="text-base font-bold text-gray-800">Prise de décision - N° {selectedDossier?.numeroDfd}</h3>
            <p className="text-xs text-gray-500 mt-1">Statuer officiellement sur la demande de franchise.</p>

            <form onSubmit={handleStatuer}>
              <div className="form-group">
                <label>Décision finale *</label>
                <select
                  className="form-control"
                  value={decisionForm.nouvelleDecision}
                  onChange={(e) => setDecisionForm({ ...decisionForm, nouvelleDecision: e.target.value })}
                >
                  <option value="APPROUVEE">APPROUVÉE (Validation)</option>
                  <option value="REFUSEE">REFUSEE (Refus)</option>
                  <option value="COMPLEMENT_DEMANDE">COMPLEMENT_DEMANDE (Demande de complément)</option>
                </select>
              </div>

              <div className="form-group">
                <label>N° Visa / Référence Officielle</label>
                <input
                  type="text"
                  placeholder="Ex: VISA-2026-88"
                  value={decisionForm.numeroVisa}
                  onChange={(e) => setDecisionForm({ ...decisionForm, numeroVisa: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Motif / Justification *</label>
                <textarea
                  rows="3"
                  required
                  placeholder="Explication claire de la décision..."
                  value={decisionForm.commentaire}
                  onChange={(e) => setDecisionForm({ ...decisionForm, commentaire: e.target.value })}
                ></textarea>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowDecisionModal(false)} disabled={actionLoading}>Annuler</button>
                <button type="submit" className="btn-submit" disabled={actionLoading || !decisionForm.commentaire.trim()}>{actionLoading ? "Validation..." : "Valider la Décision"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgentDashboard;