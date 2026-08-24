import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { adminService } from "../services/adminService";
import MonImageFond from "../assets/bg-auth.jpg";
function AdminDashboard() {
  useEffect(() => {
    document.body.style.margin = "0";
    document.body.style.padding = "0";
    document.body.style.overflowX = "hidden";
  }, []);

  const navigate = useNavigate();

  // Étape de l'interface (1: Accueil Admin, 2: Formulaire)
  const [step, setStep] = useState(1);
  // Type de formulaire ("AGENT" ou "SUPERVISEUR")
  const [formType, setFormType] = useState("");

  // Modèle de données pour les formulaires
  const initialFormData = {
    nom: "",
    prenom: "",
    email: "",
    password: "",
    telephoneFixe: "",
    telephoneMobile: "",
    adresse: "",
    role: "AGENT", // Sera réajusté automatiquement
    // Champs spécifiques Agent
    matricule: "",
    bureauRattachement: "",
    // Champ spécifique Superviseur
    departement: "",
  };

  const [formData, setFormData] = useState(initialFormData);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const passwordRegex =
    /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&.#_-])[A-Za-z\d@$!%*?&.#_-]{10,20}$/;

  // Lancement du formulaire de création
  const handleOpenForm = (type) => {
    setFormType(type);
    setFormData({
      ...initialFormData,
      role: type === "AGENT" ? "AGENT" : "SUPERVISEUR",
    });
    setConfirmPassword("");
    setError("");
    setMessage("");
    setStep(2);
  };

  // Annulation / Retour
  const handleBackToStep1 = () => {
    setStep(1);
    setFormType("");
    setError("");
    setMessage("");
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    // Contrôle du mot de passe
    if (
      !passwordRegex.test(formData.password) ||
      formData.password !== confirmPassword
    ) {
      setError(
        "Le mot de passe doit contenir entre 10 et 20 caractères, avec des lettres, des chiffres et un caractère spécial. Les deux mots de passe doivent être identiques."
      );
      return;
    }

    setIsLoading(true);

    try {
      // Nettoyage des données pour n'envoyer que ce qui est utile au backend
      let dataToSend = { ...formData };

      if (formType === "AGENT") {
        delete dataToSend.departement;
      } else if (formType === "SUPERVISEUR") {
        delete dataToSend.matricule;
        delete dataToSend.bureauRattachement;
      }

      if (formType === "AGENT") {
        await adminService.saveAgent(dataToSend);
        setMessage("✅ Compte Agent créé avec succès !");
      } else if (formType === "SUPERVISEUR") {
        await adminService.saveSuperviseur(dataToSend);
        setMessage("✅ Compte Superviseur créé avec succès !");
      }

      // Réinitialisation et retour automatique à l'étape 1 après 2,5 secondes
      setTimeout(() => {
        handleBackToStep1();
      }, 2500);
    } catch (err) {
      console.error("Erreur création compte:", err);

      // Extraction du message renvoyé par le backend
      const backendMessage = err.response?.data?.message || err.response?.data;

      if (
        backendMessage &&
        typeof backendMessage === "string" &&
        backendMessage.includes("déjà utilisé")
      ) {
        setError("⚠️ Cet email est déjà utilisé. Veuillez en saisir un autre.");
      } else {
        setError(
          typeof backendMessage === "string"
            ? backendMessage
            : "⚠️ Impossible de créer le compte. L'adresse email est peut-être déjà utilisée."
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      {/* SECTION GAUCHE : PRÉSENTATION PORTNET */}
      <div style={styles.leftSection}>
        <div style={styles.logoContainer}>
          <h1 style={styles.logoText}>PORTNET</h1>
          <p style={styles.logoSubtext}>— ESPACE ADMINISTRATION —</p>
        </div>

        <div style={styles.badgeLine}>
          <span style={styles.badgeText}>Panneau de Contrôle</span>
        </div>

        <h2 style={styles.mainTitle}>
          Gestion des Profils & Habilitations
          <br />
        </h2>

        <p style={styles.descriptionText}>
          En tant qu'administrateur, vous pouvez créer et configurer les comptes
          d'accès pour les agents douaniers chargés du traitement des dossiers et
          pour les superviseurs responsables de la gestion et du pilotage.
        </p>

        <div style={styles.featuresContainer}>
          <div style={styles.featureBadge}>🔐 Accès Sécurisé</div>
          <div style={styles.featureBadge}>👥 Gestion Multi-Rôles</div>
          <div style={styles.featureBadge}>⚡ Création Immédiate</div>
        </div>
      </div>

      {/* SECTION DROITE : ESPACE INTERACTIF */}
      <div style={styles.rightSection}>
        <div style={styles.formCard}>
          {message && <p style={styles.successAlert}>{message}</p>}
          {error && <p style={styles.errorAlert}>{error}</p>}

          {/* 🟢 STEP 1 : MENU DE SÉLECTION DE LA CRÉATION DE COMPTE */}
          {step === 1 && (
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <h3 style={styles.formTitle}>Bienvenue dans l'Espace Admin</h3>
              <p style={styles.formSubtitle}>
                Veuillez choisir le type de compte utilisateur que vous souhaitez
                créer dans le système.
              </p>

              <div style={styles.actionButtonsContainer}>
                <button
                  type="button"
                  onClick={() => handleOpenForm("AGENT")}
                  style={styles.cardButtonAgent}
                >
                  <div style={{ fontSize: "28px", marginBottom: "8px" }}>👮‍♂️</div>
                  <div style={{ fontWeight: "bold", fontSize: "16px" }}>
                    Créer un compte Agent
                  </div>
                  <div
                    style={{ fontSize: "12px", opacity: 0.8, marginTop: "4px" }}
                  >
                    Agent douanier chargé du traitement des DFD
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenForm("SUPERVISEUR")}
                  style={styles.cardButtonSuperviseur}
                >
                  <div style={{ fontSize: "28px", marginBottom: "8px" }}>👨‍💼</div>
                  <div style={{ fontWeight: "bold", fontSize: "16px" }}>
                    Créer un compte Superviseur
                  </div>
                  <div
                    style={{ fontSize: "12px", opacity: 0.8, marginTop: "4px" }}
                  >
                    Supervision et affectation des dossiers
                  </div>
                </button>
              </div>

              <div style={{ marginTop: "30px" }}>
                <button
                  type="button"
                  onClick={() => navigate("/login")}
                  style={styles.logoutButton}
                >
                  🚪 Se déconnecter
                </button>
              </div>
            </div>
          )}

          {/* 🟢 STEP 2 : FORMULAIRE DE CRÉATION DE COMPTE */}
          {step === 2 && (
            <form onSubmit={handleSubmit}>
              <h3 style={styles.formTitle}>
                {formType === "AGENT"
                  ? "Créer un Agent Douanier"
                  : "Créer un Superviseur"}
              </h3>
              <p style={styles.formSubtitle}>
                Remplissez les informations ci-dessous pour créer le compte.
              </p>

              {/* CHAMPS COMMUNS */}
              <div style={styles.inputGroup}>
                <label style={styles.label}>Nom *</label>
                <input
                  type="text"
                  name="nom"
                  value={formData.nom}
                  onChange={handleInputChange}
                  required
                  style={styles.input}
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Prénom *</label>
                <input
                  type="text"
                  name="prenom"
                  value={formData.prenom}
                  onChange={handleInputChange}
                  required
                  style={styles.input}
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Adresse Email *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  style={styles.input}
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Téléphone Fixe</label>
                <input
                  type="text"
                  name="telephoneFixe"
                  value={formData.telephoneFixe}
                  onChange={handleInputChange}
                  style={styles.input}
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Téléphone Mobile *</label>
                <input
                  type="text"
                  name="telephoneMobile"
                  value={formData.telephoneMobile}
                  onChange={handleInputChange}
                  required
                  style={styles.input}
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Adresse *</label>
                <input
                  type="text"
                  name="adresse"
                  value={formData.adresse}
                  onChange={handleInputChange}
                  required
                  style={styles.input}
                />
              </div>

              {/* CHAMPS SPÉCIFIQUES AGENT */}
              {formType === "AGENT" && (
                <>
                  <div style={styles.inputGroup}>
                    <label style={styles.label}>Matricule *</label>
                    <input
                      type="text"
                      name="matricule"
                      value={formData.matricule}
                      onChange={handleInputChange}
                      required
                      style={styles.input}
                    />
                  </div>

                  <div style={styles.inputGroup}>
                    <label style={styles.label}>Bureau de rattachement *</label>
                    <input
                      type="text"
                      name="bureauRattachement"
                      value={formData.bureauRattachement}
                      onChange={handleInputChange}
                      required
                      style={styles.input}
                    />
                  </div>
                </>
              )}

              {/* CHAMP SPÉCIFIQUE SUPERVISEUR */}
              {formType === "SUPERVISEUR" && (
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Département *</label>
                  <input
                    type="text"
                    name="departement"
                    value={formData.departement}
                    onChange={handleInputChange}
                    required
                    style={styles.input}
                  />
                </div>
              )}

              {/* MOT DE PASSE */}
              <div style={styles.inputGroup}>
                <label style={styles.label}>Mot de passe *</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  maxLength={20}
                  required
                  style={styles.input}
                  placeholder="••••••••"
                />
                {formData.password && !passwordRegex.test(formData.password) && (
                  <span style={styles.fieldError}>
                    10 à 20 caractères avec lettres, chiffres et caractère
                    spécial.
                  </span>
                )}
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Confirmer le mot de passe *</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  maxLength={20}
                  required
                  style={styles.input}
                />
                {confirmPassword && formData.password !== confirmPassword && (
                  <span style={styles.fieldError}>
                    Les mots de passe ne correspondent pas.
                  </span>
                )}
              </div>

              {/* BOUTONS D'ACTION */}
              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  marginTop: "20px",
                }}
              >
                <button
                  type="button"
                  onClick={handleBackToStep1}
                  disabled={isLoading}
                  style={styles.secondaryButton}
                >
                  ⬅ Retour
                </button>

                <button
                  type="submit"
                  disabled={isLoading}
                  style={{
                    ...styles.primaryButton,
                    opacity: isLoading ? 0.7 : 1,
                    cursor: isLoading ? "not-allowed" : "pointer",
                  }}
                >
                  {isLoading ? "Enregistrement..." : "Enregistrer"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

// 🟢 STYLES INLINE HARMONISÉS
const styles = {
  container: {
    display: "flex",
    minHeight: "100vh",
    width: "100vw",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    backgroundColor: "#f4f6f9",
  },
  leftSection: {
    flex: 1,
    backgroundImage: `linear-gradient(rgba(201, 196, 196, 0.45), rgba(255, 255, 255, 0.88 )), url(${MonImageFond})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    color: "#ffffff",
    padding: "60px 40px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
  },
  rightSection: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "40px 20px",
    backgroundColor: "#f8fafc",
    overflowY: "auto",
  },
  logoContainer: {
    marginBottom: "30px",
  },
  logoText: {
    fontSize: "36px",
    fontWeight: "800",
    letterSpacing: "3px",
    margin: 0,
    color: "#050505",
  },
  logoSubtext: {
    fontSize: "13px",
    letterSpacing: "2px",
    color: "#111213",
    marginTop: "5px",
  },
  badgeLine: {
    marginBottom: "15px",
  },
  badgeText: {
    backgroundColor: "rgba(0, 210, 255, 0.2)",
    color: "#000000",
    padding: "6px 14px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "bold",
  },
  mainTitle: {
    fontSize: "28px",
    fontWeight: "700",
    lineHeight: "1.3",
    marginBottom: "20px",
    color: "black",
  },
  descriptionText: {
    fontSize: "14px",
    lineHeight: "1.6",
    color: "rgb(2, 2, 2)",
    maxWidth: "500px",
    marginBottom: "30px",
  },
  featuresContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  featureBadge: {
    fontSize: "13px",
    color: "#353b42",
  },
  formCard: {
    backgroundColor: "#ffffff",
    borderRadius: "12px",
    boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
    padding: "40px",
    width: "100%",
    maxWidth: "520px",
  },
  formTitle: {
    fontSize: "22px",
    fontWeight: "700",
    color: "#1e293b",
    margin: "0 0 8px 0",
  },
  formSubtitle: {
    fontSize: "13px",
    color: "#64748b",
    marginBottom: "25px",
  },
  actionButtonsContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "15px",
    marginTop: "20px",
  },
  cardButtonAgent: {
    backgroundColor: "#f0f9ff",
    border: "2px solid #0284c7",
    color: "#0369a1",
    padding: "20px",
    borderRadius: "10px",
    cursor: "pointer",
    transition: "all 0.2s ease",
    textAlign: "center",
  },
  cardButtonSuperviseur: {
    backgroundColor: "#f5f3ff",
    border: "2px solid #7c3aed",
    color: "#5b21b6",
    padding: "20px",
    borderRadius: "10px",
    cursor: "pointer",
    transition: "all 0.2s ease",
    textAlign: "center",
  },
  logoutButton: {
    backgroundColor: "transparent",
    border: "1px solid #cbd5e1",
    color: "#64748b",
    padding: "8px 16px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "13px",
  },
  inputGroup: {
    marginBottom: "16px",
    textAlign: "left",
  },
  label: {
    display: "block",
    fontSize: "13px",
    fontWeight: "600",
    color: "#334155",
    marginBottom: "6px",
  },
  input: {
    width: "100%",
    padding: "10px 12px",
    borderRadius: "6px",
    border: "1px solid #cbd5e1",
    fontSize: "14px",
    outline: "none",
    boxSizing: "border-box",
  },
  fieldError: {
    color: "#ef4444",
    fontSize: "11px",
    marginTop: "4px",
    display: "block",
  },
  primaryButton: {
    flex: 2,
    backgroundColor: "#0284c7",
    color: "#ffffff",
    border: "none",
    padding: "12px",
    borderRadius: "6px",
    fontWeight: "bold",
    cursor: "pointer",
    fontSize: "14px",
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: "#e2e8f0",
    color: "#334155",
    border: "none",
    padding: "12px",
    borderRadius: "6px",
    fontWeight: "bold",
    cursor: "pointer",
    fontSize: "14px",
  },
  successAlert: {
    backgroundColor: "#dcfce7",
    color: "#15803d",
    padding: "12px",
    borderRadius: "6px",
    fontSize: "13px",
    marginBottom: "15px",
    fontWeight: "600",
  },
  errorAlert: {
    backgroundColor: "#fee2e2",
    color: "#b91c1c",
    padding: "12px",
    borderRadius: "6px",
    fontSize: "13px",
    marginBottom: "15px",
  },
};

export default AdminDashboard;