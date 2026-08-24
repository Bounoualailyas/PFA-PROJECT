import React, { useState, useEffect, useMemo } from "react";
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
  AlertCircle,
  Download,
  X,
} from "lucide-react";

import agentService from "../services/agentService";
import "./AgentDashboard.css";

const AgentDashboard = () => {
  const [dossiers, setDossiers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ============================================================
  // RECHERCHE
  // ============================================================

  const [searchTerm, setSearchTerm] = useState("");

  const [selectedDossier, setSelectedDossier] = useState(null);

  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showCommentModal, setShowCommentModal] = useState(false);
  const [showDecisionModal, setShowDecisionModal] = useState(false);

  const [activeTab, setActiveTab] = useState("details");

  const [annotationInput, setAnnotationInput] = useState("");

  const [actionLoading, setActionLoading] = useState(false);
  const [documentLoading, setDocumentLoading] = useState(false);
  const [documentError, setDocumentError] = useState(null);

  const [decisionForm, setDecisionForm] = useState({
    nouvelleDecision: "APPROUVEE",
    commentaire: "",
    nomDepartement: "ADMINISTRATION DOUANIÈRE",
    numeroVisa: "",
  });

  // ============================================================
  // CHARGEMENT DES DOSSIERS
  // ============================================================

  useEffect(() => {
    const token =
      sessionStorage.getItem("accessToken") ||
      sessionStorage.getItem("token");

    if (!token) {
      window.location.replace("/login-agent");
      return;
    }

    chargerDonnees();
  }, []);

  const chargerDonnees = async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await agentService.getDossiersAffectes();

      setDossiers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(
        "Erreur de chargement des dossiers agent:",
        err
      );

      setError(
        err?.response?.data?.message ||
          "Impossible de récupérer les dossiers affectés."
      );
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // NORMALISER TEXTE POUR LA RECHERCHE
  // ============================================================

  const normalizeText = (value) => {
    if (value === null || value === undefined) {
      return "";
    }

    return String(value)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  };

  // ============================================================
  // RECHERCHE DES DOSSIERS
  // ============================================================

  const filteredDossiers = useMemo(() => {
    const search = normalizeText(searchTerm);

    if (!search) {
      return dossiers;
    }

    return dossiers.filter((dossier) => {
      const numeroDfd = normalizeText(
        dossier.numeroDfd
      );

      const expediteur = normalizeText(
        dossier.expediteur
      );

      const categorie = normalizeText(
        dossier.categorie
      );

      const bureauDouanier = normalizeText(
        dossier.bureauDouanier
      );

      const etat = normalizeText(
        dossier.etat
      );

      const devise = normalizeText(
        dossier.devise
      );

      const commentaire = normalizeText(
        dossier.commentaire
      );

      const commentaireAgent = normalizeText(
        dossier.commentaireAgent
      );

      return (
        numeroDfd.includes(search) ||
        expediteur.includes(search) ||
        categorie.includes(search) ||
        bureauDouanier.includes(search) ||
        etat.includes(search) ||
        devise.includes(search) ||
        commentaire.includes(search) ||
        commentaireAgent.includes(search)
      );
    });
  }, [dossiers, searchTerm]);

  // ============================================================
  // VIDER LA RECHERCHE
  // ============================================================

  const clearSearch = () => {
    setSearchTerm("");
  };

  // ============================================================
  // OUVRIR DOSSIER
  // ============================================================

  const ouvrirDossier = async (dossier) => {
    try {
      setSelectedDossier(dossier);
      setActiveTab("details");
      setShowDetailModal(true);
      setDocumentError(null);

      const detail =
        await agentService.getDossierByNumero(
          dossier.numeroDfd
        );

      if (detail) {
        setSelectedDossier(detail);
      }
    } catch (err) {
      console.error(
        "Erreur récupération détail:",
        err
      );

      setSelectedDossier(dossier);
    }
  };

  // ============================================================
  // OUVRIR MODAL ANNOTATION
  // ============================================================

  const ouvrirModalAnnotation = (dossier) => {
    setSelectedDossier(dossier);

    setAnnotationInput(
      dossier.commentaireAgent || ""
    );

    setShowCommentModal(true);
  };

  // ============================================================
  // OUVRIR MODAL DECISION
  // ============================================================

  const ouvrirModalDecision = (dossier) => {
    setSelectedDossier(dossier);

    setDecisionForm({
      nouvelleDecision: "APPROUVEE",
      commentaire: "",
      nomDepartement:
        dossier.nomDepartement ||
        "ADMINISTRATION DOUANIÈRE",
      numeroVisa: dossier.numeroVisa || "",
    });

    setShowDecisionModal(true);
  };

  // ============================================================
  // COMMENTAIRE / ANNOTATION
  // ============================================================

  const handleSaveAnnotation = async (e) => {
    e.preventDefault();

    if (!selectedDossier) {
      return;
    }

    if (!annotationInput.trim()) {
      alert("Le commentaire ne peut pas être vide.");
      return;
    }

    setActionLoading(true);

    try {
      const updated =
        await agentService.enregistrerCommentaire(
          selectedDossier.numeroDfd,
          annotationInput.trim()
        );

      if (updated) {
        setSelectedDossier(updated);
      }

      setShowCommentModal(false);
      setAnnotationInput("");

      await chargerDonnees();
    } catch (err) {
      console.error(
        "Erreur annotation:",
        err
      );

      alert(
        err?.response?.data?.message ||
          "Erreur lors de l'enregistrement de l'annotation."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // ============================================================
  // DECISION
  // ============================================================

  const handleStatuer = async (e) => {
    e.preventDefault();

    if (!selectedDossier) {
      return;
    }

    if (!decisionForm.commentaire.trim()) {
      alert(
        "Le motif de la décision est obligatoire."
      );
      return;
    }

    setActionLoading(true);

    try {
      const updated =
        await agentService.statuerDemande(
          selectedDossier.numeroDfd,
          {
            nouvelleDecision:
              decisionForm.nouvelleDecision,

            commentaire:
              decisionForm.commentaire.trim(),

            nomDepartement:
              decisionForm.nomDepartement,

            numeroVisa:
              decisionForm.numeroVisa.trim(),
          }
        );

      if (updated) {
        setSelectedDossier(updated);
      }

      setShowDecisionModal(false);

      setDecisionForm({
        nouvelleDecision: "APPROUVEE",
        commentaire: "",
        nomDepartement:
          "ADMINISTRATION DOUANIÈRE",
        numeroVisa: "",
      });

      await chargerDonnees();
    } catch (err) {
      console.error(
        "Erreur décision:",
        err
      );

      alert(
        err?.response?.data?.message ||
          "Erreur lors du traitement de la décision."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // ============================================================
  // TELECHARGER DOCUMENT
  // ============================================================

  const handleDownloadDocument = async (
    numeroDfd,
    doc
  ) => {
    if (!doc?.id) {
      alert(
        "Identifiant du document introuvable."
      );
      return;
    }

    setDocumentLoading(true);
    setDocumentError(null);

    try {
      console.log(
        "📄 Ouverture document:",
        numeroDfd,
        doc.id
      );

      const blob =
        await agentService.telechargerDocumentBlob(
          numeroDfd,
          doc.id
        );

      if (!(blob instanceof Blob)) {
        throw new Error(
          "La réponse du serveur n’est pas un fichier."
        );
      }

      if (blob.size === 0) {
        throw new Error(
          "Le document reçu est vide."
        );
      }

      let mimeType = blob.type;

      if (
        !mimeType ||
        mimeType ===
          "application/octet-stream"
      ) {
        mimeType =
          getMimeTypeFromDocument(doc);
      }

      const finalBlob = new Blob([blob], {
        type: mimeType,
      });

      const blobUrl =
        window.URL.createObjectURL(
          finalBlob
        );

      if (
        mimeType === "application/pdf" ||
        mimeType.startsWith("image/")
      ) {
        const newWindow =
          window.open(
            blobUrl,
            "_blank"
          );

        if (!newWindow) {
          alert(
            "Le navigateur bloque la nouvelle fenêtre. Autorisez les popups pour ce site."
          );

          downloadBlob(
            finalBlob,
            getFilename(
              doc,
              mimeType
            )
          );
        }
      } else {
        downloadBlob(
          finalBlob,
          getFilename(
            doc,
            mimeType
          )
        );
      }

      setTimeout(() => {
        window.URL.revokeObjectURL(
          blobUrl
        );
      }, 30000);
    } catch (err) {
      console.error(
        "❌ Erreur téléchargement document:",
        err
      );

      let message =
        "Impossible de récupérer le document.";

      if (
        err?.response?.status === 403
      ) {
        message =
          "Accès refusé : ce document n'est pas associé à votre dossier.";
      } else if (
        err?.response?.status === 404
      ) {
        message =
          "Document introuvable ou contenu vide.";
      } else if (
        err?.response?.data?.message
      ) {
        message =
          err.response.data.message;
      } else if (err?.message) {
        message = err.message;
      }

      setDocumentError(message);
      alert(message);
    } finally {
      setDocumentLoading(false);
    }
  };

  // ============================================================
  // DOWNLOAD BLOB
  // ============================================================

  const downloadBlob = (
    blob,
    filename
  ) => {
    const url =
      window.URL.createObjectURL(blob);

    const link =
      document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    setTimeout(() => {
      window.URL.revokeObjectURL(url);
    }, 1000);
  };

  // ============================================================
  // NOM FICHIER
  // ============================================================

  const getFilename = (
    doc,
    mimeType
  ) => {
    let filename =
      doc?.nomFichier;

    if (
      !filename ||
      filename.trim() === ""
    ) {
      filename = `document-${
        doc?.id || "fichier"
      }`;
    }

    const extension =
      getExtension(
        doc,
        mimeType
      );

    if (
      !filename
        .toLowerCase()
        .endsWith(
          extension.toLowerCase()
        )
    ) {
      filename += extension;
    }

    return cleanFilename(
      filename
    );
  };

  // ============================================================
  // MIME TYPE
  // ============================================================

  const getMimeTypeFromDocument = (
    doc
  ) => {
    const extension =
      String(
        doc?.extension || ""
      )
        .replace(".", "")
        .toLowerCase();

    const filename =
      String(
        doc?.nomFichier || ""
      ).toLowerCase();

    if (
      extension === "pdf" ||
      filename.endsWith(".pdf")
    ) {
      return "application/pdf";
    }

    if (
      extension === "jpg" ||
      extension === "jpeg" ||
      filename.endsWith(".jpg") ||
      filename.endsWith(".jpeg")
    ) {
      return "image/jpeg";
    }

    if (
      extension === "png" ||
      filename.endsWith(".png")
    ) {
      return "image/png";
    }

    if (extension === "doc") {
      return "application/msword";
    }

    if (extension === "docx") {
      return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    }

    return "application/octet-stream";
  };

  // ============================================================
  // EXTENSION
  // ============================================================

  const getExtension = (
    doc,
    mimeType
  ) => {
    if (doc?.extension) {
      const ext =
        String(
          doc.extension
        ).trim();

      return ext.startsWith(".")
        ? ext
        : `.${ext}`;
    }

    if (
      mimeType ===
      "application/pdf"
    ) {
      return ".pdf";
    }

    if (
      mimeType ===
      "image/jpeg"
    ) {
      return ".jpg";
    }

    if (
      mimeType ===
      "image/png"
    ) {
      return ".png";
    }

    return "";
  };

  // ============================================================
  // NETTOYER NOM
  // ============================================================

  const cleanFilename = (
    filename
  ) => {
    return String(
      filename
    ).replace(
      /[<>:"/\\|?*]/g,
      "_"
    );
  };

  // ============================================================
  // BADGE ETAT
  // ============================================================

  const renderBadge = (
    etat
  ) => {
    switch (etat) {
      case "APPROUVEE":
      case "VALIDEE":
        return (
          <span className="badge badge-success">
            <CheckCircle size={12} />
            Approuvée
          </span>
        );

      case "REFUSEE":
      case "REJETEE":
        return (
          <span className="badge badge-danger">
            <XCircle size={12} />
            Refusée
          </span>
        );

      case "COMPLEMENT_DEMANDE":
      case "INCOMPLETE":
        return (
          <span className="badge badge-warning">
            <AlertTriangle
              size={12}
            />
            Complément demandé
          </span>
        );

      case "AFFECTEE_AGENT":
        return (
          <span className="badge badge-info">
            <Clock size={12} />
            Affectée
          </span>
        );

      default:
        return (
          <span className="badge badge-info">
            <Clock size={12} />
            {etat || "SOUMISE"}
          </span>
        );
    }
  };

  // ============================================================
  // STATISTIQUES
  // ============================================================

  const nombreEnCours =
    dossiers.filter(
      (d) =>
        d.etat !== "APPROUVEE" &&
        d.etat !== "VALIDEE" &&
        d.etat !== "REFUSEE" &&
        d.etat !== "REJETEE"
    ).length;

  const nombreApprouves =
    dossiers.filter(
      (d) =>
        d.etat === "APPROUVEE" ||
        d.etat === "VALIDEE"
    ).length;

  const nombreRefuses =
    dossiers.filter(
      (d) =>
        d.etat === "REFUSEE" ||
        d.etat === "REJETEE"
    ).length;

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="agent-container">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <header className="dashboard-header">

        <div>
          <h1>
            Espace Agent Douanier
          </h1>

          <p>
            Gestion, instruction et
            décision sur les dossiers
            de franchise
          </p>
        </div>

        <div className="flex items-center gap-3">

          <button
            className="btn-refresh"
            onClick={
              chargerDonnees
            }
            disabled={loading}
          >
            <RefreshCw
              className={
                loading
                  ? "spin"
                  : ""
              }
              size={16}
            />

            Actualiser
          </button>

        </div>

      </header>

      {/* ======================================================
          STATS
      ====================================================== */}

      <div className="stats-grid">

        <div className="stat-card blue">

          <div className="stat-icon">
            <FileText size={22} />
          </div>

          <div className="stat-info">
            <h3>
              {dossiers.length}
            </h3>

            <p>
              Dossiers attribués
            </p>
          </div>

        </div>

        <div className="stat-card yellow">

          <div className="stat-icon">
            <Clock size={22} />
          </div>

          <div className="stat-info">
            <h3>
              {nombreEnCours}
            </h3>

            <p>
              En cours de traitement
            </p>
          </div>

        </div>

        <div className="stat-card green">

          <div className="stat-icon">
            <CheckCircle size={22} />
          </div>

          <div className="stat-info">
            <h3>
              {nombreApprouves}
            </h3>

            <p>
              Dossiers approuvés
            </p>
          </div>

        </div>

        <div className="stat-card red">

          <div className="stat-icon">
            <XCircle size={22} />
          </div>

          <div className="stat-info">
            <h3>
              {nombreRefuses}
            </h3>

            <p>
              Dossiers refusés
            </p>
          </div>

        </div>

      </div>

      {/* ======================================================
          BARRE DE RECHERCHE
      ====================================================== */}

      <div className="table-actions">

        <div className="search-box">

          <Search
            size={18}
            className="search-icon"
          />

          <input
            type="text"
            placeholder="Rechercher par N° DFD, expéditeur, catégorie, bureau, état..."
            value={searchTerm}
            onChange={(e) =>
              setSearchTerm(
                e.target.value
              )
            }
            aria-label="Rechercher un dossier"
          />

          {searchTerm && (
            <button
              type="button"
              className="search-clear"
              onClick={
                clearSearch
              }
              title="Effacer la recherche"
            >
              <X size={16} />
            </button>
          )}

        </div>

        <div className="search-result-count">

          {searchTerm ? (
            <>
              <strong>
                {filteredDossiers.length}
              </strong>{" "}
              résultat
              {filteredDossiers.length !==
              1
                ? "s"
                : ""}{" "}
              trouvé
              {filteredDossiers.length !==
              1
                ? "s"
                : ""}
            </>
          ) : (
            <>
              <strong>
                {dossiers.length}
              </strong>{" "}
              dossier
              {dossiers.length !==
              1
                ? "s"
                : ""}
            </>
          )}

        </div>

      </div>

      {/* ======================================================
          ERROR
      ====================================================== */}

      {error && (
        <div className="error-banner">

          <AlertCircle
            size={18}
          />

          <span>
            {error}
          </span>

        </div>
      )}

      {/* ======================================================
          TABLE
      ====================================================== */}

      <div className="table-container">

        {loading ? (

          <div className="p-8 text-center text-gray-400 text-sm">

            <RefreshCw
              size={22}
              className="spin mx-auto mb-2"
            />

            Chargement des dossiers
            affectés...

          </div>

        ) : filteredDossiers.length ===
          0 ? (

          <div className="empty-search">

            <Search
              size={42}
            />

            {searchTerm ? (
              <>
                <h3>
                  Aucun résultat
                </h3>

                <p>
                  Aucun dossier ne
                  correspond à «{" "}
                  <strong>
                    {searchTerm}
                  </strong>{" "}
                  ».
                </p>

                <button
                  type="button"
                  className="btn-secondary"
                  onClick={
                    clearSearch
                  }
                >
                  Effacer la recherche
                </button>
              </>
            ) : (
              <>
                <h3>
                  Aucun dossier trouvé
                </h3>

                <p>
                  Aucun dossier ne
                  vous est actuellement
                  affecté.
                </p>
              </>
            )}

          </div>

        ) : (

          <table className="agent-table">

            <thead>

              <tr>
                <th>N° DFD</th>
                <th>Expéditeur</th>
                <th>Catégorie</th>
                <th>
                  Bureau Douanier
                </th>
                <th>
                  Date Création
                </th>
                <th>État</th>
                <th>
                  Actions
                </th>
              </tr>

            </thead>

            <tbody>

              {filteredDossiers.map(
                (d) => (

                  <tr
                    key={
                      d.numeroDfd
                    }
                  >

                    <td className="font-mono font-bold">
                      {d.numeroDfd}
                    </td>

                    <td>
                      {d.expediteur ||
                        "-"}
                    </td>

                    <td>
                      {d.categorie ||
                        "-"}
                    </td>

                    <td>
                      {d.bureauDouanier ||
                        "-"}
                    </td>

                    <td>
                      {d.dateCreation
                        ? new Date(
                            d.dateCreation
                          ).toLocaleDateString(
                            "fr-FR"
                          )
                        : "-"}
                    </td>

                    <td>
                      {renderBadge(
                        d.etat
                      )}
                    </td>

                    <td className="actions-cell">

                      <button
                        className="btn-action btn-view"
                        title="Consulter le dossier"
                        onClick={() =>
                          ouvrirDossier(
                            d
                          )
                        }
                      >
                        <Eye
                          size={15}
                        />
                        Détails
                      </button>

                      <button
                        className="btn-action btn-comment"
                        title="Annoter le dossier"
                        onClick={() =>
                          ouvrirModalAnnotation(
                            d
                          )
                        }
                      >
                        <MessageSquare
                          size={15}
                        />
                        Annoter
                      </button>

                      <button
                        className="btn-action btn-decide"
                        title="Statuer sur le dossier"
                        onClick={() =>
                          ouvrirModalDecision(
                            d
                          )
                        }
                      >
                        <CheckSquare
                          size={15}
                        />
                        Statuer
                      </button>

                    </td>

                  </tr>

                )
              )}

            </tbody>

          </table>

        )}

      </div>

      {/* ======================================================
          MODAL DETAIL
      ====================================================== */}

      {showDetailModal &&
        selectedDossier && (

          <div className="modal-overlay">

            <div className="modal-card modal-lg">

              <div className="flex justify-between items-center">

                <h3 className="text-lg font-bold text-gray-800 mb-2">
                  Consultation du dossier
                  N°{" "}
                  {
                    selectedDossier.numeroDfd
                  }
                </h3>

                <button
                  type="button"
                  onClick={() =>
                    setShowDetailModal(
                      false
                    )
                  }
                  className="text-gray-500"
                >
                  <X size={20} />
                </button>

              </div>

              {/* TABS */}

              <div className="tabs-header">

                <button
                  className={`tab-btn ${
                    activeTab ===
                    "details"
                      ? "active"
                      : ""
                  }`}
                  onClick={() =>
                    setActiveTab(
                      "details"
                    )
                  }
                >
                  Informations
                </button>

                <button
                  className={`tab-btn ${
                    activeTab ===
                    "marchandises"
                      ? "active"
                      : ""
                  }`}
                  onClick={() =>
                    setActiveTab(
                      "marchandises"
                    )
                  }
                >
                  Marchandises (
                  {
                    selectedDossier
                      .marchandises
                      ?.length || 0
                  }
                  )
                </button>

                <button
                  className={`tab-btn ${
                    activeTab ===
                    "documents"
                      ? "active"
                      : ""
                  }`}
                  onClick={() => {
                    setActiveTab(
                      "documents"
                    );
                    setDocumentError(
                      null
                    );
                  }}
                >
                  Documents (
                  {
                    selectedDossier
                      .documents
                      ?.length || 0
                  }
                  )
                </button>

                <button
                  className={`tab-btn ${
                    activeTab ===
                    "historique"
                      ? "active"
                      : ""
                  }`}
                  onClick={() =>
                    setActiveTab(
                      "historique"
                    )
                  }
                >
                  Historique
                </button>

              </div>

              {/* DETAILS */}

              {activeTab ===
                "details" && (

                <div className="details-grid">

                  <div className="details-item">
                    <span>
                      N° DFD
                    </span>

                    {
                      selectedDossier.numeroDfd ||
                      "N/A"
                    }
                  </div>

                  <div className="details-item">
                    <span>
                      État
                    </span>

                    {renderBadge(
                      selectedDossier.etat
                    )}
                  </div>

                  <div className="details-item">
                    <span>
                      Expéditeur
                    </span>

                    {
                      selectedDossier.expediteur ||
                      "N/A"
                    }
                  </div>

                  <div className="details-item">
                    <span>
                      Adresse Expéditeur
                    </span>

                    {
                      selectedDossier
                        .adresseExpediteur ||
                      "N/A"
                    }
                  </div>

                  <div className="details-item">
                    <span>
                      Catégorie
                    </span>

                    {
                      selectedDossier.categorie ||
                      "N/A"
                    }
                  </div>

                  <div className="details-item">
                    <span>
                      Bureau Douanier
                    </span>

                    {
                      selectedDossier
                        .bureauDouanier ||
                      "N/A"
                    }
                  </div>

                  <div className="details-item">
                    <span>
                      Devise
                    </span>

                    {
                      selectedDossier.devise ||
                      "N/A"
                    }
                  </div>

                  <div className="details-item">
                    <span>
                      N° Titre de Change
                    </span>

                    {
                      selectedDossier
                        .numeroTitreDeChange ||
                      "N/A"
                    }
                  </div>

                  <div className="details-item">
                    <span>
                      Commentaire opérateur
                    </span>

                    {
                      selectedDossier.commentaire ||
                      "Aucun commentaire"
                    }
                  </div>

                  <div className="details-item">
                    <span>
                      Commentaire agent
                    </span>

                    {
                      selectedDossier
                        .commentaireAgent ||
                      "Aucune annotation"
                    }
                  </div>

                </div>

              )}

              {/* MARCHANDISES */}

              {activeTab ===
                "marchandises" && (

                <div className="overflow-x-auto">

                  <table className="modal-table">

                    <thead>
                      <tr>
                        <th>
                          Nomenclature
                        </th>
                        <th>
                          Désignation
                        </th>
                        <th>
                          Poids
                        </th>
                        <th>
                          Quantité
                        </th>
                        <th>
                          Montant FOB
                        </th>
                        <th>
                          Fret
                        </th>
                        <th>
                          Provenance
                        </th>
                        <th>
                          Origine
                        </th>
                      </tr>
                    </thead>

                    <tbody>

                      {selectedDossier
                        .marchandises
                        ?.length >
                      0 ? (

                        selectedDossier.marchandises.map(
                          (
                            m,
                            idx
                          ) => (

                            <tr
                              key={
                                idx
                              }
                            >

                              <td className="font-mono">
                                {
                                  m.nomenclatureDouniere ||
                                  "-"
                                }
                              </td>

                              <td>
                                {
                                  m.designationCommerciale ||
                                  "-"
                                }
                              </td>

                              <td>
                                {
                                  m.poidsNet ??
                                  "-"
                                }{" "}
                                {
                                  m.unitePoids ||
                                  ""
                                }
                              </td>

                              <td>
                                {
                                  m.quantiteNormalisee ??
                                  "-"
                                }{" "}
                                {
                                  m.uniteComplementaire ||
                                  ""
                                }
                              </td>

                              <td>
                                {
                                  m.montantFob ??
                                  "-"
                                }{" "}
                                {
                                  selectedDossier.devise ||
                                  ""
                                }
                              </td>

                              <td>
                                {
                                  m.montantFret ??
                                  "-"
                                }{" "}
                                {
                                  selectedDossier.devise ||
                                  ""
                                }
                              </td>

                              <td>
                                {
                                  m.paysProvenance ||
                                  "-"
                                }
                              </td>

                              <td>
                                {
                                  m.paysOrigine ||
                                  "-"
                                }
                              </td>

                            </tr>

                          )
                        )

                      ) : (

                        <tr>
                          <td
                            colSpan="8"
                            className="text-center p-4"
                          >
                            Aucune
                            marchandise
                          </td>
                        </tr>

                      )}

                    </tbody>

                  </table>

                </div>

              )}

              {/* DOCUMENTS */}

              {activeTab ===
                "documents" && (

                <div className="documents-section">

                  {documentError && (
                    <div className="error-banner mb-3">

                      <AlertCircle
                        size={16}
                      />

                      {documentError}

                    </div>
                  )}

                  <table className="modal-table">

                    <thead>

                      <tr>
                        <th>
                          Nom du fichier
                        </th>

                        <th>
                          Type document
                        </th>

                        <th>
                          Extension
                        </th>

                        <th>
                          Date d'ajout
                        </th>

                        <th className="text-center">
                          Action
                        </th>
                      </tr>

                    </thead>

                    <tbody>

                      {selectedDossier
                        .documents
                        ?.length >
                      0 ? (

                        selectedDossier.documents.map(
                          (doc) => (

                            <tr
                              key={
                                doc.id
                              }
                            >

                              <td>

                                <div className="flex items-center gap-2">

                                  <FileText
                                    size={
                                      16
                                    }
                                  />

                                  <span>
                                    {
                                      doc.nomFichier
                                    }
                                  </span>

                                </div>

                              </td>

                              <td>
                                {
                                  doc.typeDocument ||
                                  "N/A"
                                }
                              </td>

                              <td>
                                {
                                  doc.extension ||
                                  "-"
                                }
                              </td>

                              <td>
                                {
                                  doc.dateAjout
                                    ? new Date(
                                        doc.dateAjout
                                      ).toLocaleDateString(
                                        "fr-FR"
                                      )
                                    : "-"
                                }
                              </td>

                              <td className="text-center">

                                <button
                                  className="btn-action btn-view"
                                  onClick={() =>
                                    handleDownloadDocument(
                                      selectedDossier.numeroDfd,
                                      doc
                                    )
                                  }
                                  disabled={
                                    documentLoading
                                  }
                                >

                                  <Download
                                    size={
                                      14
                                    }
                                  />

                                  {documentLoading
                                    ? "Chargement..."
                                    : "Télécharger"}

                                </button>

                              </td>

                            </tr>

                          )
                        )

                      ) : (

                        <tr>
                          <td
                            colSpan="5"
                            className="text-center p-4 text-gray-400"
                          >
                            Aucun
                            document joint
                          </td>
                        </tr>

                      )}

                    </tbody>

                  </table>

                </div>

              )}

              {/* HISTORIQUE */}

              {activeTab ===
                "historique" && (

                <div className="overflow-x-auto">

                  <table className="modal-table">

                    <thead>

                      <tr>
                        <th>
                          Date
                        </th>

                        <th>
                          Fonction
                        </th>

                        <th>
                          État atteint
                        </th>

                        <th>
                          Observation
                        </th>
                      </tr>

                    </thead>

                    <tbody>

                      {selectedDossier
                        .historiques
                        ?.length >
                      0 ? (

                        selectedDossier.historiques.map(
                          (
                            h,
                            idx
                          ) => (

                            <tr
                              key={
                                idx
                              }
                            >

                              <td>
                                {
                                  h.dateAction
                                    ? new Date(
                                        h.dateAction
                                      ).toLocaleString(
                                        "fr-FR"
                                      )
                                    : "-"
                                }
                              </td>

                              <td>
                                {
                                  h.fonction ||
                                  "-"
                                }
                              </td>

                              <td>
                                {renderBadge(
                                  h.etatAtteint
                                )}
                              </td>

                              <td>
                                {
                                  h.observation ||
                                  "-"
                                }
                              </td>

                            </tr>

                          )
                        )

                      ) : (

                        <tr>
                          <td
                            colSpan="4"
                            className="text-center p-4"
                          >
                            Aucun historique
                            disponible
                          </td>
                        </tr>

                      )}

                    </tbody>

                  </table>

                </div>

              )}

              <div className="modal-footer mt-4 flex justify-end">

                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() =>
                    setShowDetailModal(
                      false
                    )
                  }
                >
                  Fermer
                </button>

              </div>

            </div>

          </div>

        )}

      {/* ======================================================
          MODAL ANNOTER
      ====================================================== */}

      {showCommentModal &&
        selectedDossier && (

          <div className="modal-overlay">

            <div className="modal-card action-modal annotation-modal">

              <div className="action-modal-header">

                <div className="action-modal-title">

                  <div className="action-modal-icon annotation-icon">
                    <MessageSquare
                      size={20}
                    />
                  </div>

                  <div>
                    <h3>
                      Annoter le dossier
                    </h3>

                    <p>
                      Dossier N°{" "}
                      <strong>
                        {
                          selectedDossier.numeroDfd
                        }
                      </strong>
                    </p>
                  </div>

                </div>

                <button
                  type="button"
                  className="action-modal-close"
                  onClick={() =>
                    setShowCommentModal(
                      false
                    )
                  }
                  disabled={
                    actionLoading
                  }
                >
                  <X size={19} />
                </button>

              </div>

              <div className="action-modal-body">

                <div className="action-info-box annotation-info">

                  <MessageSquare
                    size={17}
                  />

                  <div>
                    <strong>
                      Annotation de l'agent
                    </strong>

                    <span>
                      Ajoutez une observation
                      ou une remarque
                      concernant
                      l'instruction de ce
                      dossier.
                    </span>
                  </div>

                </div>

                <form
                  onSubmit={
                    handleSaveAnnotation
                  }
                >

                  <div className="modern-form-group">

                    <label>
                      Commentaire /
                      Annotation
                      <span className="required-star">
                        *
                      </span>
                    </label>

                    <textarea
                      className="modern-textarea"
                      rows="6"
                      placeholder="Saisissez votre annotation ici..."
                      value={
                        annotationInput
                      }
                      onChange={(e) =>
                        setAnnotationInput(
                          e.target.value
                        )
                      }
                      required
                      disabled={
                        actionLoading
                      }
                    />

                    <div className="textarea-footer">

                      <span>
                        {
                          annotationInput.length
                        }{" "}
                        caractère
                        {annotationInput.length !==
                        1
                          ? "s"
                          : ""}
                      </span>

                      <span>
                        Cette annotation
                        sera enregistrée
                        dans le dossier.
                      </span>

                    </div>

                  </div>

                  <div className="action-modal-footer">

                    <button
                      type="button"
                      className="modal-btn modal-btn-secondary"
                      onClick={() =>
                        setShowCommentModal(
                          false
                        )
                      }
                      disabled={
                        actionLoading
                      }
                    >
                      <X size={15} />
                      Annuler
                    </button>

                    <button
                      type="submit"
                      className="modal-btn annotation-submit"
                      disabled={
                        actionLoading ||
                        !annotationInput.trim()
                      }
                    >
                      {actionLoading ? (
                        <>
                          <RefreshCw
                            size={
                              15
                            }
                            className="spin"
                          />
                          Enregistrement...
                        </>
                      ) : (
                        <>
                          <CheckCircle
                            size={
                              15
                            }
                          />
                          Enregistrer
                        </>
                      )}
                    </button>

                  </div>

                </form>

              </div>

            </div>

          </div>

        )}

      {/* ======================================================
          MODAL STATUER
      ====================================================== */}

      {showDecisionModal &&
        selectedDossier && (

          <div className="modal-overlay">

            <div className="modal-card action-modal decision-modal">

              <div className="action-modal-header">

                <div className="action-modal-title">

                  <div className="action-modal-icon decision-icon">
                    <CheckSquare
                      size={20}
                    />
                  </div>

                  <div>
                    <h3>
                      Statuer sur le
                      dossier
                    </h3>

                    <p>
                      Dossier N°{" "}
                      <strong>
                        {
                          selectedDossier.numeroDfd
                        }
                      </strong>
                    </p>
                  </div>

                </div>

                <button
                  type="button"
                  className="action-modal-close"
                  onClick={() =>
                    setShowDecisionModal(
                      false
                    )
                  }
                  disabled={
                    actionLoading
                  }
                >
                  <X size={19} />
                </button>

              </div>

              <div className="action-modal-body">

                <div className="action-info-box decision-info">

                  <AlertTriangle
                    size={17}
                  />

                  <div>
                    <strong>
                      Décision de
                      l'agent
                    </strong>

                    <span>
                      Vérifiez les
                      informations du
                      dossier avant de
                      valider définitivement
                      votre décision.
                    </span>
                  </div>

                </div>

                <form
                  onSubmit={
                    handleStatuer
                  }
                >

                  <div className="modern-form-group">

                    <label>
                      Décision
                      <span className="required-star">
                        *
                      </span>
                    </label>

                    <div className="decision-options">

                      <button
                        type="button"
                        className={`decision-option decision-approved ${
                          decisionForm.nouvelleDecision ===
                          "APPROUVEE"
                            ? "selected"
                            : ""
                        }`}
                        onClick={() =>
                          setDecisionForm(
                            {
                              ...decisionForm,
                              nouvelleDecision:
                                "APPROUVEE",
                            }
                          )
                        }
                        disabled={
                          actionLoading
                        }
                      >

                        <div className="decision-option-icon">
                          <CheckCircle
                            size={20}
                          />
                        </div>

                        <div className="decision-option-content">

                          <strong>
                            Approuvée
                          </strong>

                          <span>
                            Le dossier
                            est
                            accepté.
                          </span>

                        </div>

                        <div className="decision-radio">
                          {decisionForm.nouvelleDecision ===
                            "APPROUVEE" && (
                            <span />
                          )}
                        </div>

                      </button>

                      <button
                        type="button"
                        className={`decision-option decision-rejected ${
                          decisionForm.nouvelleDecision ===
                          "REFUSEE"
                            ? "selected"
                            : ""
                        }`}
                        onClick={() =>
                          setDecisionForm(
                            {
                              ...decisionForm,
                              nouvelleDecision:
                                "REFUSEE",
                            }
                          )
                        }
                        disabled={
                          actionLoading
                        }
                      >

                        <div className="decision-option-icon">
                          <XCircle
                            size={20}
                          />
                        </div>

                        <div className="decision-option-content">

                          <strong>
                            Refusée
                          </strong>

                          <span>
                            Le dossier
                            est
                            rejeté.
                          </span>

                        </div>

                        <div className="decision-radio">
                          {decisionForm.nouvelleDecision ===
                            "REFUSEE" && (
                            <span />
                          )}
                        </div>

                      </button>

                      <button
                        type="button"
                        className={`decision-option decision-complement ${
                          decisionForm.nouvelleDecision ===
                          "COMPLEMENT_DEMANDE"
                            ? "selected"
                            : ""
                        }`}
                        onClick={() =>
                          setDecisionForm(
                            {
                              ...decisionForm,
                              nouvelleDecision:
                                "COMPLEMENT_DEMANDE",
                            }
                          )
                        }
                        disabled={
                          actionLoading
                        }
                      >

                        <div className="decision-option-icon">
                          <AlertTriangle
                            size={20}
                          />
                        </div>

                        <div className="decision-option-content">

                          <strong>
                            Complément
                            demandé
                          </strong>

                          <span>
                            Des
                            informations
                            supplémentaires
                            sont
                            nécessaires.
                          </span>

                        </div>

                        <div className="decision-radio">
                          {decisionForm.nouvelleDecision ===
                            "COMPLEMENT_DEMANDE" && (
                            <span />
                          )}
                        </div>

                      </button>

                    </div>

                  </div>

                  <div className="form-row">

                    <div className="modern-form-group">

                      <label>
                        Nom du
                        département
                      </label>

                      <div className="input-with-icon">

                        <FileText
                          size={16}
                        />

                        <input
                          type="text"
                          className="modern-input"
                          value={
                            decisionForm.nomDepartement
                          }
                          onChange={(e) =>
                            setDecisionForm(
                              {
                                ...decisionForm,
                                nomDepartement:
                                  e.target.value,
                              }
                            )
                          }
                          disabled={
                            actionLoading
                          }
                        />

                      </div>

                    </div>

                    <div className="modern-form-group">

                      <label>
                        N° de Visa
                      </label>

                      <div className="input-with-icon">

                        <FileText
                          size={16}
                        />

                        <input
                          type="text"
                          className="modern-input"
                          placeholder="Ex : VISA-2026-001"
                          value={
                            decisionForm.numeroVisa
                          }
                          onChange={(e) =>
                            setDecisionForm(
                              {
                                ...decisionForm,
                                numeroVisa:
                                  e.target.value,
                              }
                            )
                          }
                          disabled={
                            actionLoading
                          }
                        />

                      </div>

                      <small>
                        Optionnel
                      </small>

                    </div>

                  </div>

                  <div className="modern-form-group">

                    <label>
                      Motif /
                      Commentaire de
                      décision
                      <span className="required-star">
                        *
                      </span>
                    </label>

                    <textarea
                      rows="5"
                      className="modern-textarea"
                      placeholder="Expliquez et justifiez votre décision..."
                      value={
                        decisionForm.commentaire
                      }
                      onChange={(e) =>
                        setDecisionForm(
                          {
                            ...decisionForm,
                            commentaire:
                              e.target.value,
                          }
                        )
                      }
                      required
                      disabled={
                        actionLoading
                      }
                    />

                    <div className="textarea-footer">

                      <span>
                        {
                          decisionForm
                            .commentaire
                            .length
                        }{" "}
                        caractère
                        {
                          decisionForm
                            .commentaire
                            .length !==
                          1
                            ? "s"
                            : ""
                        }
                      </span>

                      <span>
                        Le motif est
                        obligatoire.
                      </span>

                    </div>

                  </div>

                  <div className="action-modal-footer">

                    <button
                      type="button"
                      className="modal-btn modal-btn-secondary"
                      onClick={() =>
                        setShowDecisionModal(
                          false
                        )
                      }
                      disabled={
                        actionLoading
                      }
                    >
                      <X size={15} />
                      Annuler
                    </button>

                    <button
                      type="submit"
                      className="modal-btn decision-submit"
                      disabled={
                        actionLoading ||
                        !decisionForm.commentaire.trim()
                      }
                    >

                      {actionLoading ? (
                        <>
                          <RefreshCw
                            size={
                              15
                            }
                            className="spin"
                          />
                          Traitement...
                        </>
                      ) : (
                        <>
                          <CheckSquare
                            size={
                              15
                            }
                          />
                          Valider la
                          décision
                        </>
                      )}

                    </button>

                  </div>

                </form>

              </div>

            </div>

          </div>

        )}

    </div>
  );
};

export default AgentDashboard;