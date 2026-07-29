{/*ce fichier contient le code de la page de mot de passe oublier ; fpnctionnement via deux etape : le saisi de l'email et le scan du visage */}
import React, { useState, useEffect, useRef } from "react";
import { authService } from "../services/authService";
import MonImageFond from "../assets/bg-auth.jpg";
import { useNavigate } from "react-router-dom";
import * as faceapi from "@vladmandic/face-api";

function ForgotPassword() {
  const navigate = useNavigate();

  useEffect(() => {
    document.body.style.margin = "0";
    document.body.style.padding = "0";
    document.body.style.overflowX = "hidden";
  }, []);

  const [formData, setFormData] = useState({
    faceDescriptor: null,
  });

  const [confirmPassword, setConfirmPassword] = useState("");
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const passwordRegex =
    /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&.#_-])[A-Za-z\d@$!%*?&.#_-]{10,20}$/;
  const [error, setError] = useState("");
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [showCamera, setShowCamera] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [isModelsLoaded, setIsModelsLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleStartReset = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    // 🟢 ACTIVER LE CHARGEMENT
    setIsLoading(true);

    if (!formData.faceDescriptor) {
      setError("Veuillez scanner votre visage avant de continuer.");
      return;
    }

    try {
      const res = await authService.startForgotPassword(
        email,
        formData.faceDescriptor,
      );
      setMessage(
        res?.message || "Code de vérification envoyé ! Vérifiez vos e-mails.",
      );
      setStep(2);
    } catch (err) {
      setError(
        err.response?.data?.message || "Email introuvable ou erreur serveur.",
      );
    } finally {
      // 🟢 DÉSACTIVER LE CHARGEMENT
      setIsLoading(false);
    }
  };

  const openCamera = async () => {
    setError("");
    setShowCamera(true);
    setIsScanning(true);

    try {
      // FORCER LE BACKEND CPU POUR ÉVITER LE BUG WEBGL
      if (faceapi.tf && faceapi.tf.setBackend) {
        await faceapi.tf.setBackend("cpu");
      }

      // Charger les modèles
      if (!isModelsLoaded) {
        await faceapi.nets.tinyFaceDetector.loadFromUri("/models");
        await faceapi.nets.faceLandmark68Net.loadFromUri("/models");
        await faceapi.nets.faceRecognitionNet.loadFromUri("/models");
        setIsModelsLoaded(true);
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 } },
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Erreur openCamera :", err);
      setError("Erreur lors de l'accès à la caméra ou du chargement.");
      closeCamera();
    } finally {
      setIsScanning(false);
    }
  };

  // 2. Éteindre la caméra proprement
  const closeCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setShowCamera(false);
  };

  // 3. Capturer l'empreinte faciale
  const captureFace = async () => {
    if (!videoRef.current) return;
    setIsScanning(true);
    setError("");

    try {
      // S'assurer que le backend CPU est toujours actif
      if (faceapi.tf && faceapi.tf.setBackend) {
        await faceapi.tf.setBackend("cpu");
      }

      const video = videoRef.current;
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Lancer la détection
      const detection = await faceapi
        .detectSingleFace(
          canvas,
          new faceapi.TinyFaceDetectorOptions({
            inputSize: 320,
            scoreThreshold: 0.75,
          }),
        )
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (detection) {
        const descriptorArray = Array.from(detection.descriptor);
        setFormData((prev) => ({
          ...prev,
          faceDescriptor: JSON.stringify(descriptorArray),
        }));
        setMessage("Visage scanné avec succès !");
        closeCamera();
      } else {
        setError("Visage non détecté. Assurez-vous d'être bien de face.");
      }
    } catch (err) {
      console.error("Erreur capture :", err);
      setError("Erreur technique lors du calcul du visage.");
    } finally {
      setIsScanning(false);
    }
  };

  const handleConfirmReset = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (newPassword !== confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    
    // 🔴 VÉRIFICATION DU MOT DE PASSE (Comme dans Register)
    if (!passwordRegex.test(newPassword)) {
      setError("Le mot de passe ne respecte pas les critères requis.");
      return;
    }
    // 🟢 ACTIVER LE CHARGEMENT
    setIsLoading(true);
    try {
      await authService.resetPassword(email, otpCode, newPassword);
      setMessage(
        "Mot de passe réinitialisé ! Redirection vers la connexion...",
      );
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      console.error("Détail technique de l'erreur :", err.response?.data);
      setError(
        "Le code de vérification est invalide ou la mise à jour a échoué. Veuillez réessayer.",
      );
    } finally {
      // 🟢 DÉSACTIVER LE CHARGEMENT
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      {/* SECTION GAUCHE (Identique à Register) */}
      <div style={styles.leftSection}>
        <div style={styles.logoContainer}>
          <h1 style={styles.logoText}>PORTNET</h1>
          <p style={styles.logoSubtext}>— COMMERCE EXTÉRIEUR —</p>
        </div>

        <div style={styles.badgeLine}>
          <span style={styles.badgeText}>Récupération</span>
        </div>

        <h2 style={styles.mainTitle}>
          Réinitialisation Du Mot De Passe
          <br />
        </h2>

        <p style={styles.descriptionText}>
          Le Portail Marocain des Procédures du Commerce Extérieur vous permet
          de réinitialiser votre mot de passe en toute sécurité. Saisissez votre
          adresse e-mail afin de recevoir un code de vérification unique et
          récupérer l'accès à votre espace opérateur.
        </p>

        <div style={styles.featuresContainer}>
          <div style={styles.featureBadge}>🛡️ Connexion sécurisée</div>
          <div style={styles.featureBadge}>🕒 Disponibilité 24/24</div>
          <div style={styles.featureBadge}>📈 Performance et traçabilité</div>
        </div>
      </div>

      <div style={styles.rightSection}>
        <div style={styles.formCard}>
          <h3 style={styles.formTitle}>Mot de passe oublié ?</h3>
          <p style={styles.formSubtitle}>
            {step === 1
              ? "Étape 1/2 : Saisissez votre adresse email."
              : "Étape 2/2 : Saisissez le code de vérification reçu et votre nouveau mot de passe."}
          </p>

          {message && <p style={styles.successAlert}>{message}</p>}
          {error && <p style={styles.errorAlert}>{error}</p>}

          {step === 1 ? (
            <form onSubmit={handleStartReset}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Adresse Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={styles.input}
                  placeholder="votre.email@exemple.com"
                />
              </div>
              {/* CHAMP SCAN FACIAL */}
              <div style={styles.inputGroup}>
                <label style={styles.label}>
                  Reconnaissance faciale (Requis)
                </label>

                {!formData.faceDescriptor ? (
                  <button
                    type="button"
                    onClick={openCamera}
                    style={styles.cameraButton}
                  >
                    📷 Scanner mon visage
                  </button>
                ) : (
                  <div style={styles.faceSuccessBadge}>
                    ✅ Visage enregistré !
                    <button
                      type="button"
                      onClick={openCamera}
                      style={styles.reScanLink}
                    >
                      Refaire
                    </button>
                  </div>
                )}
              </div>

              {/* FENÊTRE/MODAL WEBCAM */}
              {showCamera && (
                <div style={styles.cameraModal}>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    style={styles.videoPreview}
                  />
                  <div
                    style={{ display: "flex", gap: "10px", marginTop: "10px" }}
                  >
                    <button
                      type="button"
                      onClick={captureFace}
                      disabled={isScanning}
                      style={styles.captureButton}
                    >
                      {isScanning ? "Analyse..." : "Capturer mon visage"}
                    </button>
                    <button
                      type="button"
                      onClick={closeCamera}
                      style={styles.cancelCameraButton}
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              )}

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
                    Envoi du code...
                  </>
                ) : (
                  "Envoyer le code de vérification"
                )}
              </button>

              <div style={styles.loginPromptContainer}>
                <button
                  type="button"
                  onClick={() => navigate("/login")}
                  style={styles.loginLinkButton}
                >
                  ← Retour à la connexion
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleConfirmReset}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Code De Vérification</label>
                <input
                  type="text"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  required
                  style={styles.inputOtp}
                  placeholder="Entrez votre code"
                />
              </div>

              {/* CHAMP NOUVEAU MOT DE PASSE */}
              <div style={styles.inputGroup}>
                <label style={styles.label}>Nouveau mot de passe</label>
                <input
                  type="password"
                  name="newPassword"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  maxLength={20}
                  required
                  style={styles.input}
                  placeholder="••••••••"
                />
                {/* Message d'erreur dynamique si la regex n'est pas respectée */}
                {newPassword && !passwordRegex.test(newPassword) && (
                  <span style={styles.fieldError}>
                    Au moins 10 caractères, incluant lettres, chiffres et un
                    caractère spécial (@$!%*?&.#_-).
                  </span>
                )}
              </div>

              {/* CHAMP CONFIRMER LE MOT DE PASSE */}
              <div style={styles.inputGroup}>
                <label style={styles.label}>Confirmer le mot de passe</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  maxLength={20}
                  required
                  style={styles.input}
                  placeholder="••••••••"
                />
                {/* Message d'erreur si la confirmation ne correspond pas */}
                {confirmPassword && newPassword !== confirmPassword && (
                  <span style={styles.fieldError}>
                    Les mots de passe ne correspondent pas.
                  </span>
                )}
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
                    Réinitialisation...
                  </>
                ) : (
                  "Valider le nouveau mot de passe"
                )}
              </button>

              <div style={styles.loginPromptContainer}>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  style={styles.loginLinkButton}
                >
                  ← Revenir à la saisie d'email
                </button>
              </div>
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
    padding: "40px 60px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    textAlign: "center",
    borderRight: "1px solid #e1e4e8",
    position: "relative",
    zIndex: 1,
    overflowY: "auto",
  },
  logoContainer: {
    marginBottom: "30px",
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
    fontWeight: "100",
    fontFamily: "Roboto, serif",
    color: "#00438b",
    letterSpacing: "1px",
  },
  mainTitle: {
    fontSize: "36px",
    color: "rgb(5, 5, 5)",
    fontFamily: "Roboto, serif",
    lineHeight: "1.2",
    fontWeight: "700",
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
    boxSizing: "border-box",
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
    margin: "0 0 25px 0",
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
  loginPromptContainer: {
    textAlign: "center",
    marginTop: "20px",
  },
  loginLinkButton: {
    background: "none",
    border: "none",
    color: "#00438b",
    fontSize: "14px",
    fontWeight: "bold",
    cursor: "pointer",
    padding: 0,
    textDecoration: "underline",
  },
  //CSS de reconnaissance faciale
  cameraButton: {
    width: "100%",
    padding: "10px",
    backgroundColor: "#e2e8f0",
    color: "#2d3748",
    border: "1px dashed #4a5568",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: "bold",
    cursor: "pointer",
  },

  faceSuccessBadge: {
    backgroundColor: "#c6f6d5",
    color: "#22543d",
    padding: "10px 14px",
    borderRadius: "8px",
    fontSize: "13px",
    fontWeight: "bold",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  reScanLink: {
    background: "none",
    border: "none",
    color: "#2b6cb0",
    textDecoration: "underline",
    cursor: "pointer",
    fontSize: "12px",
  },

  cameraModal: {
    border: "1px solid #cbd5e0",
    borderRadius: "10px",
    padding: "12px",
    backgroundColor: "#f8fafc",
    marginBottom: "18px",
    textAlign: "center",
  },

  videoPreview: {
    width: "100%",
    maxHeight: "220px",
    borderRadius: "8px",
    backgroundColor: "#000000",
    objectFit: "cover",
  },

  captureButton: {
    flex: 1,
    padding: "8px",
    backgroundColor: "#2b6cb0",
    color: "#ffffff",
    border: "none",
    borderRadius: "6px",
    fontWeight: "bold",
    cursor: "pointer",
  },

  cancelCameraButton: {
    padding: "8px 12px",
    backgroundColor: "#e2e8f0",
    color: "#4a5568",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
};

export default ForgotPassword;
