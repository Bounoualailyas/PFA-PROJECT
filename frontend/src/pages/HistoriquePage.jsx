import React, { useState, useEffect } from 'react';
import { demandeService } from '../services/demandeService';
import { Clock, Search, Filter, RefreshCw, FileText, ArrowLeft } from 'lucide-react';

const HistoriquePage = ({ onBack }) => {
  const [historiques, setHistoriques] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEtat, setSelectedEtat] = useState('TOUS');

  useEffect(() => {
    chargerHistorique();
  }, []);

  const chargerHistorique = async () => {
    setLoading(true);
    try {
      // Si votre API fournit un endpoint dédié à tout l'historique :
      // const response = await demandeService.getHistoriqueGlobal();
      // Sinon, exemple d'extraction depuis les demandes :
      const response = await demandeService.getMesDemandes();
      const demandes = Array.isArray(response.data)
        ? response.data
        : response.data?.content || [];

      // Aplatir l'historique de toutes les demandes
      const listExtrac = demandes.flatMap((d) =>
        (d.historiques || []).map((h) => ({
          ...h,
          numeroDfd: d.numeroDfd,
          categorie: d.categorie,
          bureauDouanier: d.bureauDouanier
        }))
      );

      // Trier du plus récent au plus ancien
      listExtrac.sort((a, b) => new Date(b.dateAction) - new Date(a.dateAction));
      setHistoriques(listExtrac);
    } catch (err) {
      console.error("Erreur lors du chargement de l'historique :", err);
    } finally {
      setLoading(false);
    }
  };

  // Filtrage dynamique
  const historiquesFiltres = historiques.filter((item) => {
    const matchNumero = item.numeroDfd?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        item.observation?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        item.action?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchEtat = selectedEtat === 'TOUS' || item.etatAtteint === selectedEtat;

    return matchNumero && matchEtat;
  });

  return (
    <div style={styles.container}>
      {/* En-tête de la page */}
      <div style={styles.header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {onBack && (
            <button style={styles.btnBack} onClick={onBack}>
              <ArrowLeft size={18} /> Retour
            </button>
          )}
          <div>
            <h2 style={styles.title}>
              <Clock size={24} style={{ color: '#2563eb' }} /> Historique des Actions
            </h2>
            <p style={styles.subtitle}>Consultez la traçabilité de toutes les interventions et changements d'état.</p>
          </div>
        </div>

        <button style={styles.btnRefresh} onClick={chargerHistorique} disabled={loading}>
          <RefreshCw size={16} className={loading ? 'spin' : ''} /> Actualiser
        </button>
      </div>

      {/* Barre de recherche et filtres */}
      <div style={styles.filterCard}>
        <div style={styles.searchBox}>
          <Search size={18} style={styles.searchIcon} />
          <input
            type="text"
            placeholder="Rechercher par N° DFD, action, observation..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={styles.searchInput}
          />
        </div>

        <div style={styles.filterBox}>
          <Filter size={18} style={{ color: '#64748b' }} />
          <label style={styles.filterLabel}>État atteint :</label>
          <select
            value={selectedEtat}
            onChange={(e) => setSelectedEtat(e.target.value)}
            style={styles.selectFilter}
          >
            <option value="TOUS">Tous les états</option>
            <option value="NOUVEAU">Nouveau / Brouillon</option>
            <option value="SOUMISE_MCE">Soumise MCE</option>
            <option value="EN_COURS">En cours d'examen</option>
            <option value="APPROUVEE">Approuvée</option>
            <option value="REJETEE">Rejetée</option>
          </select>
        </div>
      </div>

      {/* Tableau d'historique */}
      <div style={styles.tableCard}>
        <table style={styles.table}>
          <thead>
            <tr style={styles.tableHeaderRow}>
              <th style={styles.th}>Date & Heure</th>
              <th style={styles.th}>N° DFD</th>
              <th style={styles.th}>Action / Événement</th>
              <th style={styles.th}>État Atteint</th>
              <th style={styles.th}>Utilisateur / Acteur</th>
              <th style={styles.th}>Observation / Détails</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" style={styles.tdEmpty}>Chargement de l'historique...</td>
              </tr>
            ) : historiquesFiltres.length === 0 ? (
              <tr>
                <td colSpan="6" style={styles.tdEmpty}>
                  <FileText size={32} style={{ marginBottom: '0.5rem', color: '#94a3b8' }} />
                  <p>Aucun enregistrement d'historique trouvé.</p>
                </td>
              </tr>
            ) : (
              historiquesFiltres.map((item, index) => (
                <tr key={index} style={styles.tableRow}>
                  <td style={styles.tdDate}>
                    {item.dateAction ? new Date(item.dateAction).toLocaleString('fr-FR', {
                      day: '2-digit', month: '2-digit', year: 'numeric',
                      hour: '2-digit', minute: '2-digit'
                    }) : '-'}
                  </td>
                  <td style={styles.td}>
                    <span style={styles.dfdTag}>{item.numeroDfd}</span>
                  </td>
                  <td style={styles.td}>
                    <strong>{item.action || 'Modification'}</strong>
                  </td>
                  <td style={styles.td}>
                    <span style={getBadgeStyle(item.etatAtteint)}>
                      {item.etatAtteint || 'Non spécifié'}
                    </span>
                  </td>
                  <td style={styles.td}>{item.utilisateur || item.auteur || 'Opérateur'}</td>
                  <td style={styles.tdObservation}>{item.observation || '-'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Style des Badges d'état
const getBadgeStyle = (etat) => {
  switch (etat) {
    case 'NOUVEAU':
      return { backgroundColor: '#fff7ed', color: '#c2410c', border: '1px solid #ffedd5', padding: '0.25rem 0.6rem', borderRadius: '12px', fontSize: '0.75rem', fontWeight: '700' };
    case 'SOUMISE_MCE':
      return { backgroundColor: '#f0f9ff', color: '#0369a1', border: '1px solid #bae6fd', padding: '0.25rem 0.6rem', borderRadius: '12px', fontSize: '0.75rem', fontWeight: '700' };
    case 'APPROUVEE':
      return { backgroundColor: '#f0fdf4', color: '#15803d', border: '1px solid #bbf7d0', padding: '0.25rem 0.6rem', borderRadius: '12px', fontSize: '0.75rem', fontWeight: '700' };
    case 'REJETEE':
      return { backgroundColor: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca', padding: '0.25rem 0.6rem', borderRadius: '12px', fontSize: '0.75rem', fontWeight: '700' };
    default:
      return { backgroundColor: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0', padding: '0.25rem 0.6rem', borderRadius: '12px', fontSize: '0.75rem', fontWeight: '700' };
  }
};

// Styles CSS de la Page
const styles = {
  container: { maxWidth: '1200px', margin: '0 auto', padding: '1.5rem', fontFamily: 'system-ui, -apple-system, sans-serif' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  title: { fontSize: '1.5rem', fontWeight: '700', color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' },
  subtitle: { fontSize: '0.875rem', color: '#64748b', margin: '0.25rem 0 0 0' },

  btnBack: { display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: '#f1f5f9', border: '1px solid #cbd5e1', color: '#334155', padding: '0.5rem 0.9rem', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' },
  btnRefresh: { display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', color: '#1e293b', padding: '0.6rem 1rem', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' },

  // Cartes de filtre
  filterCard: { display: 'flex', gap: '1rem', flexWrap: 'wrap', backgroundColor: '#ffffff', padding: '1rem 1.25rem', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' },
  searchBox: { flex: 1, minWidth: '280px', display: 'flex', alignItems: 'center', position: 'relative' },
  searchIcon: { position: 'absolute', left: '12px', color: '#94a3b8' },
  searchInput: { width: '100%', padding: '0.6rem 0.8rem 0.6rem 2.4rem', borderRadius: '8px', border: '2px solid #cbd5e1', outline: 'none', fontSize: '0.9rem', backgroundColor: '#f8fafc' },

  filterBox: { display: 'flex', alignItems: 'center', gap: '0.5rem' },
  filterLabel: { fontSize: '0.875rem', fontWeight: '600', color: '#334155' },
  selectFilter: { padding: '0.6rem 0.8rem', borderRadius: '8px', border: '2px solid #cbd5e1', backgroundColor: '#f8fafc', fontSize: '0.9rem', outline: 'none', cursor: 'pointer' },

  // Tableau
  tableCard: { backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', overflow: 'hidden' },
  table: { width: '100%', borderCollapse: 'collapse', textAlign: 'left' },
  tableHeaderRow: { backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0' },
  th: { padding: '0.9rem 1rem', fontSize: '0.8rem', color: '#475569', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' },
  td: { padding: '0.9rem 1rem', borderBottom: '1px solid #f1f5f9', color: '#334155', fontSize: '0.875rem' },
  tdDate: { padding: '0.9rem 1rem', borderBottom: '1px solid #f1f5f9', color: '#64748b', fontSize: '0.85rem', whiteSpace: 'nowrap' },
  tdObservation: { padding: '0.9rem 1rem', borderBottom: '1px solid #f1f5f9', color: '#475569', fontSize: '0.85rem', maxWidth: '300px' },
  tdEmpty: { textAlign: 'center', padding: '3rem 1rem', color: '#64748b' },
  tableRow: { transition: 'background-color 0.15s ease' },

  dfdTag: { backgroundColor: '#eff6ff', color: '#1d4ed8', fontWeight: '700', padding: '0.2rem 0.5rem', borderRadius: '6px', border: '1px solid #bfdbfe', fontSize: '0.8rem' }
};

export default HistoriquePage;