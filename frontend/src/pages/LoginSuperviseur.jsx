import React, { useState, useEffect } from "react";
import { authSuperviseurService } from "../services/authSuperviseurService";
import BackgroundVideo from "../assets/abdo.mp4";
import { useNavigate } from "react-router-dom";

function LoginSuperviseur() {
  const navigate = useNavigate();

  /* ============================================================
     SUPPRESSION DES MARGES DU BODY
  ============================================================ */

  useEffect(() => {
    document.body.style.margin = "0";
    document.body.style.padding = "0";
    document.body.style.overflowX = "hidden";

    return () => {
      document.body.style.margin = "";
      document.body.style.padding = "";
      document.body.style.overflowX = "";
    };
  }, []);

  /* ============================================================
     ÉTAT CONNEXION
  ============================================================ */

  const [credentials, setCredentials] = useState({
    email: "",
    password: "",
    role: "SUPERVISEUR",
  });

  const [otpData, setOtpData] = useState({
    email: "",
    code: "",
  });

  const [step, setStep] = useState(1);

  const [message, setMessage] = useState("");

  const [error, setError] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  /* ============================================================
     CHANGEMENT INPUT
  ============================================================ */

  const handleInputChange = (e) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value,
    });
  };

  /* ============================================================
     ÉTAPE 1
     EMAIL + MOT DE PASSE
  ============================================================ */

  const handleStartLogin = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");
    setIsLoading(true);

    try {
      const res =
        await authSuperviseurService.startLogin(credentials);

      console.log("Réponse startLogin :", res);



      setOtpData({
        email: credentials.email,
        code: "",
      });

      setStep(2);
    } catch (err) {
      console.error(
        "Erreur startLogin :",
        err.response?.data || err
      );

      const backendMessage =
        err.response?.data?.message ||
        err.response?.data;

      setError(
        typeof backendMessage === "string"
          ? backendMessage
          : "Email ou mot de passe incorrect."
      );
    } finally {
      setIsLoading(false);
    }
  };

  /* ============================================================
     ÉTAPE 2
     VALIDATION OTP
  ============================================================ */

  const handleConfirmLogin = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");
    setIsLoading(true);

    try {
      const res =
        await authSuperviseurService.confirmLogin(otpData);

      console.log("Réponse confirmLogin :", res);

      const data = res.data || res;

      console.log("Données reçues :", data);

      /* ========================================================
         VÉRIFICATION TOKEN
      ======================================================== */

      if (!data.accessToken) {
        console.error(
          "Aucun accessToken reçu :",
          data
        );

        setError(
          "Connexion impossible : aucun token reçu du serveur."
        );

        return;
      }

      /* ========================================================
         SAUVEGARDE SESSION
      ======================================================== */

      sessionStorage.setItem(
        "accessToken",
        data.accessToken
      );

      if (data.refreshToken) {
        sessionStorage.setItem(
          "refreshToken",
          data.refreshToken
        );
      } else {
        sessionStorage.removeItem("refreshToken");
      }

      sessionStorage.setItem(
        "userEmail",
        data.email || credentials.email
      );

      sessionStorage.setItem(
        "userRole",
        data.role || "SUPERVISEUR"
      );

      if (data.userId) {
        sessionStorage.setItem(
          "userId",
          data.userId
        );
      }

      console.log(
        "Token enregistré :",
        sessionStorage.getItem("accessToken")
      );

      console.log(
        "Email enregistré :",
        sessionStorage.getItem("userEmail")
      );

      console.log(
        "Role enregistré :",
        sessionStorage.getItem("userRole")
      );

      /* ========================================================
         CONNEXION RÉUSSIE
      ======================================================== */

      setMessage(
        "Connexion réussie ! Redirection..."
      );

      setTimeout(() => {
        navigate(
          "/superviseur/dashboard",
          {
            replace: true,
          }
        );
      }, 1000);
    } catch (err) {
      console.error(
        "Erreur confirmLogin :",
        err.response?.data || err
      );

      if (err.response?.status === 500) {
        setError(
          "Une erreur serveur est survenue lors de la vérification."
        );
      } else {
        setError(
          err.response?.data?.message ||
            "Code de vérification invalide ou expiré."
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  /* ============================================================
     RETOUR ÉTAPE 1
  ============================================================ */

  const handleBackToLogin = () => {
    setStep(1);

    setError("");

    setMessage("");

    setOtpData({
      email: "",
      code: "",
    });
  };

  /* ============================================================
     RENDER
  ============================================================ */

  return (
    <div style={styles.container}>

      {/* ========================================================
          PARTIE GAUCHE
          VIDÉO BACKGROUND
      ======================================================== */}

      <div style={styles.leftSection}>

        {/* ======================================================
            VIDÉO
        ====================================================== */}

        <video
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          style={styles.backgroundVideo}
        >
          <source
            src={BackgroundVideo}
            type="video/mp4"
          />

          Votre navigateur ne supporte pas la vidéo.
        </video>

        {/* ======================================================
            OVERLAY
        ====================================================== */}

        <div style={styles.videoOverlay} />

        <div style={styles.videoGradient} />

        {/* ======================================================
            CONTENU GAUCHE
        ====================================================== */}

        <div style={styles.leftContent}>

          {/* ====================================================
              LOGO
          ==================================================== */}

          <div style={styles.logoContainer}>

            <h1 style={styles.logoText}>
              PORTNET
            </h1>

            <p style={styles.logoSubtext}>
              — COMMERCE EXTÉRIEUR —
            </p>

          </div>

          {/* ====================================================
              BADGE
          ==================================================== */}

          <div style={styles.badgeLine}>

            <span style={styles.badgeText}>
              Votre Espace
            </span>

          </div>

          {/* ====================================================
              TITRE
          ==================================================== */}

          <h2 style={styles.mainTitle}>
            Franchise
            <br />

            <span style={styles.titleAccent}>
              Douanière
            </span>
          </h2>

          {/* ====================================================
              DESCRIPTION
          ==================================================== */}

          <p style={styles.descriptionText}>
            Le Portail Marocain des Procédures du
            Commerce Extérieur met à votre disposition
            un espace sécurisé pour superviser et gérer
            les demandes de franchise douanière.
          </p>

          {/* ====================================================
              FEATURES
          ==================================================== */}

          <div style={styles.featuresContainer}>

            <div style={styles.featureBadge}>

              <span style={styles.featureIcon}>
                🛡️
              </span>

              Connexion sécurisée

            </div>

            <div style={styles.featureBadge}>

              <span style={styles.featureIcon}>
                🕒
              </span>

              Disponibilité 24/24

            </div>

            <div style={styles.featureBadge}>

              <span style={styles.featureIcon}>
                📈
              </span>

              Performance et traçabilité

            </div>

          </div>

        </div>
      </div>

      {/* ========================================================
          PARTIE DROITE
          FORMULAIRE
      ======================================================== */}

      <div style={styles.rightSection}>

        <div style={styles.formCard}>

          {/* ====================================================
              TITRE
          ==================================================== */}

          <div style={styles.formHeader}>

            <div>

              <h3 style={styles.formTitle}>
                Connexion
              </h3>

              <p style={styles.formSubtitle}>
                Accédez à votre espace superviseur
              </p>

            </div>

          </div>

          {/* ====================================================
              INDICATEUR DES ÉTAPES
          ==================================================== */}

          <div style={styles.stepsContainer}>

            {/* ÉTAPE 1 */}

            <div style={styles.stepItem}>

              <div
                style={{
                  ...styles.stepCircle,
                  ...styles.stepActive,
                }}
              >
                1
              </div>

              <span
                style={{
                  ...styles.stepText,
                  ...styles.stepTextActive,
                }}
              >
                Identifiants
              </span>

            </div>

            {/* LIGNE */}

            <div style={styles.stepLine} />

            {/* ÉTAPE 2 */}

            <div style={styles.stepItem}>

              <div
                style={{
                  ...styles.stepCircle,
                  ...(step === 2
                    ? styles.stepActive
                    : styles.stepInactive),
                }}
              >
                2
              </div>

              <span
                style={{
                  ...styles.stepText,
                  ...(step === 2
                    ? styles.stepTextActive
                    : {}),
                }}
              >
                Vérification
              </span>

            </div>

          </div>

          {/* ====================================================
              MESSAGE SUCCÈS
          ==================================================== */}

          {message && (
            <div style={styles.successAlert}>

              <span style={styles.alertIcon}>
                ✓
              </span>

              <span>
                {message}
              </span>

            </div>
          )}

          {/* ====================================================
              MESSAGE ERREUR
          ==================================================== */}

          {error && (
            <div style={styles.errorAlert}>

              <span style={styles.alertIcon}>
                !
              </span>

              <span>
                {error}
              </span>

            </div>
          )}

          {/* ====================================================
              ÉTAPE 1
          ==================================================== */}

          {step === 1 ? (

            <form onSubmit={handleStartLogin}>

              {/* EMAIL */}

              <div style={styles.inputGroup}>

                <label style={styles.label}>
                  Adresse Email
                </label>

                <input
                  type="email"
                  name="email"
                  value={credentials.email}
                  onChange={handleInputChange}
                  required
                  autoComplete="email"
                  style={styles.input}
                  placeholder="exemple@email.com"
                />

              </div>

              {/* PASSWORD */}

              <div style={styles.inputGroup}>

                <label style={styles.label}>
                  Mot de passe
                </label>

                <input
                  type="password"
                  name="password"
                  value={credentials.password}
                  onChange={handleInputChange}
                  required
                  maxLength={20}
                  autoComplete="current-password"
                  style={styles.input}
                  placeholder="••••••••"
                />

              </div>

              {/* MOT DE PASSE OUBLIÉ */}

              <div
                style={
                  styles.forgotPasswordContainer
                }
              >

                <button
                  type="button"
                  onClick={() =>
                    navigate("/forgot-password")
                  }
                  style={styles.linkButton}
                >
                  Mot de passe oublié ?
                </button>

              </div>

              {/* BOUTON */}

              <button
                type="submit"
                disabled={isLoading}
                style={{
                  ...styles.primaryButton,
                  opacity: isLoading ? 0.7 : 1,
                  cursor: isLoading
                    ? "not-allowed"
                    : "pointer",
                }}
              >

                {isLoading ? (
                  <>
                    <span style={styles.spinner} />

                    Connexion en cours...
                  </>
                ) : (
                  <>
                    Se connecter


                  </>
                )}

              </button>

            </form>

          ) : (

            /* ==================================================
               ÉTAPE 2
            ================================================== */

            <form onSubmit={handleConfirmLogin}>

              {/* INFO OTP */}

              <div style={styles.otpInfo}>

                <div style={styles.otpIcon}>
                  ✉
                </div>

                <div>

                  <strong>
                    Vérifiez votre adresse email
                  </strong>

                  <p>
                    Un code de vérification a été
                    envoyé à :
                  </p>

                  <span
                    style={styles.emailHighlight}
                  >
                    {otpData.email}
                  </span>

                </div>

              </div>

              {/* OTP */}

              <div style={styles.inputGroup}>

                <label style={styles.label}>
                  Code de vérification
                </label>

                <input
                  type="text"
                  value={otpData.code}
                  onChange={(e) => {

                    const value =
                      e.target.value
                        .replace(/\D/g, "")
                        .slice(0, 6);

                    setOtpData({
                      ...otpData,
                      code: value,
                    });

                  }}
                  required
                  maxLength={6}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  autoFocus
                  style={styles.inputOtp}
                  placeholder="000000"
                />

              </div>

              {/* BOUTON VALIDATION */}

              <button
                type="submit"
                disabled={
                  isLoading ||
                  otpData.code.length !== 6
                }
                style={{
                  ...styles.primaryButton,

                  opacity:
                    isLoading ||
                    otpData.code.length !== 6
                      ? 0.7
                      : 1,

                  cursor:
                    isLoading ||
                    otpData.code.length !== 6
                      ? "not-allowed"
                      : "pointer",
                }}
              >

                {isLoading ? (
                  <>
                    <span style={styles.spinner} />

                    Validation...
                  </>
                ) : (
                  <>
                    Valider le code

                    <span style={styles.buttonArrow}>
                      →
                    </span>
                  </>
                )}

              </button>

              {/* RETOUR */}

              <button
                type="button"
                onClick={handleBackToLogin}
                style={styles.retryButton}
              >
                ← Réessayer la connexion
              </button>

            </form>
          )}

          {/* ====================================================
              FOOTER
          ==================================================== */}

          <div style={styles.formFooter}>

            <span>
              PORTNET
            </span>

            <span style={styles.footerDot}>
              •
            </span>

            <span>
              Guichet Unique National
            </span>

          </div>

        </div>

      </div>

    </div>
  );
}

/* ==============================================================
   STYLES
================================================================ */

const styles = {

  /* ============================================================
     PAGE
  ============================================================ */

  container: {
    position: "relative",

    display: "flex",

    width: "100vw",

    minHeight: "100vh",

    height: "100vh",

    margin: 0,

    padding: 0,

    boxSizing: "border-box",

    overflow: "hidden",

    fontFamily:
      '"Inter", "Segoe UI", Roboto, Helvetica, Arial, sans-serif',

    backgroundColor: "#ffffff",
  },

  /* ============================================================
     PARTIE GAUCHE
  ============================================================ */

  leftSection: {
    position: "relative",

    flex: "1.05",

    minWidth: 0,

    height: "100vh",

    overflow: "hidden",

    display: "flex",

    alignItems: "center",

    justifyContent: "center",

    textAlign: "center",

    color: "#ffffff",
  },

  /* ============================================================
     VIDÉO
  ============================================================ */

  backgroundVideo: {
    position: "absolute",

    top: 0,

    left: 0,

    width: "100%",

    height: "100%",

    objectFit: "cover",

    objectPosition: "center",

    zIndex: 0,

    transform: "scale(1.02)",
  },

  /* ============================================================
     OVERLAY
  ============================================================ */

  videoOverlay: {
    position: "absolute",

    inset: 0,

    zIndex: 1,

    background:
      "rgba(3, 24, 55, 0.58)",
  },

  videoGradient: {
    position: "absolute",

    inset: 0,

    zIndex: 2,


    pointerEvents: "none",
  },

  /* ============================================================
     CONTENU GAUCHE
  ============================================================ */

  leftContent: {
    position: "relative",

    zIndex: 5,

    width: "100%",

    maxWidth: "600px",

    padding: "50px",

    boxSizing: "border-box",

    display: "flex",

    flexDirection: "column",

    alignItems: "center",

    justifyContent: "center",
  },

  /* ============================================================
     LOGO
  ============================================================ */

  logoContainer: {
    marginBottom: "55px",
  },

  logoText: {
    margin: 0,

    fontSize: "58px",

    lineHeight: "1",

    fontWeight: "800",

    fontFamily:
      '"Times New Roman", Georgia, serif',

    letterSpacing: "4px",

    color: "#ffffff",

    textShadow:
      "0 5px 20px rgba(0,0,0,0.40)",
  },

  logoSubtext: {
    margin: "8px 0 0",

    color: "#F5B719",

    fontSize: "10px",

    fontWeight: "700",

    letterSpacing: "2.5px",
  },

  /* ============================================================
     BADGE
  ============================================================ */

  badgeLine: {
    display: "flex",

    alignItems: "center",

    justifyContent: "center",

    marginBottom: "16px",
  },

  badgeText: {
    padding: "8px 18px",

    borderRadius: "30px",

    background:
      "rgba(245,183,25,0.12)",

    border:
      "1px solid rgba(245,183,25,0.45)",

    color: "#F5B719",

    fontSize: "11px",

    fontWeight: "800",

    letterSpacing: "2px",

    textTransform: "uppercase",
  },

  /* ============================================================
     TITRE
  ============================================================ */

  mainTitle: {
    margin: 0,

    color: "#ffffff",

    fontSize:
      "clamp(2.5rem, 4vw, 4.2rem)",

    lineHeight: "1.05",

    fontWeight: "700",

    letterSpacing: "-1.8px",

    textShadow:
      "0 7px 25px rgba(0,0,0,0.35)",
  },

  titleAccent: {
    color: "#F5B719",
  },

  /* ============================================================
     DESCRIPTION
  ============================================================ */

  descriptionText: {
    maxWidth: "500px",

    margin:
      "22px auto 32px",

    color:
      "rgba(255,255,255,0.80)",

    fontSize: "14px",

    lineHeight: "1.7",

    fontWeight: "400",
  },

  /* ============================================================
     FEATURES
  ============================================================ */

  featuresContainer: {
    display: "flex",

    justifyContent: "center",

    gap: "10px",

    flexWrap: "wrap",
  },

  featureBadge: {
    display: "flex",

    alignItems: "center",

    gap: "6px",

    padding: "9px 13px",

    borderRadius: "30px",

    background:
      "rgba(255,255,255,0.10)",

    border:
      "1px solid rgba(255,255,255,0.20)",

    backdropFilter: "blur(10px)",

    WebkitBackdropFilter: "blur(10px)",

    color:
      "rgba(255,255,255,0.90)",

    fontSize: "10px",

    fontWeight: "600",
  },

  featureIcon: {
    fontSize: "12px",
  },

  /* ============================================================
     PARTIE DROITE
  ============================================================ */

  rightSection: {
    flex: "0.95",

    height: "100vh",

    minWidth: 0,

    display: "flex",

    alignItems: "center",

    justifyContent: "center",

    padding: "40px 70px",

    boxSizing: "border-box",

    background:
      "linear-gradient(145deg, #ffffff 0%, #f7faff 100%)",
  },

  /* ============================================================
     FORM CARD
  ============================================================ */

  formCard: {
    width: "100%",

    maxWidth: "450px",
  },

  /* ============================================================
     HEADER
  ============================================================ */

  formHeader: {
    width: "100%",

    display: "flex",

    alignItems: "center",

    justifyContent: "center",

    textAlign: "center",

    marginBottom: "30px",
  },

  formTitle: {
    margin: 0,

    color: "#102A43",

    fontSize: "29px",

    fontWeight: "750",

    letterSpacing: "-0.8px",

    textAlign: "center",
  },

  formSubtitle: {
    margin: "5px 0 0",

    color: "#718096",

    fontSize: "13px",

    textAlign: "center",
  },

  /* ============================================================
     ÉTAPES
  ============================================================ */

  stepsContainer: {
    display: "flex",

    alignItems: "center",

    marginBottom: "28px",
  },

  stepItem: {
    display: "flex",

    alignItems: "center",

    gap: "8px",
  },

  stepCircle: {
    width: "28px",

    height: "28px",

    borderRadius: "50%",

    display: "flex",

    alignItems: "center",

    justifyContent: "center",

    fontSize: "11px",

    fontWeight: "800",
  },

  stepActive: {
    backgroundColor: "#00438B",

    color: "#ffffff",

    boxShadow:
      "0 5px 12px rgba(0,67,139,0.22)",
  },

  stepInactive: {
    backgroundColor: "#EDF2F7",

    color: "#A0AEC0",
  },

  stepText: {
    fontSize: "10px",

    color: "#A0AEC0",

    fontWeight: "600",
  },

  stepTextActive: {
    color: "#00438B",
  },

  stepLine: {
    flex: 1,

    height: "1px",

    margin: "0 12px",

    backgroundColor: "#E2E8F0",
  },

  /* ============================================================
     ALERT SUCCESS
  ============================================================ */

  successAlert: {
    display: "flex",

    alignItems: "center",

    gap: "9px",

    marginBottom: "20px",

    padding: "12px 14px",

    borderRadius: "10px",

    backgroundColor: "#F0FFF4",

    border:
      "1px solid #C6F6D5",

    color: "#276749",

    fontSize: "12px",

    lineHeight: "1.5",
  },

  /* ============================================================
     ALERT ERROR
  ============================================================ */

  errorAlert: {
    display: "flex",

    alignItems: "center",

    gap: "9px",

    marginBottom: "20px",

    padding: "12px 14px",

    borderRadius: "10px",

    backgroundColor: "#FFF5F5",

    border:
      "1px solid #FED7D7",

    color: "#C53030",

    fontSize: "12px",

    lineHeight: "1.5",
  },

  alertIcon: {
    width: "20px",

    height: "20px",

    flexShrink: 0,

    display: "flex",

    alignItems: "center",

    justifyContent: "center",

    borderRadius: "50%",

    fontWeight: "800",
  },

  /* ============================================================
     INPUT
  ============================================================ */

  inputGroup: {
    marginBottom: "19px",

    textAlign: "left",
  },

  label: {
    display: "block",

    marginBottom: "7px",

    color: "#2D3748",

    fontSize: "12px",

    fontWeight: "700",
  },

  input: {
    width: "100%",

    height: "48px",

    padding: "0 15px",

    boxSizing: "border-box",

    border:
      "1px solid #CBD5E0",

    borderRadius: "10px",

    backgroundColor: "#F8FAFC",

    color: "#1A202C",

    fontSize: "14px",

    outline: "none",

    transition:
      "all 0.2s ease",
  },

  /* ============================================================
     OTP
  ============================================================ */

  inputOtp: {
    width: "100%",

    height: "58px",

    padding: "0 15px",

    boxSizing: "border-box",

    border:
      "1.5px dashed #B8C7D9",

    borderRadius: "10px",

    backgroundColor: "#F8FAFC",

    color: "#00438B",

    fontSize: "25px",

    fontWeight: "700",

    textAlign: "center",

    letterSpacing: "8px",

    outline: "none",
  },

  /* ============================================================
     MOT DE PASSE OUBLIÉ
  ============================================================ */

  forgotPasswordContainer: {
    textAlign: "right",

    marginTop: "-5px",

    marginBottom: "18px",
  },

  linkButton: {
    padding: 0,

    border: "none",

    background: "none",

    color: "#00438B",

    fontSize: "11px",

    fontWeight: "600",

    cursor: "pointer",

    textDecoration: "none",
  },

  /* ============================================================
     BOUTON PRINCIPAL
  ============================================================ */

  primaryButton: {
    width: "100%",

    height: "48px",

    display: "flex",

    alignItems: "center",

    justifyContent: "center",

    gap: "10px",

    border: "none",

    borderRadius: "10px",

    background:
      "linear-gradient(135deg, #00438B, #0065B3)",

    color: "#ffffff",

    fontSize: "13px",

    fontWeight: "700",

    cursor: "pointer",

    boxShadow:
      "0 8px 20px rgba(0,67,139,0.20)",

    transition:
      "all 0.25s ease",
  },

  buttonArrow: {
    fontSize: "18px",

    lineHeight: "1",
  },

  /* ============================================================
     SPINNER
  ============================================================ */

  spinner: {
    width: "16px",

    height: "16px",

    border:
      "2px solid rgba(255,255,255,0.35)",

    borderTop:
      "2px solid #ffffff",

    borderRadius: "50%",

    animation:
      "loginSuperviseurSpin 0.8s linear infinite",
  },

  /* ============================================================
     OTP INFO
  ============================================================ */

  otpInfo: {
    display: "flex",

    alignItems: "flex-start",

    gap: "12px",

    marginBottom: "22px",

    padding: "15px",

    borderRadius: "12px",

    background:
      "rgba(0,67,139,0.05)",

    border:
      "1px solid rgba(0,67,139,0.10)",

    color: "#2D3748",

    fontSize: "12px",

    lineHeight: "1.5",
  },

  otpIcon: {
    width: "35px",

    height: "35px",

    flexShrink: 0,

    borderRadius: "10px",

    display: "flex",

    alignItems: "center",

    justifyContent: "center",

    backgroundColor: "#00438B",

    color: "#ffffff",

    fontSize: "15px",
  },

  emailHighlight: {
    color: "#00438B",

    fontWeight: "700",
  },

  /* ============================================================
     BOUTON RETOUR
  ============================================================ */

  retryButton: {
    width: "100%",

    marginTop: "15px",

    padding: "10px",

    border: "none",

    background: "transparent",

    color: "#00438B",

    fontSize: "11px",

    fontWeight: "600",

    cursor: "pointer",
  },

  /* ============================================================
     FOOTER
  ============================================================ */

  formFooter: {
    display: "flex",

    alignItems: "center",

    justifyContent: "center",

    gap: "8px",

    marginTop: "38px",

    paddingTop: "18px",

    borderTop:
      "1px solid #EDF2F7",

    color: "#A0AEC0",

    fontSize: "9px",

    fontWeight: "600",

    textTransform: "uppercase",

    letterSpacing: "0.7px",
  },

  footerDot: {
    color: "#F5B719",
  },
};

/* ==============================================================
   ANIMATION
================================================================ */

if (
  typeof document !== "undefined" &&
  !document.getElementById(
    "login-superviseur-animation-style"
  )
) {
  const styleElement =
    document.createElement("style");

  styleElement.id =
    "login-superviseur-animation-style";

  styleElement.innerHTML = `
    @keyframes loginSuperviseurSpin {
      from {
        transform: rotate(0deg);
      }

      to {
        transform: rotate(360deg);
      }
    }

    input:focus {
      border-color: #00438B !important;

      box-shadow:
        0 0 0 3px rgba(0,67,139,0.08);

      background-color:
        #ffffff !important;
    }

    button:hover {
      filter: brightness(1.04);
    }
  `;

  document.head.appendChild(
    styleElement
  );
}

export default LoginSuperviseur;