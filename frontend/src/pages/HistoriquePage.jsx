import React, { useState, useEffect } from 'react';
import { demandeService } from '../services/demandeService';
import {
  Clock,
  Search,
  Filter,
  RefreshCw,
  FileText,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Activity
} from 'lucide-react';

const HistoriquePage = ({ onBack }) => {

  const [historiques, setHistoriques] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEtat, setSelectedEtat] = useState('TOUS');

  // ============================================================
  // CHARGEMENT HISTORIQUE
  // ============================================================

  useEffect(() => {
    chargerHistorique();
  }, []);

  const chargerHistorique = async () => {

    setLoading(true);

    try {

      const response =
        await demandeService.getMesDemandes();

      const demandes =
        Array.isArray(response.data)
          ? response.data
          : response.data?.content || [];

      const listExtrac = demandes.flatMap((d) =>
        (d.historiques || []).map((h) => ({
          ...h,
          numeroDfd: d.numeroDfd,
          categorie: d.categorie,
          bureauDouanier: d.bureauDouanier
        }))
      );

      listExtrac.sort(
        (a, b) =>
          new Date(b.dateAction) -
          new Date(a.dateAction)
      );

      setHistoriques(listExtrac);

    } catch (err) {

      console.error(
        "Erreur lors du chargement de l'historique :",
        err
      );

    } finally {

      setLoading(false);
    }
  };

  // ============================================================
  // FILTRAGE
  // ============================================================

  const historiquesFiltres =
    historiques.filter((item) => {

      const term =
        searchTerm.toLowerCase().trim();

      const matchNumero =
        item.numeroDfd
          ?.toLowerCase()
          .includes(term);

      const matchObservation =
        item.observation
          ?.toLowerCase()
          .includes(term);

      const matchAction =
        item.action
          ?.toLowerCase()
          .includes(term);

      const matchEtat =
        selectedEtat === 'TOUS' ||
        item.etatAtteint === selectedEtat;

      return (
        (matchNumero ||
          matchObservation ||
          matchAction) &&
        matchEtat
      );
    });

  // ============================================================
  // RESET FILTRES
  // ============================================================

  const handleReset = () => {
    setSearchTerm('');
    setSelectedEtat('TOUS');
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (

    <div style={styles.container}>

      {/* ======================================================
          HEADER
      ======================================================= */}

      <div style={styles.header}>

        <div style={styles.headerLeft}>

          {onBack && (

            <button
              style={styles.btnBack}
              onClick={onBack}
              title="Retour"
            >

              <ArrowLeft size={17} />

              <span>
                Retour
              </span>

            </button>

          )}

          <div>

            <div style={styles.titleWrapper}>

              <div style={styles.titleIcon}>

                <Clock
                  size={21}
                  strokeWidth={2.2}
                />

              </div>

              <h2 style={styles.title}>
                Historique des Actions
              </h2>

            </div>

            <p style={styles.subtitle}>
              Consultez la traçabilité de toutes les
              interventions et changements d'état.
            </p>

          </div>

        </div>

        <button
          style={{
            ...styles.btnRefresh,
            opacity: loading ? 0.7 : 1
          }}
          onClick={chargerHistorique}
          disabled={loading}
        >

          <RefreshCw
            size={16}
            style={
              loading
                ? styles.spin
                : undefined
            }
          />

          {loading
            ? 'Actualisation...'
            : 'Actualiser'
          }

        </button>

      </div>

      {/* ======================================================
          STATISTIQUES RAPIDES
      ======================================================= */}

      <div style={styles.statsGrid}>

        <div style={styles.statCard}>

          <div
            style={{
              ...styles.statIcon,
              background: '#EFF6FF',
              color: '#2563EB'
            }}
          >
            <Activity size={20} />
          </div>

          <div>

            <span style={styles.statLabel}>
              Total des actions
            </span>

            <strong style={styles.statValue}>
              {historiques.length}
            </strong>

          </div>

        </div>

        <div style={styles.statCard}>

          <div
            style={{
              ...styles.statIcon,
              background: '#ECFDF5',
              color: '#059669'
            }}
          >
            <CheckCircle2 size={20} />
          </div>

          <div>

            <span style={styles.statLabel}>
              Actions affichées
            </span>

            <strong style={styles.statValue}>
              {historiquesFiltres.length}
            </strong>

          </div>

        </div>

        <div style={styles.statCard}>

          <div
            style={{
              ...styles.statIcon,
              background: '#FFF7ED',
              color: '#D97706'
            }}
          >
            <Clock size={20} />
          </div>

          <div>

            <span style={styles.statLabel}>
              Dernière action
            </span>

            <strong
              style={{
                ...styles.statValue,
                fontSize: '13px'
              }}
            >
              {historiques.length > 0
                ? formatDate(
                    historiques[0].dateAction
                  )
                : '-'
              }
            </strong>

          </div>

        </div>

      </div>

      {/* ======================================================
          FILTRES
      ======================================================= */}

      <div style={styles.filterCard}>

        <div style={styles.filterHeader}>

          <div>

            <h3 style={styles.filterTitle}>

              <Search
                size={18}
                color="#1E3A8A"
              />

              Recherche et filtres

            </h3>

            <p style={styles.filterSubtitle}>
              Recherchez une action ou filtrez
              l'historique par état.
            </p>

          </div>

          <button
            type="button"
            style={styles.btnReset}
            onClick={handleReset}
          >

            <RefreshCw size={15} />

            Réinitialiser

          </button>

        </div>

        <div style={styles.filterGrid}>

          {/* RECHERCHE */}

          <div style={styles.searchBox}>

            <Search
              size={17}
              style={styles.searchIcon}
            />

            <input
              type="text"
              placeholder="N° DFD, action, observation..."
              value={searchTerm}
              onChange={(e) =>
                setSearchTerm(
                  e.target.value
                )
              }
              style={styles.searchInput}
            />

            {searchTerm && (

              <button
                type="button"
                style={styles.clearSearch}
                onClick={() =>
                  setSearchTerm('')
                }
              >
                ×
              </button>

            )}

          </div>

          {/* ETAT */}

          <div style={styles.filterBox}>

            <div style={styles.filterIcon}>

              <Filter size={16} />

            </div>

            <div style={styles.selectWrapper}>

              <label style={styles.filterLabel}>
                État atteint
              </label>

              <select
                value={selectedEtat}
                onChange={(e) =>
                  setSelectedEtat(
                    e.target.value
                  )
                }
                style={styles.selectFilter}
              >

                <option value="TOUS">
                  Tous les états
                </option>

                <option value="NOUVEAU">
                  Nouveau / Brouillon
                </option>

                <option value="SOUMISE_MCE">
                  Soumise MCE
                </option>

                <option value="EN_COURS">
                  En cours d'examen
                </option>

                <option value="APPROUVEE">
                  Approuvée
                </option>

                <option value="REJETEE">
                  Rejetée
                </option>

              </select>

            </div>

          </div>

        </div>

      </div>

      {/* ======================================================
          RESULTAT
      ======================================================= */}

      <div style={styles.resultBar}>

        <div>

          <span style={styles.resultLabel}>
            Résultats
          </span>

          <strong style={styles.resultCount}>
            {historiquesFiltres.length}
          </strong>

          <span style={styles.resultText}>
            action
            {historiquesFiltres.length > 1
              ? 's'
              : ''
            }
          </span>

        </div>

        {(searchTerm ||
          selectedEtat !== 'TOUS') && (

          <span style={styles.activeFilter}>

            Filtres actifs

          </span>

        )}

      </div>

      {/* ======================================================
          TABLEAU
      ======================================================= */}

      <div style={styles.tableCard}>

        <div style={styles.tableContainer}>

          <table style={styles.table}>

            <thead>

              <tr>

                <th style={styles.th}>
                  Date & Heure
                </th>

                <th style={styles.th}>
                  N° DFD
                </th>

                <th style={styles.th}>
                  Action / Événement
                </th>

                <th style={styles.th}>
                  État atteint
                </th>

                <th style={styles.th}>
                  Utilisateur / Acteur
                </th>

                <th style={styles.th}>
                  Observation / Détails
                </th>

              </tr>

            </thead>

            <tbody>

              {loading ? (

                <tr>

                  <td
                    colSpan="6"
                    style={styles.emptyCell}
                  >

                    <div style={styles.loadingBox}>

                      <RefreshCw
                        size={28}
                        style={styles.loadingIcon}
                      />

                      <span>
                        Chargement de l'historique...
                      </span>

                    </div>

                  </td>

                </tr>

              ) : historiquesFiltres.length === 0 ? (

                <tr>

                  <td
                    colSpan="6"
                    style={styles.emptyCell}
                  >

                    <div style={styles.emptyBox}>

                      <div style={styles.emptyIcon}>

                        <FileText
                          size={28}
                        />

                      </div>

                      <strong>
                        Aucun historique trouvé
                      </strong>

                      <span>
                        Aucune action ne correspond
                        aux critères sélectionnés.
                      </span>

                      {(searchTerm ||
                        selectedEtat !== 'TOUS') && (

                        <button
                          type="button"
                          style={styles.emptyButton}
                          onClick={handleReset}
                        >
                          Réinitialiser les filtres
                        </button>

                      )}

                    </div>

                  </td>

                </tr>

              ) : (

                historiquesFiltres.map(
                  (item, index) => (

                    <tr
                      key={index}
                      style={styles.tableRow}
                    >

                      {/* DATE */}

                      <td style={styles.tdDate}>

                        <div
                          style={styles.dateCell}
                        >

                          <div
                            style={styles.dateIcon}
                          >

                            <Clock size={14} />

                          </div>

                          <div>

                            <strong
                              style={
                                styles.dateMain
                              }
                            >
                              {formatDate(
                                item.dateAction,
                                true
                              )}
                            </strong>

                            <span
                              style={
                                styles.dateTime
                              }
                            >
                              {formatTime(
                                item.dateAction
                              )}
                            </span>

                          </div>

                        </div>

                      </td>

                      {/* DFD */}

                      <td style={styles.td}>

                        <span
                          style={styles.dfdTag}
                        >
                          {item.numeroDfd || '-'}
                        </span>

                      </td>

                      {/* ACTION */}

                      <td style={styles.td}>

                        <div
                          style={
                            styles.actionCell
                          }
                        >

                          <div
                            style={
                              styles.actionDot
                            }
                          />

                          <strong
                            style={
                              styles.actionText
                            }
                          >
                            {item.action ||
                              'Modification'
                            }
                          </strong>

                        </div>

                      </td>

                      {/* ETAT */}

                      <td style={styles.td}>

                        <span
                          style={
                            getBadgeStyle(
                              item.etatAtteint
                            )
                          }
                        >

                          {getEtatIcon(
                            item.etatAtteint
                          )}

                          {formatEtat(
                            item.etatAtteint
                          )}

                        </span>

                      </td>

                      {/* UTILISATEUR */}

                      <td style={styles.td}>

                        <div
                          style={
                            styles.userCell
                          }
                        >

                          <div
                            style={
                              styles.userAvatar
                            }
                          >
                            {getInitials(
                              item.utilisateur ||
                              item.auteur ||
                              'Opérateur'
                            )}
                          </div>

                          <div>

                            <strong
                              style={
                                styles.userName
                              }
                            >
                              {item.utilisateur ||
                                item.auteur ||
                                'Opérateur'
                              }
                            </strong>

                            <span
                              style={
                                styles.userRole
                              }
                            >
                              Acteur
                            </span>

                          </div>

                        </div>

                      </td>

                      {/* OBSERVATION */}

                      <td
                        style={
                          styles.tdObservation
                        }
                      >

                        {item.observation ? (

                          <span
                            title={
                              item.observation
                            }
                            style={
                              styles.observation
                            }
                          >
                            {item.observation}
                          </span>

                        ) : (

                          <span
                            style={
                              styles.noObservation
                            }
                          >
                            Aucune observation
                          </span>

                        )}

                      </td>

                    </tr>

                  )
                )

              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
};

// ============================================================
// FORMAT DATE
// ============================================================

const formatDate = (
  date,
  onlyDate = false
) => {

  if (!date) {
    return '-';
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return '-';
  }

  return parsedDate.toLocaleDateString(
    'fr-FR',
    {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }
  );
};

// ============================================================
// FORMAT HEURE
// ============================================================

const formatTime = (date) => {

  if (!date) {
    return '-';
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return '-';
  }

  return parsedDate.toLocaleTimeString(
    'fr-FR',
    {
      hour: '2-digit',
      minute: '2-digit'
    }
  );
};

// ============================================================
// FORMAT ETAT
// ============================================================

const formatEtat = (etat) => {

  switch (etat) {

    case 'NOUVEAU':
      return 'Nouveau';

    case 'SOUMISE_MCE':
      return 'Soumise MCE';

    case 'EN_COURS':
      return 'En cours';

    case 'APPROUVEE':
      return 'Approuvée';

    case 'REJETEE':
      return 'Rejetée';

    default:
      return etat || 'Non spécifié';
  }
};

// ============================================================
// ICON ETAT
// ============================================================

const getEtatIcon = (etat) => {

  switch (etat) {

    case 'APPROUVEE':
      return (
        <CheckCircle2
          size={13}
          style={{ marginRight: '5px' }}
        />
      );

    case 'REJETEE':
      return (
        <AlertCircle
          size={13}
          style={{ marginRight: '5px' }}
        />
      );

    default:
      return null;
  }
};

// ============================================================
// INITIALES UTILISATEUR
// ============================================================

const getInitials = (name) => {

  if (!name) {
    return 'OP';
  }

  const words =
    name.trim().split(/\s+/);

  if (words.length === 1) {
    return words[0]
      .substring(0, 2)
      .toUpperCase();
  }

  return (
    words[0][0] +
    words[words.length - 1][0]
  ).toUpperCase();
};

// ============================================================
// BADGES
// ============================================================

const getBadgeStyle = (etat) => {

  const base = {

    display: 'inline-flex',

    alignItems: 'center',

    padding: '6px 10px',

    borderRadius: '999px',

    fontSize: '11px',

    fontWeight: '700',

    whiteSpace: 'nowrap',

    border: '1px solid transparent'

  };

  switch (etat) {

    case 'NOUVEAU':

      return {

        ...base,

        backgroundColor: '#FFF7ED',

        color: '#C2410C',

        borderColor: '#FED7AA'

      };

    case 'SOUMISE_MCE':

      return {

        ...base,

        backgroundColor: '#EFF6FF',

        color: '#1D4ED8',

        borderColor: '#BFDBFE'

      };

    case 'EN_COURS':

      return {

        ...base,

        backgroundColor: '#FFF7ED',

        color: '#B45309',

        borderColor: '#FDE68A'

      };

    case 'APPROUVEE':

      return {

        ...base,

        backgroundColor: '#ECFDF5',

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

  // ==========================================================
  // PAGE
  // ==========================================================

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

    marginBottom: '24px',

    padding: '24px 28px',

    background:
      'linear-gradient(135deg, #FFFFFF 0%, #F8FAFF 100%)',

    border:
      '1px solid #E6EAF2',

    borderRadius: '18px',

    boxShadow:
      '0 4px 18px rgba(15, 23, 42, 0.06)'

  },

  headerLeft: {

    display: 'flex',

    alignItems: 'center',

    gap: '18px',

    minWidth: 0

  },

  titleWrapper: {

    display: 'flex',

    alignItems: 'center',

    gap: '10px'

  },

  titleIcon: {

    width: '40px',

    height: '40px',

    borderRadius: '11px',

    display: 'flex',

    alignItems: 'center',

    justifyContent: 'center',

    background: '#EFF6FF',

    color: '#2563EB',

    border:
      '1px solid #BFDBFE',

    flexShrink: 0

  },

  title: {

    fontSize: '24px',

    fontWeight: '750',

    color: '#172033',

    margin: 0,

    letterSpacing: '-0.4px'

  },

  subtitle: {

    fontSize: '13px',

    color: '#7A8497',

    margin: '7px 0 0',

    lineHeight: '1.5'

  },

  btnBack: {

    display: 'inline-flex',

    alignItems: 'center',

    justifyContent: 'center',

    gap: '7px',

    background: '#FFFFFF',

    border: '1px solid #D9DFEA',

    color: '#39445A',

    padding: '10px 14px',

    borderRadius: '9px',

    cursor: 'pointer',

    fontWeight: '650',

    fontSize: '13px',

    flexShrink: 0

  },

  btnRefresh: {

    display: 'inline-flex',

    alignItems: 'center',

    justifyContent: 'center',

    gap: '8px',

    background:
      'linear-gradient(135deg, #1E3A8A, #2563EB)',

    color: '#FFFFFF',

    border: 'none',

    padding: '11px 17px',

    borderRadius: '9px',

    cursor: 'pointer',

    fontWeight: '650',

    fontSize: '13px',

    boxShadow:
      '0 4px 11px rgba(37, 99, 235, 0.20)',

    whiteSpace: 'nowrap'

  },

  spin: {

    animation:
      'spin 1s linear infinite'

  },

  // ==========================================================
  // STATS
  // ==========================================================

  statsGrid: {

    display: 'grid',

    gridTemplateColumns:
      'repeat(3, minmax(0, 1fr))',

    gap: '16px',

    marginBottom: '22px'

  },

  statCard: {

    display: 'flex',

    alignItems: 'center',

    gap: '14px',

    background: '#FFFFFF',

    padding: '18px 20px',

    border:
      '1px solid #E6EAF2',

    borderRadius: '13px',

    boxShadow:
      '0 3px 12px rgba(15, 23, 42, 0.04)'

  },

  statIcon: {

    width: '42px',

    height: '42px',

    borderRadius: '10px',

    display: 'flex',

    alignItems: 'center',

    justifyContent: 'center',

    flexShrink: 0

  },

  statLabel: {

    display: 'block',

    color: '#7A8497',

    fontSize: '11px',

    fontWeight: '650',

    textTransform: 'uppercase',

    letterSpacing: '0.3px',

    marginBottom: '4px'

  },

  statValue: {

    display: 'block',

    color: '#172033',

    fontSize: '21px',

    fontWeight: '750'

  },

  // ==========================================================
  // FILTER CARD
  // ==========================================================

  filterCard: {

    background: '#FFFFFF',

    padding: '24px',

    borderRadius: '16px',

    border:
      '1px solid #E6EAF2',

    boxShadow:
      '0 4px 16px rgba(15, 23, 42, 0.05)',

    marginBottom: '18px'

  },

  filterHeader: {

    display: 'flex',

    justifyContent: 'space-between',

    alignItems: 'center',

    gap: '15px',

    marginBottom: '20px'

  },

  filterTitle: {

    display: 'flex',

    alignItems: 'center',

    gap: '8px',

    margin: 0,

    fontSize: '16px',

    fontWeight: '700',

    color: '#172033'

  },

  filterSubtitle: {

    margin: '5px 0 0',

    color: '#7A8497',

    fontSize: '12px'

  },

  btnReset: {

    display: 'inline-flex',

    alignItems: 'center',

    gap: '7px',

    background: '#F1F4F8',

    color: '#4B5563',

    border:
      '1px solid #E1E6EE',

    padding: '9px 13px',

    borderRadius: '8px',

    cursor: 'pointer',

    fontSize: '12px',

    fontWeight: '650',

    whiteSpace: 'nowrap'

  },

  filterGrid: {

    display: 'grid',

    gridTemplateColumns:
      'minmax(300px, 1fr) minmax(260px, 0.7fr)',

    gap: '16px'

  },

  searchBox: {

    position: 'relative',

    display: 'flex',

    alignItems: 'center'

  },

  searchIcon: {

    position: 'absolute',

    left: '13px',

    color: '#94A3B8',

    pointerEvents: 'none'

  },

  searchInput: {

    width: '100%',

    boxSizing: 'border-box',

    padding: '12px 42px 12px 40px',

    border:
      '1px solid #D9DFEA',

    borderRadius: '9px',

    fontSize: '13px',

    color: '#1F2937',

    background: '#FFFFFF',

    outline: 'none',

    transition: 'all 0.2s ease'

  },

  clearSearch: {

    position: 'absolute',

    right: '9px',

    width: '26px',

    height: '26px',

    borderRadius: '7px',

    border: 'none',

    background: '#F1F5F9',

    color: '#64748B',

    cursor: 'pointer',

    fontSize: '18px',

    lineHeight: '1'

  },

  filterBox: {

    display: 'flex',

    alignItems: 'center',

    gap: '11px',

    border:
      '1px solid #D9DFEA',

    borderRadius: '9px',

    padding: '7px 11px',

    background: '#FFFFFF'

  },

  filterIcon: {

    width: '32px',

    height: '32px',

    borderRadius: '8px',

    background: '#F1F5F9',

    color: '#64748B',

    display: 'flex',

    alignItems: 'center',

    justifyContent: 'center',

    flexShrink: 0

  },

  selectWrapper: {

    flex: 1,

    minWidth: 0

  },

  filterLabel: {

    display: 'block',

    fontSize: '10px',

    color: '#7A8497',

    fontWeight: '650',

    textTransform: 'uppercase',

    marginBottom: '1px'

  },

  selectFilter: {

    width: '100%',

    border: 'none',

    outline: 'none',

    background: 'transparent',

    color: '#25324A',

    fontSize: '13px',

    fontWeight: '600',

    cursor: 'pointer',

    padding: '2px 0'

  },

  // ==========================================================
  // RESULTS
  // ==========================================================

  resultBar: {

    display: 'flex',

    justifyContent: 'space-between',

    alignItems: 'center',

    gap: '10px',

    marginBottom: '12px',

    padding: '0 3px'

  },

  resultLabel: {

    fontSize: '12px',

    color: '#7A8497',

    marginRight: '8px'

  },

  resultCount: {

    fontSize: '14px',

    color: '#1E3A8A',

    fontWeight: '750',

    marginRight: '4px'

  },

  resultText: {

    fontSize: '12px',

    color: '#7A8497'

  },

  activeFilter: {

    display: 'inline-flex',

    alignItems: 'center',

    background: '#EFF6FF',

    color: '#1D4ED8',

    border:
      '1px solid #BFDBFE',

    borderRadius: '999px',

    padding: '5px 9px',

    fontSize: '10px',

    fontWeight: '700'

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

    overflow: 'hidden'

  },

  tableContainer: {

    width: '100%',

    overflowX: 'auto'

  },

  table: {

    width: '100%',

    minWidth: '1050px',

    borderCollapse: 'separate',

    borderSpacing: 0,

    textAlign: 'left'

  },

  th: {

    background: '#F7F9FC',

    padding: '14px 16px',

    fontSize: '10px',

    fontWeight: '750',

    color: '#6B7280',

    textTransform: 'uppercase',

    letterSpacing: '0.5px',

    borderBottom:
      '1px solid #E5E9F0',

    whiteSpace: 'nowrap'

  },

  td: {

    padding: '15px 16px',

    fontSize: '12px',

    color: '#4B5563',

    borderBottom:
      '1px solid #EEF1F5',

    verticalAlign: 'middle'

  },

  tdDate: {

    padding: '15px 16px',

    borderBottom:
      '1px solid #EEF1F5',

    verticalAlign: 'middle',

    whiteSpace: 'nowrap'

  },

  tdObservation: {

    padding: '15px 16px',

    borderBottom:
      '1px solid #EEF1F5',

    color: '#64748B',

    fontSize: '12px',

    maxWidth: '260px',

    verticalAlign: 'middle'

  },

  tableRow: {

    transition:
      'background-color 0.15s ease'

  },

  // ==========================================================
  // DATE
  // ==========================================================

  dateCell: {

    display: 'flex',

    alignItems: 'center',

    gap: '9px'

  },

  dateIcon: {

    width: '31px',

    height: '31px',

    borderRadius: '8px',

    background: '#F8FAFC',

    color: '#64748B',

    display: 'flex',

    alignItems: 'center',

    justifyContent: 'center',

    border:
      '1px solid #E2E8F0',

    flexShrink: 0

  },

  dateMain: {

    display: 'block',

    color: '#374151',

    fontSize: '12px',

    fontWeight: '650'

  },

  dateTime: {

    display: 'block',

    color: '#9CA3AF',

    fontSize: '10px',

    marginTop: '2px'

  },

  // ==========================================================
  // DFD
  // ==========================================================

  dfdTag: {

    display: 'inline-flex',

    alignItems: 'center',

    background: '#EFF6FF',

    color: '#1D4ED8',

    fontWeight: '700',

    padding: '6px 9px',

    borderRadius: '7px',

    border:
      '1px solid #BFDBFE',

    fontSize: '11px',

    whiteSpace: 'nowrap'

  },

  // ==========================================================
  // ACTION
  // ==========================================================

  actionCell: {

    display: 'flex',

    alignItems: 'center',

    gap: '8px'

  },

  actionDot: {

    width: '7px',

    height: '7px',

    borderRadius: '50%',

    background: '#2563EB',

    flexShrink: 0

  },

  actionText: {

    color: '#25324A',

    fontSize: '12px',

    fontWeight: '650'

  },

  // ==========================================================
  // USER
  // ==========================================================

  userCell: {

    display: 'flex',

    alignItems: 'center',

    gap: '9px'

  },

  userAvatar: {

    width: '32px',

    height: '32px',

    borderRadius: '9px',

    display: 'flex',

    alignItems: 'center',

    justifyContent: 'center',

    background:
      'linear-gradient(135deg, #DBEAFE, #EFF6FF)',

    color: '#1D4ED8',

    border:
      '1px solid #BFDBFE',

    fontSize: '10px',

    fontWeight: '750',

    flexShrink: 0

  },

  userName: {

    display: 'block',

    color: '#374151',

    fontSize: '12px',

    fontWeight: '650'

  },

  userRole: {

    display: 'block',

    color: '#9CA3AF',

    fontSize: '10px',

    marginTop: '2px'

  },

  // ==========================================================
  // OBSERVATION
  // ==========================================================

  observation: {

    display: 'block',

    overflow: 'hidden',

    textOverflow: 'ellipsis',

    whiteSpace: 'nowrap'

  },

  noObservation: {

    color: '#A1A1AA',

    fontStyle: 'italic',

    fontSize: '11px'

  },

  // ==========================================================
  // EMPTY / LOADING
  // ==========================================================

  emptyCell: {

    textAlign: 'center',

    padding: '55px 20px',

    color: '#64748B'

  },

  loadingBox: {

    display: 'flex',

    flexDirection: 'column',

    alignItems: 'center',

    justifyContent: 'center',

    gap: '12px',

    fontSize: '13px',

    color: '#64748B'

  },

  loadingIcon: {

    color: '#2563EB',

    animation:
      'spin 1s linear infinite'

  },

  emptyBox: {

    display: 'flex',

    flexDirection: 'column',

    alignItems: 'center',

    justifyContent: 'center',

    gap: '7px'

  },

  emptyIcon: {

    width: '55px',

    height: '55px',

    borderRadius: '14px',

    display: 'flex',

    alignItems: 'center',

    justifyContent: 'center',

    background: '#F1F5F9',

    color: '#94A3B8',

    marginBottom: '5px'

  },

  emptyButton: {

    marginTop: '10px',

    border: '1px solid #BFDBFE',

    background: '#EFF6FF',

    color: '#1D4ED8',

    padding: '8px 12px',

    borderRadius: '8px',

    cursor: 'pointer',

    fontSize: '11px',

    fontWeight: '650'

  }

};

export default HistoriquePage;