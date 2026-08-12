{
  /*ce fichier est pour login via deux etapes :
  1- saisir l'email et le mot de passe.
  2- sasir le code de verification 
  aprés la validaton de ces duex etapes y a une redirection vers la page xxxxxxxxx(n'est pas encore determiner ou on a oublie rde l'ajouter ici ) */
}

import React, { useState, useEffect } from "react";
import { authService } from "../services/authService";
import MonImageFond from "../assets/bg-auth.jpg";
import { useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();

  // Ajustement pour supprimer les marges parasites de la page
  useEffect(() => {
    document.body.style.margin = "0";
    document.body.style.padding = "0";
    document.body.style.overflowX = "hidden";
  }, []);

  // --- LOGIQUE METIER INTACTE ---
  const [credentials, setCredentials] = useState({
    email: "",
    password: "",
    role: "OPERATEUR",
  });
  const [otpData, setOtpData] = useState({ email: "", code: "" });
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (e) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value });
  };

  const handleStartLogin = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    // 🟢 ACTIVER LE CHARGEMENT
    setIsLoading(true);
    try {
      const res = await authService.startLogin(credentials);
      setMessage(
        res.message || "Code de vérification envoyé sur votre adresse mail !",
      );
      setOtpData({ ...otpData, email: credentials.email });
      setStep(2);
    } catch (err) {
      console.error("Erreur startLogin :", err.response?.data);
    
    // Récupère le message d'erreur précis renvoyé par le backend
    const backendMessage = err.response?.data?.message || err.response?.data;
    setError(typeof backendMessage === "string" ? backendMessage : "Email ou mot de passe incorrect.");
      
    } finally {
      // 🟢 DÉSACTIVER LE CHARGEMENT
      setIsLoading(false);
    }
  };

  const handleConfirmLogin = async (e) => {
  e.preventDefault();
  setError("");
  setMessage("");
  setIsLoading(true);

  try {
    const res = await authService.confirmLogin(otpData);
    
    // 🟢 Extraire 'data' si authService retourne la réponse Axios brute
    const data = res.data || res;

    if (data.accessToken) {
      sessionStorage.setItem("accessToken", data.accessToken);
      sessionStorage.setItem("refreshToken", data.refreshToken);
      sessionStorage.setItem("userEmail", data.email);
      sessionStorage.setItem("userRole", data.role);
    } else {
      console.error("Structure de la réponse inattendue:", res);
    }

    setMessage("Connexion réussie ! Redirection...");
    setTimeout(() => {
      navigate("/profile"); 
    }, 1500);
  } catch (err) {
    if (err.response?.status === 500) {
      setError("Une erreur serveur est survenue lors de la vérification.");
    } else {
      setError(err.response?.data?.message || "Code de vérification invalide ou expiré.");
    }
  } finally {
    setIsLoading(false);
  }
};

  if (step === 3) {
    return (
      <div
        style={{
          textAlign: "center",
          marginTop: "100px",
          fontFamily: '"Segoe UI", Roboto, sans-serif',
        }}
      >
        {message && (
          <p style={{ color: "#2f855a", fontSize: "20px", fontWeight: "bold" }}>
            {message}
          </p>
        )}
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.leftSection}>
        <div style={styles.logoContainer}>
          <h1 style={styles.logoText}>PORTNET</h1>
          <p style={styles.logoSubtext}>— COMMERCE EXTÉRIEUR —</p>
        </div>

        <div style={styles.badgeLine}>
          <span style={styles.badgeText}>Votre Espace</span>
        </div>

        <h2 style={styles.mainTitle}>
          Simulateur Des Coûts
          <br />
        </h2>

        <p style={styles.descriptionText}>
          Le Portail Marocain des Procédures du Commerce Extérieur met à votre
          disposition un espace de simulation des coûts d'importation et
          d'exportation. Conçu pour simplifier vos démarches, cet outil vous
          permet d'obtenir une estimation claire et fiable des coûts liés à vos
          opérations, tout en vous offrant une meilleure visibilité pour
          faciliter votre prise de décision.
        </p>

        <div style={styles.featuresContainer}>
          <div style={styles.featureBadge}>🛡️ Connexion sécurisée</div>
          <div style={styles.featureBadge}>🕒 Disponibilité 24/24</div>
          <div style={styles.featureBadge}>📈 Performance et traçabilité</div>
        </div>
      </div>

      <div style={styles.rightSection}>
        <div style={styles.formCard}>
          <h3 style={styles.formTitle}>Connexion</h3>
          <p style={styles.formSubtitle}>
            Accédez à votre compte opérateur en toute sécurité.
          </p>

          {message && <p style={styles.successAlert}>{message}</p>}
          {error && <p style={styles.errorAlert}>{error}</p>}

          {step === 1 ? (
            <form onSubmit={handleStartLogin}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Adresse Email</label>
                <input
                  type="email"
                  name="email"
                  value={credentials.email}
                  onChange={handleInputChange}
                  required
                  style={styles.input}
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Mot de passe</label>
                <input
                  type="password"
                  name="password"
                  value={credentials.password}
                  onChange={handleInputChange}
                  required
                  maxLength={20}
                  style={styles.input}
                  placeholder="••••••••"
                />
              </div>

              <div style={styles.forgotPasswordContainer}>
                <button
                  type="button"
                  onClick={() => navigate("/forgot-password")}
                  style={styles.linkButton}
                >
                  Mot de passe oublié ?
                </button>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                style={{
                  ...styles.primaryButton,
                  opacity: isLoading ? 0.7 : 1,
                  cursor: isLoading ? "not-allowed" : "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                }}
              >
                {isLoading ? (
                  <>
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                      style={{ animation: "spin 1s linear infinite" }}
                    >
                      <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
                      <circle
                        cx="12"
                        cy="12"
                        r="10"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="4"
                        strokeDasharray="31.4 31.4"
                        opacity="0.3"
                      />
                      <circle
                        cx="12"
                        cy="12"
                        r="10"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="4"
                        strokeDasharray="15 31.4"
                      />
                    </svg>
                    Connexion en cours...
                  </>
                ) : (
                  "Se connecter"
                )}
              </button>

              <div style={styles.registerPromptContainer}>
                <span style={styles.registerPromptText}>
                  Vous n'avez pas de compte ?{" "}
                </span>
                <button
                  type="button"
                  onClick={() => navigate("/register")}
                  style={styles.registerLinkButton}
                >
                  S'inscrire
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleConfirmLogin}>
              {/*<p style={styles.otpNotice}>Un code de vérification vous a été envoyé par mail pour sécuriser votre accès.</p>*/}

              <div style={styles.inputGroup}>
                <label style={styles.label}>Code de vérification</label>
                <input
                  type="text"
                  value={otpData.code}
                  onChange={(e) =>
                    setOtpData({ ...otpData, code: e.target.value })
                  }
                  required
                  maxLength={6}
                  style={styles.inputOtp}
                  placeholder="Entrez votre code"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                style={{
                  ...styles.successButton,
                  opacity: isLoading ? 0.7 : 1,
                  cursor: isLoading ? "not-allowed" : "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                }}
              >
                {isLoading ? (
                  <>
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                      style={{ animation: "spin 1s linear infinite" }}
                    >
                      <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
                      <circle
                        cx="12"
                        cy="12"
                        r="10"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="4"
                        strokeDasharray="31.4 31.4"
                        opacity="0.3"
                      />
                      <circle
                        cx="12"
                        cy="12"
                        r="10"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="4"
                        strokeDasharray="15 31.4"
                      />
                    </svg>
                    Validation...
                  </>
                ) : (
                  "Valider le code"
                )}
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                style={styles.registerLinkButton}
              >
                Réessayer la connexion
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    position: "absolute",
    top: 0,
    left: 0,
    width: "100vw",
    minHeight: "100vh",
    margin: 0,
    padding: 0,
    boxSizing: "border-box",
    fontFamily: '"Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    backgroundColor: "#ffffff",
  },

  leftSection: {
    flex: 1,
    backgroundColor: "#f4f6f8",
    backgroundImage: `linear-gradient(rgba(201, 196, 196, 0.45), rgba(255, 255, 255, 0.88 )), url(${MonImageFond})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    padding: "0px 60px 60px 60px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    textAlign: "center",
    borderRight: "1px solid #e1e4e8",
    position: "relative",
    zIndex: 1,
  },
  logoContainer: {
    position: "absolute",
    top: "0px",
    left: "50%",
    transform: "translateX(-50%)",
  },
  logoText: {
    fontSize: "50px",
    fontWeight: "500",
    fontFamily: "Roboto, serif",
    letterSpacing: "3px",
    color: "#00438b",
    marginBottom: "5px",
    textShadow: "2px 2px 4px rgba(0, 0, 0, 0.5)",
  },
  logoSubtext: {
    fontSize: "10px",
    letterSpacing: "2px",
    color: "#faab00",
    margin: "0 0 0 0",
    fontWeight: "600",
    fontFamily: "Roboto, serif",
  },
  badgeLine: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "10px",
  },
  badgeText: {
    fontSize: "40px",
    fontWeight: "500",
    fontFamily: "Roboto, serif",
    color: "#00438b",
    letterSpacing: "1px",
    marginTop: "100px",
  },
  mainTitle: {
    fontSize: "40px",
    color: "rgb(5, 5, 5)",
    fontFamily: "Roboto, serif",
    lineHeight: "1.2",
    fontWeight: "100",
    marginBottom: "25px",
    letterSpacing: "1px",
  },
  descriptionText: {
    fontSize: "15px",
    color: "#000000",
    lineHeight: "1.6",
    marginBottom: "40px",
    maxWidth: "500px",
  },
  featuresContainer: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
  },
  featureBadge: {
    backgroundColor: "#faab00",
    padding: "8px 16px",
    borderRadius: "20px",
    fontSize: "13px",
    color: "#4a5568",
    border: "1px solid #e2e8f0",
    boxShadow: "0 2px 4px rgba(0,0,0,0.02)",
  },
  rightSection: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "40px",
  },
  formCard: {
    width: "100%",
    maxWidth: "460px",
  },
  formTitle: {
    fontSize: "28px",
    color: "#1a202c",
    fontWeight: "700",
    margin: "0 0 8px 0",
  },
  formSubtitle: {
    fontSize: "14px",
    color: "#718096",
    margin: "0 0 30px 0",
  },
  inputGroup: {
    marginBottom: "18px",
    textAlign: "left",
  },
  label: {
    display: "block",
    fontSize: "14px",
    fontWeight: "600",
    color: "#2d3748",
    marginBottom: "6px",
  },
  input: {
    width: "100%",
    padding: "11px 14px",
    border: "1px solid #cbd5e0",
    borderRadius: "10px",
    backgroundColor: "#d3e1f0",
    fontSize: "15px",
    color: "#020202",
    boxSizing: "border-box",
    transition: "border-color 0.2s",
    outline: "none",
    fontWeight: "bold",
  },
  inputOtp: {
    width: "100%",
    padding: "12px 14px",
    border: "2px dashed #cbd5e0",
    borderRadius: "6px",
    backgroundColor: "#f7fafc",
    fontSize: "18px",
    textAlign: "center",
    color: "#000000",
    letterSpacing: "2px",
    boxSizing: "border-box",
  },
  successAlert: {
    backgroundColor: "#f0fff4",
    color: "#2f855a",
    padding: "12px",
    borderRadius: "4px",
    fontSize: "14px",
    marginBottom: "20px",
    border: "1px solid #c6f6d5",
  },
  errorAlert: {
    backgroundColor: "#fff5f5",
    color: "#c53030",
    padding: "12px",
    borderRadius: "4px",
    fontSize: "14px",
    marginBottom: "20px",
    border: "1px solid #fed7d7",
  },
  otpNotice: {
    fontSize: "14px",
    color: "#099b22",
    lineHeight: "1.5",
    marginBottom: "20px",
  },
  primaryButton: {
    width: "100%",
    padding: "13px",
    backgroundColor: "#1a365d",
    color: "#ffffff",
    border: "none",
    borderRadius: "4px",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer",
    marginTop: "10px",
  },
  successButton: {
    width: "100%",
    padding: "13px",
    backgroundColor: "#2f855a",
    color: "#ffffff",
    border: "none",
    borderRadius: "4px",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer",
    marginTop: "10px",
  },
  forgotPasswordContainer: {
    textAlign: "right",
    marginTop: "-8px",
    marginBottom: "15px",
  },
  linkButton: {
    background: "none",
    border: "none",
    color: "#00438b",
    fontSize: "13px",
    cursor: "pointer",
    padding: 0,
    textDecoration: "underline",
    fontWeight: "500",
  },
  registerPromptContainer: {
    textAlign: "center",
    marginTop: "20px",
  },
  registerPromptText: {
    fontSize: "14px",
    color: "#718096",
  },
  registerLinkButton: {
    background: "none",
    border: "none",
    color: "#00438b",
    fontSize: "14px",
    fontWeight: "bold",
    cursor: "pointer",
    padding: 0,
    textDecoration: "underline",
  },
};

export default Login;
