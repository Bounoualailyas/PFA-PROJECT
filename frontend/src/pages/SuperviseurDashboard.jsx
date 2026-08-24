import React, {
  useEffect,
  useState
} from "react";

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
  Users,
  CheckCircle,
  Activity,
} from "lucide-react";

import superviseurService from "../services/superviseurService";

import "./SuperviseurDashboard.css";


const SuperviseurDashboard = () => {

  // =========================================================
  // ONGLET
  // =========================================================

  const [activeTab, setActiveTab] = useState("attente");


  // =========================================================
  // DONNEES
  // =========================================================

  const [dossiers, setDossiers] = useState([]);
  const [agents, setAgents] = useState([]);
  const [stats, setStats] = useState(null);
  const [chargeAgents, setChargeAgents] = useState([]);


  // =========================================================
  // ETATS
  // =========================================================

  const [loading, setLoading] = useState(true);
  const [loadingStats, setLoadingStats] = useState(false);
  const [loadingCharge, setLoadingCharge] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");


  // =========================================================
  // RECHERCHE DOSSIERS
  // =========================================================

  const [searchTerm, setSearchTerm] = useState("");

  const [selectedAgentFilter, setSelectedAgentFilter] =
    useState("");


  // =========================================================
  // RECHERCHE CHARGE AGENTS
  // =========================================================

  const [searchAgentCharge, setSearchAgentCharge] =
    useState("");


  // =========================================================
  // MODALE AFFECTATION
  // =========================================================

  const [selectedDossier, setSelectedDossier] =
    useState(null);

  const [selectedAgentEmail, setSelectedAgentEmail] =
    useState("");

  const [showAssignModal, setShowAssignModal] =
    useState(false);

  const [assigning, setAssigning] =
    useState(false);


  // =========================================================
  // MODALE REJET
  // =========================================================

  const [showRejectModal, setShowRejectModal] =
    useState(false);

  const [rejectReason, setRejectReason] =
    useState("");

  const [rejecting, setRejecting] =
    useState(false);


  // =========================================================
  // AUTH + CHARGEMENT
  // =========================================================

  useEffect(() => {

    const token =
      sessionStorage.getItem("accessToken") ||
      sessionStorage.getItem("token");

    if (!token) {

      window.location.replace(
        "/login-superviseur"
      );

      return;
    }

    if (activeTab === "stats") {

      chargerStatistiques();

    } else if (activeTab === "charge") {

      chargerChargeAgents();

    } else {

      chargerDonnees();

    }

  }, [activeTab]);


  // =========================================================
  // CHARGER DEMANDES
  // =========================================================

  const chargerDonnees = async () => {

    try {

      setLoading(true);
      setError("");

      const [
        dossiersData,
        agentsData,
      ] = await Promise.all([

        activeTab === "attente"
          ? superviseurService.getDemandesEnAttente()
          : superviseurService.getDemandesAffectees(),

        superviseurService.getAgents(),

      ]);

      setDossiers(
        Array.isArray(dossiersData)
          ? dossiersData
          : []
      );

      setAgents(
        Array.isArray(agentsData)
          ? agentsData
          : []
      );

    } catch (err) {

      console.error(
        "Erreur chargement dossiers :",
        err
      );

      setError(
        "Impossible de charger les données."
      );

    } finally {

      setLoading(false);

    }

  };


  // =========================================================
  // CHARGER STATISTIQUES
  // =========================================================

  const chargerStatistiques = async () => {

    try {

      setLoadingStats(true);
      setError("");

      const data =
        await superviseurService.getStats();

      console.log(
        "✅ Statistiques backend :",
        data
      );

      setStats(
        data || null
      );

    } catch (err) {

      console.error(
        "Erreur statistiques :",
        err
      );

      setError(
        "Impossible de charger les statistiques."
      );

    } finally {

      setLoadingStats(false);

    }

  };


  // =========================================================
  // CHARGER CHARGE DES AGENTS
  // =========================================================

  const chargerChargeAgents = async () => {

    try {

      setLoadingCharge(true);
      setError("");

      console.log(
        "➡️ Chargement de la charge des agents..."
      );

      const data =
        await superviseurService.getChargeAgents();

      console.log(
        "✅ Charge agents reçue du backend :",
        data
      );

      if (Array.isArray(data)) {

        setChargeAgents(data);

      } else {

        console.warn(
          "⚠️ Le backend n'a pas retourné un tableau :",
          data
        );

        setChargeAgents([]);

      }

    } catch (err) {

      console.error(
        "❌ Erreur charge agents :",
        err
      );

      setChargeAgents([]);

      setError(
        "Impossible de charger la charge des agents."
      );

    } finally {

      setLoadingCharge(false);

    }

  };


  // =========================================================
  // EXPORT CSV
  // =========================================================

  const handleExportCSV = async () => {

    try {

      setExporting(true);

      await superviseurService.exporterCsv();

    } catch (err) {

      console.error(
        "Erreur export CSV :",
        err
      );

      alert(
        "Erreur lors de l'exportation du fichier CSV."
      );

    } finally {

      setExporting(false);

    }

  };


  // =========================================================
  // ACTUALISER
  // =========================================================

  const handleRefresh = () => {

    if (activeTab === "stats") {

      chargerStatistiques();

    } else if (activeTab === "charge") {

      chargerChargeAgents();

    } else {

      chargerDonnees();

    }

  };


  // =========================================================
  // MODALE AFFECTATION
  // =========================================================

  const handleOpenAssignModal = (dossier) => {

    setSelectedDossier(dossier);

    setSelectedAgentEmail(
      dossier.agentId ||
      dossier.agentEmail ||
      ""
    );

    setShowAssignModal(true);

  };


  // =========================================================
  // AFFECTER
  // =========================================================

  const handleAssignSubmit = async (e) => {

    e.preventDefault();

    if (!selectedAgentEmail) {
      return;
    }

    const numeroDfd =
      selectedDossier?.numeroDemande ||
      selectedDossier?.numeroDfd;

    if (!numeroDfd) {

      alert(
        "Numéro du dossier introuvable."
      );

      return;

    }

    try {

      setAssigning(true);

      if (activeTab === "attente") {

        await superviseurService.affecterAgent(
          numeroDfd,
          selectedAgentEmail
        );

      } else {

        await superviseurService.reaffecterAgent(
          numeroDfd,
          selectedAgentEmail
        );

      }

      setShowAssignModal(false);

      setSelectedDossier(null);

      setSelectedAgentEmail("");

      await chargerDonnees();

    } catch (err) {

      console.error(
        "Erreur affectation :",
        err
      );

      alert(
        "Erreur lors de l'affectation."
      );

    } finally {

      setAssigning(false);

    }

  };


  // =========================================================
  // MODALE REJET
  // =========================================================

  const handleOpenRejectModal = (dossier) => {

    setSelectedDossier(dossier);

    setRejectReason("");

    setShowRejectModal(true);

  };


  // =========================================================
  // REJET
  // =========================================================

  const handleRejectSubmit = async (e) => {

    e.preventDefault();

    if (!rejectReason.trim()) {
      return;
    }

    const numeroDfd =
      selectedDossier?.numeroDemande ||
      selectedDossier?.numeroDfd;

    if (!numeroDfd) {

      alert(
        "Numéro du dossier introuvable."
      );

      return;

    }

    try {

      setRejecting(true);

      await superviseurService.rejeterDemande(
        numeroDfd,
        rejectReason.trim()
      );

      setShowRejectModal(false);

      setSelectedDossier(null);

      setRejectReason("");

      await chargerDonnees();

    } catch (err) {

      console.error(
        "Erreur rejet :",
        err
      );

      alert(
        "Erreur lors du rejet."
      );

    } finally {

      setRejecting(false);

    }

  };


  // =========================================================
  // FILTRE DOSSIERS
  // =========================================================

  const dossiersFiltres =
    dossiers.filter((d) => {

      const num = String(
        d.numeroDemande ||
        d.numeroDfd ||
        ""
      );

      const nom = String(
        d.demandeurNom ||
        d.nomDemandeur ||
        ""
      );

      const entreprise = String(
        d.entreprise ||
        d.raisonSociale ||
        ""
      );

      const agentEmail = String(
        d.agentId ||
        d.agentEmail ||
        ""
      );

      const recherche =
        searchTerm
          .toLowerCase()
          .trim();

      const matchSearch =
        num.toLowerCase().includes(recherche) ||
        nom.toLowerCase().includes(recherche) ||
        entreprise.toLowerCase().includes(recherche);

      const matchAgent =
        selectedAgentFilter
          ? agentEmail === selectedAgentFilter
          : true;

      return (
        matchSearch &&
        matchAgent
      );

    });


  // =========================================================
  // FILTRE CHARGE DES AGENTS
  // =========================================================

  const chargeAgentsFiltres =
    chargeAgents.filter((agent) => {

      const recherche =
        searchAgentCharge
          .toLowerCase()
          .trim();

      if (!recherche) {
        return true;
      }

      const email =
        String(
          agent.agentEmail || ""
        ).toLowerCase();

      const nom =
        String(
          agent.nom || ""
        ).toLowerCase();

      const prenom =
        String(
          agent.prenom || ""
        ).toLowerCase();

      const nomComplet =
        `${nom} ${prenom}`.trim();

      return (
        email.includes(recherche) ||
        nom.includes(recherche) ||
        prenom.includes(recherche) ||
        nomComplet.includes(recherche)
      );

    });


  // =========================================================
  // RENDER
  // =========================================================

  return (

    <div className="superviseur-container">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="superviseur-header">

        <div>

          <h1>
            Espace Superviseur
          </h1>

          <p>
            Gestion, affectation et suivi
            des demandes de franchise
          </p>

        </div>

        <div className="header-actions">

          <button
            className="btn-export"
            onClick={handleExportCSV}
            disabled={exporting}
          >

            <Download size={18} />

            {exporting
              ? "Export..."
              : "Exporter CSV"}

          </button>

          <button
            className="btn-refresh"
            onClick={handleRefresh}
            disabled={
              loading ||
              loadingStats ||
              loadingCharge
            }
          >

            <RefreshCw
              size={18}
              className={
                loading ||
                loadingStats ||
                loadingCharge
                  ? "spin"
                  : ""
              }
            />

            Actualiser

          </button>

        </div>

      </div>


      {/* =====================================================
          TABS
      ===================================================== */}

      <div className="dashboard-tabs">

        <button
          className={
            activeTab === "attente"
              ? "tab active"
              : "tab"
          }
          onClick={() =>
            setActiveTab("attente")
          }
        >

          <Clock size={18} />

          En attente d'affectation

        </button>

        <button
          className={
            activeTab === "affectees"
              ? "tab active"
              : "tab"
          }
          onClick={() =>
            setActiveTab("affectees")
          }
        >

          <UserCheck size={18} />

          Dossiers affectés

        </button>

        <button
          className={
            activeTab === "charge"
              ? "tab active"
              : "tab"
          }
          onClick={() =>
            setActiveTab("charge")
          }
        >

          <Users size={18} />

          Charge des agents

        </button>

        <button
          className={
            activeTab === "stats"
              ? "tab active"
              : "tab"
          }
          onClick={() =>
            setActiveTab("stats")
          }
        >

          <BarChart3 size={18} />

          Statistiques

        </button>

      </div>


      {/* =====================================================
          STATISTIQUES
      ===================================================== */}

      {activeTab === "stats" && (

        <div className="statistics-container">

          {loadingStats ? (

            <div className="loading-state">

              <RefreshCw
                className="spin"
                size={32}
              />

              <p>
                Chargement des statistiques...
              </p>

            </div>

          ) : error ? (

            <div className="error-state">
              {error}
            </div>

          ) : (

            <div className="stats-grid">

              <div className="stat-card">

                <div className="stat-card-icon">
                  <FileText size={24} />
                </div>

                <div>

                  <span>
                    Total dossiers
                  </span>

                  <strong>
                    {Number(stats?.total ?? 0)}
                  </strong>

                </div>

              </div>


              <div className="stat-card">

                <div className="stat-card-icon">
                  <Clock size={24} />
                </div>

                <div>

                  <span>
                    En attente
                  </span>

                  <strong>
                    {Number(stats?.enAttente ?? 0)}
                  </strong>

                </div>

              </div>


              <div className="stat-card">

                <div className="stat-card-icon">
                  <UserCheck size={24} />
                </div>

                <div>

                  <span>
                    Affectés
                  </span>

                  <strong>
                    {Number(stats?.affectees ?? 0)}
                  </strong>

                </div>

              </div>


              <div className="stat-card">

                <div className="stat-card-icon">
                  <CheckCircle size={24} />
                </div>

                <div>

                  <span>
                    Validés
                  </span>

                  <strong>
                    {Number(stats?.validees ?? 0)}
                  </strong>

                </div>

              </div>


              <div className="stat-card">

                <div className="stat-card-icon">
                  <XCircle size={24} />
                </div>

                <div>

                  <span>
                    Refusés
                  </span>

                  <strong>
                    {Number(stats?.refusees ?? 0)}
                  </strong>

                </div>

              </div>

            </div>

          )}

        </div>

      )}


      {/* =====================================================
          CHARGE DES AGENTS
      ===================================================== */}

      {activeTab === "charge" && (

        <div className="charge-agents-card">

          {/* HEADER */}

          <div className="charge-header">

            <div>

              <div className="charge-title">

                <Users size={22} />

                <h2>
                  Charge des agents
                </h2>

              </div>

              <p>
                Répartition des dossiers
                affectés par agent
              </p>

            </div>

            <button
              className="btn-refresh-charge"
              onClick={chargerChargeAgents}
              disabled={loadingCharge}
            >

              <RefreshCw
                size={17}
                className={
                  loadingCharge
                    ? "spin"
                    : ""
                }
              />

              {loadingCharge
                ? "Chargement..."
                : "Actualiser"}

            </button>

          </div>


          {/* =================================================
              BARRE DE RECHERCHE AGENTS
          ================================================= */}

          <div className="charge-search-container">

            <div className="charge-search-box">

              <Search
                size={18}
                className="charge-search-icon"
              />

              <input
                type="text"
                value={searchAgentCharge}
                onChange={(e) =>
                  setSearchAgentCharge(
                    e.target.value
                  )
                }
                placeholder="Rechercher un agent par email, nom ou prénom..."
              />

              {searchAgentCharge && (

                <button
                  type="button"
                  className="charge-search-clear"
                  onClick={() =>
                    setSearchAgentCharge("")
                  }
                  aria-label="Effacer la recherche"
                >
                  ×
                </button>

              )}

            </div>

            <div className="charge-search-result">

              {chargeAgents.length > 0 && (

                <>
                  {chargeAgentsFiltres.length} agent
                  {chargeAgentsFiltres.length > 1
                    ? "s"
                    : ""}
                </>

              )}

            </div>

          </div>


          {/* ERREUR */}

          {error && (

            <div className="charge-error">
              {error}
            </div>

          )}


          {/* LOADING */}

          {loadingCharge ? (

            <div className="charge-loading">

              <RefreshCw
                size={30}
                className="spin"
              />

              <p>
                Chargement de la charge
                des agents...
              </p>

            </div>

          ) : chargeAgents.length === 0 ? (

            <div className="charge-empty">

              <Users size={48} />

              <h3>
                Aucun dossier affecté
              </h3>

              <p>
                Aucun agent ne possède
                actuellement de dossier.
              </p>

            </div>

          ) : chargeAgentsFiltres.length === 0 ? (

            <div className="charge-empty">

              <Search size={48} />

              <h3>
                Aucun agent trouvé
              </h3>

              <p>
                Aucun agent ne correspond
                à votre recherche.
              </p>

              <button
                type="button"
                className="btn-secondary"
                onClick={() =>
                  setSearchAgentCharge("")
                }
              >
                Effacer la recherche
              </button>

            </div>

          ) : (

            <div className="charge-table-wrapper">

              <table className="charge-agents-table">

                <thead>

                  <tr>

                    <th>
                      Agent
                    </th>

                    <th>
                      Total dossiers
                    </th>

                    <th>
                      En cours
                    </th>

                    <th>
                      Validés
                    </th>

                    <th>
                      Refusés
                    </th>

                    <th>
                      Charge
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {chargeAgentsFiltres.map(
                    (agent, index) => {

                      const total =
                        Number(
                          agent.totalDossiers ?? 0
                        );

                      const enCours =
                        Number(
                          agent.dossiersEnCours ?? 0
                        );

                      const valides =
                        Number(
                          agent.dossiersValides ?? 0
                        );

                      const refuses =
                        Number(
                          agent.dossiersRefuses ?? 0
                        );

                      const pourcentage =
                        Number(
                          agent.pourcentageCharge ?? 0
                        );

                      const pourcentageSafe =
                        Math.min(
                          Math.max(
                            pourcentage,
                            0
                          ),
                          100
                        );

                      console.log(
                        "📊 Agent charge :",
                        {
                          email: agent.agentEmail,
                          total,
                          enCours,
                          valides,
                          refuses,
                          pourcentage
                        }
                      );

                      return (

                        <tr
                          key={
                            agent.agentEmail ||
                            index
                          }
                        >

                          {/* AGENT */}

                          <td>

                            <div className="agent-cell">

                              <div className="agent-avatar">

                                <Users size={17} />

                              </div>

                              <div>

                                <strong>
                                  {
                                    agent.nom
                                      ? `${agent.nom} ${
                                          agent.prenom || ""
                                        }`
                                      : agent.agentEmail ||
                                        "Agent"
                                  }
                                </strong>

                                {agent.nom && agent.agentEmail && (

                                  <small className="agent-email">
                                    {agent.agentEmail}
                                  </small>

                                )}

                              </div>

                            </div>

                          </td>


                          {/* TOTAL */}

                          <td>

                            <strong>
                              {total}
                            </strong>

                          </td>


                          {/* EN COURS */}

                          <td>

                            <span
                              className={
                                "charge-badge " +
                                "charge-progress-badge"
                              }
                            >

                              <Activity size={14} />

                              {enCours}

                            </span>

                          </td>


                          {/* VALIDES */}

                          <td>

                            <span
                              className={
                                "charge-badge " +
                                "charge-valid-badge"
                              }
                            >

                              <CheckCircle size={14} />

                              {valides}

                            </span>

                          </td>


                          {/* REFUSES */}

                          <td>

                            <span
                              className={
                                "charge-badge " +
                                "charge-refused-badge"
                              }
                            >

                              <XCircle size={14} />

                              {refuses}

                            </span>

                          </td>


                          {/* CHARGE */}

                          <td>

                            <div className="charge-progress-container">

                              <div className="charge-progress-bar">

                                <div
                                  className="charge-progress-fill"
                                  style={{
                                    width:
                                      `${pourcentageSafe}%`
                                  }}
                                />

                              </div>

                              <strong>
                                {pourcentage.toFixed(2)}%
                              </strong>

                            </div>

                          </td>

                        </tr>

                      );

                    }
                  )}

                </tbody>

              </table>

            </div>

          )}

        </div>

      )}


      {/* =====================================================
          ONGLET DOSSIERS
      ===================================================== */}

      {(activeTab === "attente" ||
        activeTab === "affectees") && (

        <>

          <div className="toolbar-card">

            <div className="search-box">

              <Search
                size={18}
                className="search-icon"
              />

              <input
                type="text"
                placeholder="Rechercher par N° dossier, nom ou entreprise..."
                value={searchTerm}
                onChange={(e) =>
                  setSearchTerm(
                    e.target.value
                  )
                }
              />

            </div>

            {activeTab === "affectees" && (

              <div className="filter-box">

                <Filter size={18} />

                <select
                  value={selectedAgentFilter}
                  onChange={(e) =>
                    setSelectedAgentFilter(
                      e.target.value
                    )
                  }
                >

                  <option value="">
                    Tous les agents
                  </option>

                  {agents.map(
                    (agent, index) => {

                      const email =
                        agent.email ||
                        agent;

                      const label =
                        agent.nom
                          ? `${agent.nom} ${
                              agent.prenom || ""
                            }`
                          : email;

                      return (

                        <option
                          key={
                            agent.id ||
                            email ||
                            index
                          }
                          value={email}
                        >
                          {label}
                        </option>

                      );

                    }
                  )}

                </select>

              </div>

            )}

          </div>


          <div className="table-container">

            {loading ? (

              <div className="loading-state">

                <RefreshCw
                  className="spin"
                  size={32}
                />

                <p>
                  Chargement des dossierssssss...
                </p>

              </div>

            ) : error ? (

              <div className="error-state">
                {error}
              </div>

            ) : dossiersFiltres.length === 0 ? (

              <div className="empty-state">

                <FileText size={48} />

                <p>
                  Aucun dossier trouvé
                </p>

              </div>

            ) : (

              <table className="dossiers-table">

                <thead>

                  <tr>

                    <th>
                      N° Dossier
                    </th>

                    <th>
                      Catégorie / Entreprise
                    </th>

                    <th>
                      Date
                    </th>

                    <th>
                      État
                    </th>

                    {activeTab === "affectees" && (

                      <th>
                        Agent assigné
                      </th>

                    )}

                    <th>
                      Actions
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {dossiersFiltres.map(
                    (dossier, index) => {

                      const numero =
                        dossier.numeroDemande ||
                        dossier.numeroDfd ||
                        `DOSSIER-${index}`;

                      const agentInfo =
                        dossier.agentId ||
                        dossier.agentEmail ||
                        "Non assigné";

                      const etat =
                        dossier.etat ||
                        "INCONNU";

                      return (

                        <tr key={numero}>

                          <td>

                            <strong>
                              {numero}
                            </strong>

                          </td>

                          <td>

                            {
                              dossier.entreprise ||
                              dossier.raisonSociale ||
                              dossier.categorie ||
                              "-"
                            }

                          </td>

                          <td>

                            {
                              dossier.dateCreation
                                ? new Date(
                                    dossier.dateCreation
                                  ).toLocaleDateString(
                                    "fr-FR"
                                  )
                                : "-"
                            }

                          </td>

                          <td>

                            <span
                              className={
                                `badge badge-${String(
                                  etat
                                ).toLowerCase()}`
                              }
                            >

                              {etat === "REFUSEE" && (

                                <XCircle size={14} />

                              )}

                              {etat}

                            </span>

                          </td>

                          {activeTab === "affectees" && (

                            <td>

                              <span className="agent-badge">

                                <UserCheck size={14} />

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
                                    onClick={() =>
                                      handleOpenAssignModal(
                                        dossier
                                      )
                                    }
                                  >

                                    <UserPlus size={16} />

                                    Affecter

                                  </button>

                                  <button
                                    className="btn-action btn-reject"
                                    onClick={() =>
                                      handleOpenRejectModal(
                                        dossier
                                      )
                                    }
                                  >

                                    <XCircle size={16} />

                                    Rejeter

                                  </button>

                                </>

                              ) : (

                                <button
                                  className="btn-action btn-assign"
                                  onClick={() =>
                                    handleOpenAssignModal(
                                      dossier
                                    )
                                  }
                                >

                                  <UserPlus size={16} />

                                  Réaffecter

                                </button>

                              )}

                            </div>

                          </td>

                        </tr>

                      );

                    }
                  )}

                </tbody>

              </table>

            )}

          </div>

        </>

      )}


      {/* =====================================================
          MODALE AFFECTATION
      ===================================================== */}

      {showAssignModal && (

        <div
          className="modal-overlay"
          onClick={() =>
            setShowAssignModal(false)
          }
        >

          <div
            className="modal-content"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            <h3>

              {activeTab === "attente"
                ? "Affecter un agent"
                : "Réaffecter un agent"}

            </h3>

            <p>

              Dossier :

              <strong>

                {" "}
                {
                  selectedDossier?.numeroDemande ||
                  selectedDossier?.numeroDfd
                }

              </strong>

            </p>

            <form
              onSubmit={handleAssignSubmit}
            >

              <div className="form-group">

                <label>
                  Sélectionner un agent :
                </label>

                <select
                  value={selectedAgentEmail}
                  onChange={(e) =>
                    setSelectedAgentEmail(
                      e.target.value
                    )
                  }
                  required
                >

                  <option value="">
                    -- Choisir un agent --
                  </option>

                  {agents.map(
                    (agent, index) => {

                      const email =
                        agent.email ||
                        agent;

                      const label =
                        agent.nom
                          ? `${agent.nom} ${
                              agent.prenom || ""
                            }`
                          : email;

                      return (

                        <option
                          key={
                            agent.id ||
                            email ||
                            index
                          }
                          value={email}
                        >
                          {label}
                        </option>

                      );

                    }
                  )}

                </select>

              </div>

              <div className="modal-actions">

                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {

                    setShowAssignModal(false);

                    setSelectedDossier(null);

                  }}
                >

                  Annuler

                </button>

                <button
                  type="submit"
                  className="btn-primary"
                  disabled={assigning}
                >

                  {assigning
                    ? "En cours..."
                    : "Confirmer"}

                </button>

              </div>

            </form>

          </div>

        </div>

      )}


      {/* =====================================================
          MODALE REJET
      ===================================================== */}

      {showRejectModal && (

        <div
          className="modal-overlay"
          onClick={() =>
            setShowRejectModal(false)
          }
        >

          <div
            className="modal-content"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            <h3>
              Rejeter la demande
            </h3>

            <p>

              Dossier :

              <strong>

                {" "}
                {
                  selectedDossier?.numeroDemande ||
                  selectedDossier?.numeroDfd
                }

              </strong>

            </p>

            <form
              onSubmit={handleRejectSubmit}
            >

              <div className="form-group">

                <label>
                  Motif du rejet :
                </label>

                <textarea
                  rows="4"
                  value={rejectReason}
                  onChange={(e) =>
                    setRejectReason(
                      e.target.value
                    )
                  }
                  placeholder="Veuillez saisir le motif du rejet..."
                  required
                />

              </div>

              <div className="modal-actions">

                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {

                    setShowRejectModal(false);

                    setSelectedDossier(null);

                  }}
                >

                  Annuler

                </button>

                <button
                  type="submit"
                  className="btn-danger"
                  disabled={rejecting}
                >

                  {rejecting
                    ? "Traitement..."
                    : "Confirmer le rejet"}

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