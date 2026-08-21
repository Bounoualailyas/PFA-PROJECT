import React, { useEffect, useState } from "react";
import {
  Search,
  Clock,
  Eye,
  RefreshCw,
  FileText,
  User,
  CheckCircle,
  AlertCircle,
  XCircle,
  Calendar
} from "lucide-react";

import agentService from "../services/agentService";

function AgentHistorique() {
  const [dossiers, setDossiers] = useState([]);
  const [selectedDemande, setSelectedDemande] = useState(null);
  const [historique, setHistorique] = useState([]);

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [loadingHistorique, setLoadingHistorique] = useState(false);
  const [error, setError] = useState("");

  // =====================================================
  // CHARGER LES DOSSIERS AFFECTÉS À L'AGENT
  // =====================================================

  const chargerDossiers = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await agentService.getDossiersAffectes();
      setDossiers(Array.isArray(data) ? data : []);

    } catch (err) {
      console.error("Erreur récupération dossiers agent :", err);
      setError(
        err.response?.data?.message ||
        "Impossible de récupérer vos dossiers."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    chargerDossiers();
  }, []);

  // =====================================================
  // AFFICHER L'HISTORIQUE D'UN DOSSIER SÉLECTIONNÉ
  // =====================================================

  const afficherHistorique = async (numeroDfd) => {
    try {
      setLoadingHistorique(true);
      setError("");

      // Recherche du dossier dans la liste locale ou appel API si nécessaire
      const dossierTrouve = dossiers.find(d => (d.numeroDfd || d.numeroDemande) === numeroDfd);

      if (dossierTrouve) {
        setSelectedDemande(dossierTrouve);
        setHistorique(
          Array.isArray(dossierTrouve.historiques)
            ? dossierTrouve.historiques
            : []
        );
      } else {
        // Fallback si besoin via un appel unitaire (selon l'API agentService)
        const data = await agentService.getDossierByNumero ? await agentService.getDossierByNumero(numeroDfd) : dossierTrouve;
        setSelectedDemande(data);
        setHistorique(Array.isArray(data?.historiques) ? data.historiques : []);
      }

    } catch (err) {
      console.error("Erreur récupération historique :", err);
      setError("Impossible de récupérer l'historique du dossier.");
      setHistorique([]);
    } finally {
      setLoadingHistorique(false);
    }
  };

  // =====================================================
  // RECHERCHE
  // =====================================================

  const dossiersFiltres = dossiers.filter((demande) => {
    const recherche = search.toLowerCase().trim();
    if (!recherche) return true;

    const num = demande.numeroDfd || demande.numeroDemande || "";
    const etat = demande.etat || "";
    const expediteur = demande.expediteur || "";

    return (
      num.toLowerCase().includes(recherche) ||
      etat.toString().toLowerCase().includes(recherche) ||
      expediteur.toLowerCase().includes(recherche)
    );
  });

  // =====================================================
  // FORMAT DATE
  // =====================================================

  const formatDate = (date) => {
    if (!date) return "-";
    try {
      return new Date(date).toLocaleString("fr-FR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch {
      return date;
    }
  };

  // =====================================================
  // STYLE ÉTAT
  // =====================================================

  const getEtatStyle = (etat) => {
    switch (etat) {
      case "NOUVEAU":
        return { background: "#eff6ff", color: "#1d4ed8" };
      case "SOUMISE_MCE":
        return { background: "#fff7ed", color: "#c2410c" };
      case "AFFECTEE_AGENT":
        return { background: "#f0fdf4", color: "#15803d" };
      case "VALIDEE":
        return { background: "#ecfdf5", color: "#047857" };
      case "REFUSEE":
        return { background: "#fef2f2", color: "#dc2626" };
      case "COMPLET":
        return { background: "#f5f3ff", color: "#7c3aed" };
      default:
        return { background: "#f1f5f9", color: "#475569" };
    }
  };

  // =====================================================
  // ICÔNE ÉTAT
  // =====================================================

  const getEtatIcon = (etat) => {
    if (etat === "VALIDEE" || etat === "COMPLET") {
      return <CheckCircle size={17} />;
    }
    if (etat === "REFUSEE") {
      return <XCircle size={17} />;
    }
    return <AlertCircle size={17} />;
  };

  const numeroActuel = selectedDemande?.numeroDfd || selectedDemande?.numeroDemande;

  return (
    <div style={styles.container}>
      {/* HEADER */}
      <div style={styles.header}>
        <div>
          <div style={styles.titleRow}>
            <Clock size={30} color="#00438b" />
            <h1 style={styles.title}>Mon Historique d'Actions</h1>
          </div>
          <p style={styles.subtitle}>
            Consultez le suivi et la chronologie des opérations réalisées sur vos dossiers affectés.
          </p>
        </div>
        <button type="button" onClick={chargerDossiers} style={styles.refreshButton}>
          <RefreshCw size={17} />
          Actualiser
        </button>
      </div>

      {/* ERREUR */}
      {error && (
        <div style={styles.errorAlert}>
          <AlertCircle size={19} />
          <span>{error}</span>
        </div>
      )}

      {/* RECHERCHE */}
      <div style={styles.searchBox}>
        <Search size={20} color="#64748b" />
        <input
          type="text"
          placeholder="Rechercher par N° dossier, état, expéditeur..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.searchInput}
        />
      </div>

      {/* CONTENU PRINCIPAL */}
      <div style={styles.content}>
        {/* LISTE DES DOSSIERS DE L'AGENT */}
        <div style={styles.leftCard}>
          <div style={styles.cardHeader}>
            <div>
              <h2 style={styles.cardTitle}>Mes Dossiers</h2>
              <p style={styles.cardSubtitle}>Sélectionnez un dossier</p>
            </div>
            <span style={styles.counter}>{dossiersFiltres.length}</span>
          </div>

          <div style={styles.demandesList}>
            {loading ? (
              <div style={styles.loading}>
                <RefreshCw size={22} style={styles.loadingIcon} />
                <span>Chargement de vos dossiers...</span>
              </div>
            ) : dossiersFiltres.length === 0 ? (
              <div style={styles.empty}>
                <FileText size={40} color="#94a3b8" />
                <p>Aucun dossier trouvé.</p>
              </div>
            ) : (
              dossiersFiltres.map((demande) => {
                const numDfd = demande.numeroDfd || demande.numeroDemande;
                const selected = numeroActuel === numDfd;
                const etatStyle = getEtatStyle(demande.etat);

                return (
                  <div
                    key={numDfd}
                    onClick={() => afficherHistorique(numDfd)}
                    style={{
                      ...styles.demandeItem,
                      ...(selected ? styles.demandeItemSelected : {})
                    }}
                  >
                    <div style={styles.demandeIcon}>
                      <FileText size={20} color="#00438b" />
                    </div>

                    <div style={styles.demandeInfoContainer}>
                      <strong style={styles.numeroDfd}>{numDfd}</strong>
                      <div style={styles.demandeDate}>
                        Créé le {formatDate(demande.dateCreation)}
                      </div>
                      <span
                        style={{
                          ...styles.etatBadge,
                          backgroundColor: etatStyle.background,
                          color: etatStyle.color
                        }}
                      >
                        {getEtatIcon(demande.etat)}
                        {demande.etat || "INCONNU"}
                      </span>
                    </div>

                    <Eye size={18} color={selected ? "#00438b" : "#94a3b8"} />
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* TIMELINE DE L'HISTORIQUE DU DOSSIER SÉLECTIONNÉ */}
        <div style={styles.rightCard}>
          <div style={styles.cardHeader}>
            <div>
              <h2 style={styles.cardTitle}>Chronologie du Dossier</h2>
              {selectedDemande && (
                <p style={styles.cardSubtitle}>
                  Dossier :
                  <strong style={{ color: "#00438b", marginLeft: "5px" }}>
                    {numeroActuel}
                  </strong>
                </p>
              )}
            </div>
          </div>

          {!selectedDemande ? (
            <div style={styles.emptyHistorique}>
              <Clock size={55} color="#cbd5e1" />
              <h3 style={styles.emptyHistoriqueTitle}>Aucun dossier sélectionné</h3>
              <p style={styles.emptyHistoriqueText}>
                Sélectionnez un dossier dans la liste de gauche pour afficher son journal d'historique détaillé.
              </p>
            </div>
          ) : loadingHistorique ? (
            <div style={styles.loading}>
              <RefreshCw size={22} style={styles.loadingIcon} />
              <span>Chargement de l'historique...</span>
            </div>
          ) : historique.length === 0 ? (
            <div style={styles.emptyHistorique}>
              <Clock size={50} color="#cbd5e1" />
              <h3 style={styles.emptyHistoriqueTitle}>Aucun historique enregistré</h3>
              <p style={styles.emptyHistoriqueText}>
                Aucune action n'a encore été tracée pour ce dossier.
              </p>
            </div>
          ) : (
            <div style={styles.timeline}>
              {historique
                .slice()
                .sort((a, b) => new Date(b.dateAction) - new Date(a.dateAction))
                .map((item, index) => {
                  const etatStyle = getEtatStyle(item.etatAtteint);

                  return (
                    <div key={item.numeroEchange || index} style={styles.timelineItem}>
                      {index < historique.length - 1 && (
                        <div style={styles.timelineLine} />
                      )}
                      <div
                        style={{
                          ...styles.timelineDot,
                          backgroundColor: etatStyle.color
                        }}
                      />
                      <div style={styles.timelineContent}>
                        <div style={styles.timelineHeader}>
                          <span
                            style={{
                              ...styles.etatBadge,
                              backgroundColor: etatStyle.background,
                              color: etatStyle.color
                            }}
                          >
                            {getEtatIcon(item.etatAtteint)}
                            {item.etatAtteint || "ACTION"}
                          </span>
                          <span style={styles.date}>
                            {formatDate(item.dateAction)}
                          </span>
                        </div>

                        <div style={styles.observation}>
                          <strong style={styles.observationTitle}>Observation / Action</strong>
                          <p style={styles.observationText}>
                            {item.observation || item.action || "Aucune observation"}
                          </p>
                        </div>

                        <div style={styles.userInfo}>
                          <User size={15} />
                          <span>Intervenant / Rôle :</span>
                          <strong>{item.fonction || item.utilisateur || "AGENT"}</strong>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// =====================================================
// STYLES (Reprenant la charte graphique homogène)
// =====================================================

const styles = {
  container: {
    padding: "30px",
    maxWidth: "1450px",
    margin: "0 auto",
    fontFamily: '"Inter", "Segoe UI", Roboto, sans-serif',
    color: "#1e293b",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "25px",
  },
  titleRow: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  title: {
    margin: 0,
    fontSize: "29px",
    fontWeight: "700",
    color: "#1e293b",
  },
  subtitle: {
    margin: "8px 0 0 42px",
    color: "#64748b",
    fontSize: "14px",
  },
  refreshButton: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "10px 17px",
    backgroundColor: "#00438b",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
  },
  errorAlert: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
    padding: "12px 16px",
    marginBottom: "20px",
    backgroundColor: "#fff5f5",
    color: "#c53030",
    border: "1px solid #fed7d7",
    borderRadius: "8px",
    fontSize: "14px",
  },
  searchBox: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "10px",
    padding: "12px 16px",
    marginBottom: "25px",
    boxShadow: "0 1px 3px rgba(15, 23, 42, 0.04)",
  },
  searchInput: {
    width: "100%",
    border: "none",
    outline: "none",
    fontSize: "14px",
    color: "#1e293b",
    backgroundColor: "transparent",
  },
  content: {
    display: "grid",
    gridTemplateColumns: "minmax(350px, 0.85fr) minmax(500px, 1.4fr)",
    gap: "25px",
    alignItems: "start",
  },
  leftCard: {
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    overflow: "hidden",
    boxShadow: "0 2px 6px rgba(15, 23, 42, 0.04)",
  },
  rightCard: {
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    minHeight: "560px",
    overflow: "hidden",
    boxShadow: "0 2px 6px rgba(15, 23, 42, 0.04)",
  },
  cardHeader: {
    padding: "18px 20px",
    borderBottom: "1px solid #e2e8f0",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitle: {
    margin: 0,
    fontSize: "18px",
    fontWeight: "700",
    color: "#1e293b",
  },
  cardSubtitle: {
    margin: "5px 0 0",
    color: "#64748b",
    fontSize: "12px",
  },
  counter: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: "28px",
    height: "28px",
    padding: "0 8px",
    borderRadius: "20px",
    backgroundColor: "#e0edff",
    color: "#00438b",
    fontSize: "13px",
    fontWeight: "700",
  },
  demandesList: {
    maxHeight: "650px",
    overflowY: "auto",
  },
  demandeItem: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    paddingTop: "16px",
    paddingRight: "18px",
    paddingBottom: "16px",
    paddingLeft: "18px",
    borderBottom: "1px solid #f1f5f9",
    cursor: "pointer",
    transition: "all 0.2s",
  },
  demandeItemSelected: {
    backgroundColor: "#eff6ff",
    borderLeft: "4px solid #00438b",
    paddingLeft: "14px",
  },
  demandeIcon: {
    width: "38px",
    height: "38px",
    borderRadius: "9px",
    backgroundColor: "#eff6ff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  demandeInfoContainer: {
    flex: 1,
    minWidth: 0,
  },
  numeroDfd: {
    display: "block",
    fontSize: "14px",
    color: "#00438b",
    marginBottom: "5px",
  },
  demandeDate: {
    color: "#64748b",
    fontSize: "11px",
    marginBottom: "7px",
  },
  etatBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "5px",
    padding: "4px 8px",
    borderRadius: "20px",
    fontSize: "10px",
    fontWeight: "700",
  },
  loading: {
    minHeight: "250px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "column",
    gap: "12px",
    color: "#64748b",
    fontSize: "14px",
  },
  loadingIcon: {
    animation: "spin 1s linear infinite",
  },
  empty: {
    minHeight: "250px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "column",
    gap: "10px",
    color: "#94a3b8",
    fontSize: "14px",
  },
  emptyHistorique: {
    minHeight: "470px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "column",
    gap: "8px",
    color: "#94a3b8",
    textAlign: "center",
    padding: "30px",
  },
  emptyHistoriqueTitle: {
    margin: "10px 0 0",
    color: "#475569",
    fontSize: "17px",
  },
  emptyHistoriqueText: {
    margin: 0,
    fontSize: "13px",
    maxWidth: "350px",
  },
  timeline: {
    padding: "25px 28px",
  },
  timelineItem: {
    display: "flex",
    position: "relative",
    gap: "15px",
    paddingBottom: "25px",
  },
  timelineLine: {
    position: "absolute",
    left: "6px",
    top: "17px",
    bottom: 0,
    width: "2px",
    backgroundColor: "#e2e8f0",
  },
  timelineDot: {
    width: "14px",
    height: "14px",
    borderRadius: "50%",
    flexShrink: 0,
    marginTop: "4px",
    border: "3px solid #ffffff",
    boxShadow: "0 0 0 2px #e2e8f0",
    zIndex: 2,
  },
  timelineContent: {
    flex: 1,
    backgroundColor: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: "10px",
    padding: "15px 17px",
  },
  timelineHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    marginBottom: "14px",
  },
  date: {
    color: "#64748b",
    fontSize: "11px",
    whiteSpace: "nowrap",
  },
  observation: {
    borderTop: "1px solid #e2e8f0",
    paddingTop: "11px",
  },
  observationTitle: {
    fontSize: "12px",
    color: "#475569",
  },
  observationText: {
    margin: "5px 0 0",
    fontSize: "13px",
    lineHeight: "1.5",
    color: "#334155",
  },
  userInfo: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    marginTop: "12px",
    paddingTop: "10px",
    borderTop: "1px solid #e2e8f0",
    color: "#64748b",
    fontSize: "11px",
  }
};

export default AgentHistorique;