import React, { useState, useEffect } from "react";
import {
  FileText,
  Clock,
  UserCheck,
  Search,
  Filter,
  RefreshCw,
  UserPlus,
  BarChart3,
  XCircle,
  Download,
} from "lucide-react";

import superviseurService from "../services/superviseurService";
import SuperviseurStats from "../components/SuperviseurStats";
import "./SuperviseurDashboard.css";

const SuperviseurDashboard = () => {
  const [activeTab, setActiveTab] = useState("attente");

  const [dossiers, setDossiers] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAgentFilter, setSelectedAgentFilter] = useState("");

  const [selectedDossier, setSelectedDossier] = useState(null);
  const [selectedAgentEmail, setSelectedAgentEmail] = useState("");
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assigning, setAssigning] = useState(false);

  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [rejecting, setRejecting] = useState(false);

  useEffect(() => {
    const token = sessionStorage.getItem("accessToken");

    if (!token) {
      window.location.replace("/login-superviseur");
      return;
    }
    if (activeTab !== "stats") {
      chargerDonnees();
    }
  }, [activeTab]);

  const chargerDonnees = async () => {
    try {
      setLoading(true);
      setError("");

      const [dossiersData, agentsData] = await Promise.all([
        activeTab === "attente"
          ? superviseurService.getDemandesEnAttente()
          : superviseurService.getDemandesAffectees(),
        superviseurService.getAgents(),
      ]);

      setDossiers(dossiersData || []);
      setAgents(agentsData || []);
    } catch (err) {
      console.error("Erreur lors du chargement :", err);
      setError("Impossible de charger les données. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = async () => {
    try {
      setExporting(true);
      await superviseurService.exporterCsv();
    } catch (err) {
      console.error("Erreur lors de l'exportation CSV :", err);
      alert("Erreur lors de l'exportation du fichier CSV.");
    } finally {
      setExporting(false);
    }
  };

  const handleOpenAssignModal = (dossier) => {
    setSelectedDossier(dossier);
    // Supporte agentId (provenant du backend) ou agentEmail
    setSelectedAgentEmail(dossier.agentId || dossier.agentEmail || "");
    setShowAssignModal(true);
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!selectedAgentEmail) return;

    const numeroDfd =
      selectedDossier.numeroDemande || selectedDossier.numeroDfd;

    try {
      setAssigning(true);
      if (activeTab === "attente") {
        await superviseurService.affecterAgent(numeroDfd, selectedAgentEmail);
      } else {
        await superviseurService.reaffecterAgent(numeroDfd, selectedAgentEmail);
      }
      setShowAssignModal(false);
      setSelectedDossier(null);
      chargerDonnees();
    } catch (err) {
      console.error("Erreur lors de l'affectation :", err);
      alert("Erreur lors de l'affectation de l'agent.");
    } finally {
      setAssigning(false);
    }
  };

  const handleOpenRejectModal = (dossier) => {
    setSelectedDossier(dossier);
    setRejectReason("");
    setShowRejectModal(true);
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectReason.trim()) return;

    const numeroDfd =
      selectedDossier.numeroDemande || selectedDossier.numeroDfd;

    try {
      setRejecting(true);
      await superviseurService.rejeterDemande(numeroDfd, rejectReason);
      setShowRejectModal(false);
      setSelectedDossier(null);
      chargerDonnees();
    } catch (err) {
      console.error("Erreur lors du rejet :", err);
      alert("Erreur lors du rejet de la demande.");
    } finally {
      setRejecting(false);
    }
  };

  const dossiersFiltres = dossiers.filter((d) => {
    const num = d.numeroDemande || d.numeroDfd || "";
    const nom = d.demandeurNom || d.nomDemandeur || "";
    const entreprise = d.entreprise || d.raisonSociale || "";
    const agentEmail = d.agentId || d.agentEmail || "";

    const matchSearch =
      num.toLowerCase().includes(searchTerm.toLowerCase()) ||
      nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entreprise.toLowerCase().includes(searchTerm.toLowerCase());

    const matchAgent = selectedAgentFilter
      ? agentEmail === selectedAgentFilter
      : true;

    return matchSearch && matchAgent;
  });

  return (
    <div className="superviseur-container">
      <div className="superviseur-header">
        <div>
          <h1>Espace Superviseur</h1>
          <p>Gestion, affectation et suivi des demandes de franchise</p>
        </div>
        <div className="header-actions">
          <button
            className="btn-export"
            onClick={handleExportCSV}
            disabled={exporting}
          >
            <Download size={18} />
            {exporting ? "Export..." : "Exporter CSV"}
          </button>
          <button className="btn-refresh" onClick={chargerDonnees}>
            <RefreshCw size={18} /> Actualiser
          </button>
        </div>
      </div>

      <div className="dashboard-tabs">
        <button
          className={activeTab === "attente" ? "tab active" : "tab"}
          onClick={() => setActiveTab("attente")}
        >
          <Clock size={18} />
          En attente d'affectation
        </button>
        <button
          className={activeTab === "affectees" ? "tab active" : "tab"}
          onClick={() => setActiveTab("affectees")}
        >
          <UserCheck size={18} />
          Dossiers affectés
        </button>
        <button
          className={activeTab === "stats" ? "tab active" : "tab"}
          onClick={() => setActiveTab("stats")}
        >
          <BarChart3 size={18} />
          Statistiques
        </button>
      </div>

      {activeTab === "stats" ? (
        <SuperviseurStats />
      ) : (
        <>
          <div className="toolbar-card">
            <div className="search-box">
              <Search size={18} className="search-icon" />
              <input
                type="text"
                placeholder="Rechercher par N° dossier, nom ou entreprise..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {activeTab === "affectees" && (
              <div className="filter-box">
                <Filter size={18} />
                <select
                  value={selectedAgentFilter}
                  onChange={(e) => setSelectedAgentFilter(e.target.value)}
                >
                  <option value="">Tous les agents</option>
                  {agents.map((agent, index) => {
                    const email = agent.email || agent;
                    const label = agent.nom
                      ? `${agent.nom} ${agent.prenom || ""}`
                      : email;
                    return (
                      <option key={agent.id || email || index} value={email}>
                        {label}
                      </option>
                    );
                  })}
                </select>
              </div>
            )}
          </div>

          <div className="table-container">
            {loading ? (
              <div className="loading-state">
                <RefreshCw className="spin" size={32} />
                <p>Chargement des dossiers...</p>
              </div>
            ) : error ? (
              <div className="error-state">{error}</div>
            ) : dossiersFiltres.length === 0 ? (
              <div className="empty-state">
                <FileText size={48} />
                <p>Aucun dossier trouvé</p>
              </div>
            ) : (
              <table className="dossiers-table">
                <thead>
                  <tr>
                    <th>N° Dossier</th>
                    <th>Catégorie / Entreprise</th>
                    <th>Date</th>
                    <th>État</th>
                    {activeTab === "affectees" && <th>Agent assigné</th>}
                    <th className="actions-header">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {dossiersFiltres.map((dossier) => {
                    const numero = dossier.numeroDemande || dossier.numeroDfd;
                    const agentInfo =
                      dossier.agentId || dossier.agentEmail || "Non assigné";
                    const etat = dossier.etat || "INCONNU";

                    return (
                      <tr key={numero}>
                        <td>
                          <strong className="font-bold">{numero}</strong>
                        </td>
                        <td>
                          {dossier.entreprise ||
                            dossier.raisonSociale ||
                            dossier.categorie ||
                            "-"}
                        </td>
                        <td>
                          {dossier.dateCreation
                            ? new Date(dossier.dateCreation).toLocaleDateString(
                                "fr-FR",
                              )
                            : "-"}
                        </td>
                        <td>
                          <span className={`badge badge-${etat.toLowerCase()}`}>
                            {etat === "REFUSEE" && (
                              <XCircle size={14} style={{ marginRight: 4 }} />
                            )}
                            {etat}
                          </span>
                        </td>
                        {activeTab === "affectees" && (
                          <td>
                            <span className="agent-badge">
                              <UserCheck size={14} style={{ marginRight: 4 }} />
                              {agentInfo}
                            </span>
                          </td>
                        )}
                        <td>
                          <div className="actions-cell">
                            {activeTab === "attente" ? (
                              <>
                                <button
                                  className="btn-action btn-assign"
                                  onClick={() => handleOpenAssignModal(dossier)}
                                  title="Affecter à un agent"
                                >
                                  <UserPlus size={16} /> Affecter
                                </button>
                                <button
                                  className="btn-action btn-reject"
                                  onClick={() => handleOpenRejectModal(dossier)}
                                  title="Rejeter la demande"
                                >
                                  <XCircle size={16} /> Rejeter
                                </button>
                              </>
                            ) : (
                              <button
                                className="btn-action btn-assign"
                                onClick={() => handleOpenAssignModal(dossier)}
                                title="Réaffecter à un autre agent"
                              >
                                <UserPlus size={16} /> Réaffecter
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {/* MODALE D'AFFECTATION / RÉAFFECTATION */}
      {showAssignModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>
              {activeTab === "attente"
                ? "Affecter un agent"
                : "Réaffecter un agent"}
            </h3>
            <p>
              Dossier :{" "}
              <strong>
                {selectedDossier?.numeroDemande || selectedDossier?.numeroDfd}
              </strong>
            </p>
            <form onSubmit={handleAssignSubmit}>
              <div className="form-group">
                <label>Sélectionner un agent :</label>
                <select
                  value={selectedAgentEmail}
                  onChange={(e) => setSelectedAgentEmail(e.target.value)}
                  required
                >
                  <option value="">-- Choisir un agent --</option>
                  {agents.map((agent, index) => {
                    const email = agent.email || agent;
                    const label = agent.nom
                      ? `${agent.nom} ${agent.prenom || ""}`
                      : email;
                    return (
                      <option key={agent.id || email || index} value={email}>
                        {label}
                      </option>
                    );
                  })}
                </select>
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowAssignModal(false)}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={assigning}
                >
                  {assigning ? "En cours..." : "Confirmer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODALE DE REJET */}
      {showRejectModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Rejeter la demande</h3>
            <p>
              Dossier :{" "}
              <strong>
                {selectedDossier?.numeroDemande || selectedDossier?.numeroDfd}
              </strong>
            </p>
            <form onSubmit={handleRejectSubmit}>
              <div className="form-group">
                <label>Motif du rejet :</label>
                <textarea
                  className="form-control"
                  rows="4"
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Veuillez saisir le motif du rejet..."
                  required
                />
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowRejectModal(false)}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="btn-danger"
                  disabled={rejecting}
                >
                  {rejecting ? "Traitement..." : "Confirmer le rejet"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SuperviseurDashboard;
