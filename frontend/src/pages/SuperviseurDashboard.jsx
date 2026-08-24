import React, {
  useEffect,
  useMemo,
  useState,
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
  Eye,
  X,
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
  const [statsDemandes, setStatsDemandes] = useState([]);


  // =========================================================
  // LOADING / ERREUR
  // =========================================================

  const [loading, setLoading] = useState(true);
  const [loadingStats, setLoadingStats] = useState(false);
  const [loadingCharge, setLoadingCharge] = useState(false);
  const [loadingStatsDemandes, setLoadingStatsDemandes] =
    useState(false);

  const [exporting, setExporting] = useState(false);

  const [error, setError] = useState("");


  // =========================================================
  // RECHERCHE DOSSIERS
  // =========================================================

  const [searchTerm, setSearchTerm] = useState("");

  const [selectedAgentFilter, setSelectedAgentFilter] =
    useState("");


  // =========================================================
  // FILTRE STATISTIQUES
  // =========================================================

  const [statsFilter, setStatsFilter] =
    useState("TOTAL");

  const [statsSearch, setStatsSearch] =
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
  // MODALE DETAIL
  // =========================================================

  const [showDetailModal, setShowDetailModal] =
    useState(false);

  const [detailDossier, setDetailDossier] =
    useState(null);


  // =========================================================
  // INITIALISATION
  // =========================================================

  useEffect(() => {

    const token =
      sessionStorage.getItem("accessToken") ||
      sessionStorage.getItem("token");

    if (!token) {
      window.location.replace("/login-superviseur");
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
  // CHARGER DOSSIERS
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
      setLoadingStatsDemandes(true);
      setError("");

      const [
        statsData,
        attenteData,
        affecteesData,
      ] = await Promise.all([

        superviseurService.getStats(),

        superviseurService.getDemandesEnAttente(),

        superviseurService.getDemandesAffectees(),

      ]);

      setStats(
        statsData || null
      );

      const attente =
        Array.isArray(attenteData)
          ? attenteData
          : [];

      const affectees =
        Array.isArray(affecteesData)
          ? affecteesData
          : [];

      const toutesDemandes = [
        ...attente,
        ...affectees,
      ];

      const demandesUniques =
        toutesDemandes.filter(
          (dossier, index, array) => {

            const numero =
              dossier.numeroDemande ||
              dossier.numeroDfd ||
              dossier.id ||
              `index-${index}`;

            return (
              index ===
              array.findIndex(
                (d) =>
                  (
                    d.numeroDemande ||
                    d.numeroDfd ||
                    d.id
                  ) === numero
              )
            );

          }
        );

      setStatsDemandes(
        demandesUniques
      );

    } catch (err) {

      console.error(
        "Erreur statistiques :",
        err
      );

      setError(
        "Impossible de charger les statistiques."
      );

      setStatsDemandes([]);

    } finally {

      setLoadingStats(false);
      setLoadingStatsDemandes(false);

    }

  };


  // =========================================================
  // CHARGER CHARGE AGENTS
  // =========================================================

  const chargerChargeAgents = async () => {

    try {

      setLoadingCharge(true);
      setError("");

      const data =
        await superviseurService.getChargeAgents();

      console.log(
        "======================================"
      );

      console.log(
        "CHARGE AGENTS RECUE DU BACKEND :"
      );

      console.log(
        JSON.stringify(data, null, 2)
      );

      console.log(
        "======================================"
      );

      setChargeAgents(
        Array.isArray(data)
          ? data
          : []
      );

    } catch (err) {

      console.error(
        "Erreur charge agents :",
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
  // NORMALISATION CHARGE AGENT
  // =========================================================
  //
  // Cette fonction permet de gérer plusieurs noms
  // possibles envoyés par le backend.
  //
  // Exemple :
  //
  // dossiersEnCours
  // enCours
  // nombreEnCours
  //
  // seront tous reconnus.
  //
  // =========================================================

  const normaliserChargeAgent = (agent) => {

    const total =
      Number(
        agent.totalDossiers ??
        agent.total ??
        agent.nombreDossiers ??
        agent.totalDemandes ??
        0
      );


    const enCours =
      Number(
        agent.dossiersEnCours ??
        agent.enCours ??
        agent.nombreEnCours ??
        agent.dossiersEnCoursCount ??
        agent.dossiersEnCoursNombre ??
        agent.totalEnCours ??
        0
      );


    const complement =
      Number(
        agent.dossiersComplement ??
        agent.dossiersComplementDemande ??
        agent.complementDemande ??
        agent.complementsDemandes ??
        agent.nombreComplement ??
        agent.nombreComplements ??
        agent.totalComplement ??
        0
      );


    const valides =
      Number(
        agent.dossiersValides ??
        agent.dossiersValidees ??
        agent.valides ??
        agent.validees ??
        agent.nombreValides ??
        agent.nombreValidees ??
        agent.totalValides ??
        0
      );


    const refuses =
      Number(
        agent.dossiersRefuses ??
        agent.dossiersRefusees ??
        agent.refuses ??
        agent.refusees ??
        agent.nombreRefuses ??
        agent.nombreRefusees ??
        agent.totalRefuses ??
        0
      );


    const email =
      agent.agentEmail ||
      agent.email ||
      agent.username ||
      agent.userEmail ||
      "";


    const nom =
      agent.nom ||
      agent.lastName ||
      agent.nomAgent ||
      "";


    const prenom =
      agent.prenom ||
      agent.firstName ||
      agent.prenomAgent ||
      "";


    /*
     * Charge :
     *
     * Si l'agent possède au moins un dossier,
     * sa charge est considérée comme 100%.
     *
     * Si aucun dossier :
     * 0%.
     *
     * Le backend peut aussi envoyer directement
     * une valeur de charge.
     */

    const chargeBackend =
      agent.charge ??
      agent.chargePourcentage ??
      agent.pourcentageCharge;


    const charge =
      chargeBackend !== undefined &&
      chargeBackend !== null
        ? Number(chargeBackend)
        : total > 0
          ? 100
          : 0;


    return {

      ...agent,

      email,

      nom,

      prenom,

      total,

      enCours,

      complement,

      valides,

      refuses,

      charge,

    };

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
        "Erreur lors de l'exportation du CSV."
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
  // DETAIL
  // =========================================================

  const handleOpenDetail = (dossier) => {

    setDetailDossier(dossier);

    setShowDetailModal(true);

  };


  const handleCloseDetail = () => {

    setShowDetailModal(false);

    setDetailDossier(null);

  };


  // =========================================================
  // OUVRIR AFFECTATION
  // =========================================================

  const handleOpenAssignModal = (dossier) => {

    setSelectedDossier(dossier);

    setSelectedAgentEmail(
      dossier.agentEmail ||
      dossier.agentId ||
      ""
    );

    setShowAssignModal(true);

  };


  // =========================================================
  // AFFECTER / REAFFECTER
  // =========================================================

  const handleAssignSubmit = async (e) => {

    e.preventDefault();

    if (!selectedAgentEmail) {

      alert(
        "Veuillez sélectionner un agent."
      );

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
  // OUVRIR REJET
  // =========================================================

  const handleOpenRejectModal = (dossier) => {

    setSelectedDossier(dossier);

    setRejectReason("");

    setShowRejectModal(true);

  };


  // =========================================================
  // REJETER
  // =========================================================

  const handleRejectSubmit = async (e) => {

    e.preventDefault();

    if (!rejectReason.trim()) {

      alert(
        "Veuillez saisir le motif du rejet."
      );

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

  const dossiersFiltres = useMemo(() => {

    const recherche =
      searchTerm
        .toLowerCase()
        .trim();

    return dossiers.filter((d) => {

      const numero =
        String(
          d.numeroDemande ||
          d.numeroDfd ||
          ""
        ).toLowerCase();

      const nom =
        String(
          d.demandeurNom ||
          d.nomDemandeur ||
          ""
        ).toLowerCase();

      const entreprise =
        String(
          d.entreprise ||
          d.raisonSociale ||
          ""
        ).toLowerCase();

      const agentEmail =
        String(
          d.agentEmail ||
          d.agentId ||
          ""
        );

      const matchSearch =
        !recherche ||
        numero.includes(recherche) ||
        nom.includes(recherche) ||
        entreprise.includes(recherche);

      const matchAgent =
        selectedAgentFilter
          ? agentEmail === selectedAgentFilter
          : true;

      return (
        matchSearch &&
        matchAgent
      );

    });

  }, [
    dossiers,
    searchTerm,
    selectedAgentFilter,
  ]);


  // =========================================================
  // FILTRE CHARGE AGENTS
  // =========================================================

  const chargeAgentsNormalises = useMemo(() => {

    return chargeAgents.map(
      normaliserChargeAgent
    );

  }, [chargeAgents]);


  const chargeAgentsFiltres =
    useMemo(() => {

      const recherche =
        searchAgentCharge
          .toLowerCase()
          .trim();

      return chargeAgentsNormalises.filter(
        (agent) => {

          if (!recherche) {
            return true;
          }

          const email =
            agent.email.toLowerCase();

          const nom =
            agent.nom.toLowerCase();

          const prenom =
            agent.prenom.toLowerCase();

          const nomComplet =
            `${nom} ${prenom}`.trim();

          return (
            email.includes(recherche) ||
            nom.includes(recherche) ||
            prenom.includes(recherche) ||
            nomComplet.includes(recherche)
          );

        }
      );

    }, [
      chargeAgentsNormalises,
      searchAgentCharge,
    ]);


  // =========================================================
  // FILTRE STATISTIQUES
  // =========================================================

  const statsDemandesFiltrees =
    useMemo(() => {

      const recherche =
        statsSearch
          .toLowerCase()
          .trim();

      return statsDemandes.filter(
        (dossier) => {

          const etat =
            String(
              dossier.etat ||
              ""
            ).toUpperCase();

          const numero =
            String(
              dossier.numeroDemande ||
              dossier.numeroDfd ||
              ""
            ).toLowerCase();

          const entreprise =
            String(
              dossier.entreprise ||
              dossier.raisonSociale ||
              ""
            ).toLowerCase();

          const nom =
            String(
              dossier.demandeurNom ||
              dossier.nomDemandeur ||
              ""
            ).toLowerCase();

          const matchSearch =
            !recherche ||
            numero.includes(recherche) ||
            entreprise.includes(recherche) ||
            nom.includes(recherche);

          let matchEtat = true;

          if (
            statsFilter === "ATTENTE"
          ) {

            matchEtat =
              etat === "SOUMISE_MCE" ||
              etat === "EN_ATTENTE";

          } else if (
            statsFilter === "AFFECTE"
          ) {

            matchEtat =
              etat === "AFFECTEE_AGENT" ||
              etat === "EN_COURS" ||
              etat === "COMPLEMENT_DEMANDE" ||
              etat === "VALIDEE" ||
              etat === "VALIDE" ||
              etat === "APPROUVEE";

          } else if (
            statsFilter === "COMPLEMENT"
          ) {

            matchEtat =
              etat ===
              "COMPLEMENT_DEMANDE";

          } else if (
            statsFilter === "VALIDE"
          ) {

            matchEtat =
              etat === "VALIDEE" ||
              etat === "VALIDE" ||
              etat === "APPROUVEE";

          } else if (
            statsFilter === "REFUSE"
          ) {

            matchEtat =
              etat === "REFUSEE" ||
              etat === "REJETEE";

          }

          return (
            matchSearch &&
            matchEtat
          );

        }
      );

    }, [
      statsDemandes,
      statsFilter,
      statsSearch,
    ]);


  // =========================================================
  // NOMBRE COMPLEMENT
  // =========================================================

  const nombreComplementDemandes =
    useMemo(() => {

      return statsDemandes.filter(
        (dossier) =>
          String(
            dossier.etat ||
            ""
          ).toUpperCase() ===
          "COMPLEMENT_DEMANDE"
      ).length;

    }, [
      statsDemandes,
    ]);


  // =========================================================
  // LABEL STATISTIQUE
  // =========================================================

  const getStatsFilterLabel = () => {

    switch (statsFilter) {

      case "ATTENTE":
        return "Demandes en attente";

      case "AFFECTE":
        return "Demandes affectées";

      case "COMPLEMENT":
        return "Demandes avec complément demandé";

      case "VALIDE":
        return "Demandes validées";

      case "REFUSE":
        return "Demandes refusées";

      default:
        return "Toutes les demandes";

    }

  };


  // =========================================================
  // LABEL ETAT
  // =========================================================

  const getEtatLabel = (etat) => {

    switch (
      String(etat || "").toUpperCase()
    ) {

      case "COMPLEMENT_DEMANDE":
        return "Complément demandé";

      case "SOUMISE_MCE":
        return "En attente";

      case "AFFECTEE_AGENT":
        return "Affectée";

      case "EN_COURS":
        return "En cours";

      case "VALIDEE":
        return "Validée";

      case "VALIDE":
        return "Validée";

      case "APPROUVEE":
        return "Approuvée";

      case "REFUSEE":
        return "Refusée";

      case "REJETEE":
        return "Rejetée";

      default:
        return etat || "Inconnu";

    }

  };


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
              loadingCharge ||
              loadingStatsDemandes
            }
          >

            <RefreshCw
              size={18}
              className={
                loading ||
                loadingStats ||
                loadingCharge ||
                loadingStatsDemandes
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

          ) : (

            <>

              <div className="stats-grid">

                {/* TOTAL */}

                <button
                  type="button"
                  className={
                    `stat-card stat-card-clickable ${
                      statsFilter === "TOTAL"
                        ? "selected"
                        : ""
                    }`
                  }
                  onClick={() =>
                    setStatsFilter("TOTAL")
                  }
                >

                  <div className="stat-card-icon">
                    <FileText size={24} />
                  </div>

                  <div>

                    <span>
                      Total dossiers
                    </span>

                    <strong>
                      {Number(
                        stats?.total ?? 0
                      )}
                    </strong>

                  </div>

                </button>


                {/* ATTENTE */}

                <button
                  type="button"
                  className={
                    `stat-card stat-card-clickable ${
                      statsFilter === "ATTENTE"
                        ? "selected"
                        : ""
                    }`
                  }
                  onClick={() =>
                    setStatsFilter("ATTENTE")
                  }
                >

                  <div className="stat-card-icon">
                    <Clock size={24} />
                  </div>

                  <div>

                    <span>
                      En attente
                    </span>

                    <strong>
                      {Number(
                        stats?.enAttente ?? 0
                      )}
                    </strong>

                  </div>

                </button>


                {/* AFFECTES */}

                <button
                  type="button"
                  className={
                    `stat-card stat-card-clickable ${
                      statsFilter === "AFFECTE"
                        ? "selected"
                        : ""
                    }`
                  }
                  onClick={() =>
                    setStatsFilter("AFFECTE")
                  }
                >

                  <div className="stat-card-icon">
                    <UserCheck size={24} />
                  </div>

                  <div>

                    <span>
                      Affectés
                    </span>

                    <strong>
                      {Number(
                        stats?.affectees ?? 0
                      )}
                    </strong>

                  </div>

                </button>


                {/* COMPLEMENT */}

                <button
                  type="button"
                  className={
                    `stat-card stat-card-clickable ${
                      statsFilter === "COMPLEMENT"
                        ? "selected"
                        : ""
                    }`
                  }
                  onClick={() =>
                    setStatsFilter("COMPLEMENT")
                  }
                >

                  <div className="stat-card-icon">
                    <FileText size={24} />
                  </div>

                  <div>

                    <span>
                      Complément demandé
                    </span>

                    <strong>
                      {
                        stats?.complementDemande ??
                        stats?.complementsDemandes ??
                        nombreComplementDemandes
                      }
                    </strong>

                  </div>

                </button>


                {/* VALIDES */}

                <button
                  type="button"
                  className={
                    `stat-card stat-card-clickable ${
                      statsFilter === "VALIDE"
                        ? "selected"
                        : ""
                    }`
                  }
                  onClick={() =>
                    setStatsFilter("VALIDE")
                  }
                >

                  <div className="stat-card-icon">
                    <CheckCircle size={24} />
                  </div>

                  <div>

                    <span>
                      Validés
                    </span>

                    <strong>
                      {Number(
                        stats?.validees ?? 0
                      )}
                    </strong>

                  </div>

                </button>


                {/* REFUSES */}

                <button
                  type="button"
                  className={
                    `stat-card stat-card-clickable ${
                      statsFilter === "REFUSE"
                        ? "selected"
                        : ""
                    }`
                  }
                  onClick={() =>
                    setStatsFilter("REFUSE")
                  }
                >

                  <div className="stat-card-icon">
                    <XCircle size={24} />
                  </div>

                  <div>

                    <span>
                      Refusés
                    </span>

                    <strong>
                      {Number(
                        stats?.refusees ?? 0
                      )}
                    </strong>

                  </div>

                </button>

              </div>


              <div className="stats-demandes-card">

                <div className="stats-demandes-header">

                  <div>

                    <div className="stats-demandes-title">

                      <FileText size={21} />

                      <h2>
                        {getStatsFilterLabel()}
                      </h2>

                    </div>

                    <p>
                      {statsDemandesFiltrees.length}
                      {" "}
                      demande
                      {statsDemandesFiltrees.length > 1
                        ? "s"
                        : ""}
                    </p>

                  </div>


                  <div className="stats-demandes-search">

                    <Search size={18} />

                    <input
                      type="text"
                      placeholder="Rechercher un dossier, une entreprise..."
                      value={statsSearch}
                      onChange={(e) =>
                        setStatsSearch(
                          e.target.value
                        )
                      }
                    />

                    {statsSearch && (

                      <button
                        type="button"
                        className="stats-search-clear"
                        onClick={() =>
                          setStatsSearch("")
                        }
                      >

                        <X size={15} />

                      </button>

                    )}

                  </div>

                </div>


                {loadingStatsDemandes ? (

                  <div className="loading-state">

                    <RefreshCw
                      size={30}
                      className="spin"
                    />

                    <p>
                      Chargement des demandes...
                    </p>

                  </div>

                ) : statsDemandesFiltrees.length === 0 ? (

                  <div className="empty-state">

                    <FileText size={48} />

                    <h3>
                      Aucune demande trouvée
                    </h3>

                    <p>
                      Aucune demande ne correspond
                      à ce filtre.
                    </p>

                  </div>

                ) : (

                  <div className="stats-demandes-table-wrapper">

                    <table className="stats-demandes-table">

                      <thead>

                        <tr>

                          <th>N° Dossier</th>
                          <th>Entreprise</th>
                          <th>Demandeur</th>
                          <th>Date</th>
                          <th>État</th>
                          <th>Agent</th>
                          <th>Actions</th>

                        </tr>

                      </thead>

                      <tbody>

                        {statsDemandesFiltrees.map(
                          (dossier, index) => {

                            const numero =
                              dossier.numeroDemande ||
                              dossier.numeroDfd ||
                              `DOSSIER-${index}`;

                            const etat =
                              dossier.etat ||
                              "INCONNU";

                            return (

                              <tr
                                key={
                                  numero ||
                                  dossier.id ||
                                  index
                                }
                              >

                                <td>
                                  <strong>
                                    {numero}
                                  </strong>
                                </td>

                                <td>
                                  {
                                    dossier.entreprise ||
                                    dossier.raisonSociale ||
                                    "-"
                                  }
                                </td>

                                <td>
                                  {
                                    dossier.demandeurNom ||
                                    dossier.nomDemandeur ||
                                    "-"
                                  }
                                </td>

                                <td>
                                  {dossier.dateCreation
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

                                    {getEtatLabel(etat)}

                                  </span>

                                </td>

                                <td>
                                  {
                                    dossier.agentEmail ||
                                    dossier.agentId ||
                                    "Non assigné"
                                  }
                                </td>

                                <td>

                                  <button
                                    type="button"
                                    className="btn-action btn-view"
                                    onClick={() =>
                                      handleOpenDetail(
                                        dossier
                                      )
                                    }
                                  >

                                    <Eye size={16} />

                                    Voir

                                  </button>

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

            </>

          )}

        </div>

      )}


      {/* =====================================================
          CHARGE DES AGENTS
      ===================================================== */}

      {activeTab === "charge" && (

        <div className="charge-agents-card">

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


          {/* RECHERCHE AGENT */}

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
                >

                  <X size={16} />

                </button>

              )}

            </div>


            <div className="charge-search-result">

              {chargeAgents.length > 0 && (

                <>
                  {chargeAgentsFiltres.length}
                  {" "}
                  agent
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

              <XCircle size={17} />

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
                      Complément demandé
                    </th>

                    <th>
                      Validés
                    </th>

                    <th>
                      Refusés
                    </th>


                  </tr>

                </thead>


                <tbody>

                  {chargeAgentsFiltres.map(
                    (agent, index) => {

                      const nomComplet =
                        `${agent.nom} ${agent.prenom}`
                          .trim();

                      return (

                        <tr
                          key={
                            agent.email ||
                            `agent-${index}`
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

                                  {nomComplet ||
                                    agent.email ||
                                    "Agent"}

                                </strong>


                                {agent.email && (

                                  <small className="agent-email">

                                    {
                                      agent.email
                                    }

                                  </small>

                                )}

                              </div>

                            </div>

                          </td>


                          {/* TOTAL */}

                          <td>

                            <strong className="total-dossiers">

                              {agent.total}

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

                              {agent.enCours}

                            </span>

                          </td>


                          {/* COMPLEMENT */}

                          <td>

                            <span
                              className={
                                "charge-badge " +
                                "charge-complement-badge"
                              }
                            >

                              <FileText size={14} />

                              {agent.complement}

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

                              <CheckCircle
                                size={14}
                              />

                              {agent.valides}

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

                              {agent.refuses}

                            </span>

                          </td>


                          {/* CHARGE */}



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
          ATTENTE / AFFECTEES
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

              {searchTerm && (

                <button
                  type="button"
                  className="search-clear"
                  onClick={() =>
                    setSearchTerm("")
                  }
                >

                  <X size={16} />

                </button>

              )}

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
                        agent.agentEmail ||
                        agent;

                      const label =
                        agent.nom
                          ? `${agent.nom} ${
                              agent.prenom ||
                              ""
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
                  Chargement des dossiers...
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

                      const etat =
                        dossier.etat ||
                        "INCONNU";

                      const agentInfo =
                        dossier.agentEmail ||
                        dossier.agentId ||
                        "Non assigné";

                      return (

                        <tr
                          key={
                            numero ||
                            dossier.id ||
                            index
                          }
                        >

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

                            {dossier.dateCreation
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

                              {getEtatLabel(etat)}

                            </span>

                          </td>


                          {activeTab ===
                            "affectees" && (

                            <td>

                              <span className="agent-badge">

                                <UserCheck
                                  size={14}
                                />

                                {agentInfo}

                              </span>

                            </td>

                          )}


                          <td>

                            <div className="actions-cell">

                              {activeTab ===
                                "attente" ? (

                                <>

                                  <button
                                    className="btn-action btn-assign"
                                    onClick={() =>
                                      handleOpenAssignModal(
                                        dossier
                                      )
                                    }
                                  >

                                    <UserPlus
                                      size={16}
                                    />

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

                                    <XCircle
                                      size={16}
                                    />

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

                                  <UserPlus
                                    size={16}
                                  />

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
          MODALE DETAIL
      ===================================================== */}

      {showDetailModal &&
        detailDossier && (

        <div
          className="modal-overlay"
          onClick={
            handleCloseDetail
          }
        >

          <div
            className="modal-content stats-detail-modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            <div className="modal-detail-header">

              <div>

                <h3>
                  Détail de la demande
                </h3>

                <p>
                  Informations du dossier
                </p>

              </div>


              <button
                type="button"
                className="modal-close-btn"
                onClick={
                  handleCloseDetail
                }
              >

                <X size={20} />

              </button>

            </div>


            <div className="detail-grid">

              <div className="detail-item">

                <span>
                  N° Dossier
                </span>

                <strong>

                  {
                    detailDossier.numeroDemande ||
                    detailDossier.numeroDfd ||
                    "-"
                  }

                </strong>

              </div>


              <div className="detail-item">

                <span>
                  État
                </span>

                <strong>

                  {
                    getEtatLabel(
                      detailDossier.etat
                    )
                  }

                </strong>

              </div>


              <div className="detail-item">

                <span>
                  Entreprise
                </span>

                <strong>

                  {
                    detailDossier.entreprise ||
                    detailDossier.raisonSociale ||
                    "-"
                  }

                </strong>

              </div>


              <div className="detail-item">

                <span>
                  Demandeur
                </span>

                <strong>

                  {
                    detailDossier.demandeurNom ||
                    detailDossier.nomDemandeur ||
                    "-"
                  }

                </strong>

              </div>


              <div className="detail-item">

                <span>
                  Agent
                </span>

                <strong>

                  {
                    detailDossier.agentEmail ||
                    detailDossier.agentId ||
                    "Non assigné"
                  }

                </strong>

              </div>


              <div className="detail-item">

                <span>
                  Date
                </span>

                <strong>

                  {detailDossier.dateCreation
                    ? new Date(
                        detailDossier.dateCreation
                      ).toLocaleDateString(
                        "fr-FR"
                      )
                    : "-"
                  }

                </strong>

              </div>


              <div className="detail-item detail-item-full">

                <span>
                  Description
                </span>

                <strong>

                  {
                    detailDossier.description ||
                    "Aucune description"
                  }

                </strong>

              </div>

            </div>


            <div className="modal-actions">

              <button
                type="button"
                className="btn-secondary"
                onClick={
                  handleCloseDetail
                }
              >

                Fermer

              </button>

            </div>

          </div>

        </div>

      )}


      {/* =====================================================
          MODALE AFFECTATION
      ===================================================== */}

      {showAssignModal && (

        <div
          className="modal-overlay"
          onClick={() => {

            setShowAssignModal(false);
            setSelectedDossier(null);

          }}
        >

          <div
            className="modal-content"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            <div className="modal-header">

              <div>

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

              </div>


              <button
                type="button"
                className="modal-close-btn"
                onClick={() => {

                  setShowAssignModal(false);
                  setSelectedDossier(null);

                }}
              >

                <X size={20} />

              </button>

            </div>


            <form
              onSubmit={
                handleAssignSubmit
              }
            >

              <div className="form-group">

                <label>
                  Sélectionner un agent :
                </label>


                <select
                  value={
                    selectedAgentEmail
                  }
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
                        agent.agentEmail ||
                        agent;

                      const label =
                        agent.nom
                          ? `${agent.nom} ${
                              agent.prenom ||
                              ""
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

                    setShowAssignModal(
                      false
                    );

                    setSelectedDossier(
                      null
                    );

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
          onClick={() => {

            setShowRejectModal(false);
            setSelectedDossier(null);

          }}
        >

          <div
            className="modal-content"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            <div className="modal-header">

              <div>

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

              </div>


              <button
                type="button"
                className="modal-close-btn"
                onClick={() => {

                  setShowRejectModal(false);
                  setSelectedDossier(null);

                }}
              >

                <X size={20} />

              </button>

            </div>


            <form
              onSubmit={
                handleRejectSubmit
              }
            >

              <div className="form-group">

                <label>
                  Motif du rejet :
                </label>


                <textarea
                  rows="5"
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

                    setShowRejectModal(
                      false
                    );

                    setSelectedDossier(
                      null
                    );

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