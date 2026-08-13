import React, { useState, useEffect, useRef } from "react";
import { authService } from "../services/authService";
import MonImageFond from "../assets/bg-auth.jpg";
import { useNavigate } from "react-router-dom";
import * as faceapi from "@vladmandic/face-api";

function Register() {
  const navigate = useNavigate();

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

  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    email: "",
    password: "",
    telephoneFixe: "",
    telephoneMobile: "",
    adresse: "",
    role: "OPERATEUR",
    faceDescriptor: null,

    raisonSociale: "",
    centreRC: "",
    ifu: "",
    numeroEnregistrement: "",
    numeroRC: "",
    codePIN: "",
    taxeProfessionnelle: "",
    numeroFichierDCE: "",
    numeroVoie: "",
    libelleVoie: "",
    codePostal: "",
    localite: "",
  });

  const [confirmPassword, setConfirmPassword] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isCompleted, setIsCompleted] = useState(false);

  const [showCamera, setShowCamera] = useState(false);
  const [isModelsLoaded, setIsModelsLoaded] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const passwordRegex =
    /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&.#_-])[A-Za-z\d@$!%*?&.#_-]{10,20}$/;

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // =========================================================
  // ÉTAPE 1 : DEMANDE DU CODE
  // =========================================================

  const handleStartRegister = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!formData.faceDescriptor) {
      setError("Veuillez scanner votre visage avant de continuer.");
      return;
    }

    if (
      !passwordRegex.test(formData.password) ||
      formData.password !== confirmPassword
    ) {
      setError("Veuillez corriger les erreurs avant de soumettre.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await authService.startRegister({
        email: formData.email,
      });

      setMessage(res.message || "Code de validation envoyé par mail !");
      setStep(2);

      setTimeout(() => {
        setStep(1);
        setError(
          "Le code de vérification a expiré (limite de 5 minutes). Veuillez recommencer."
        );
        setMessage("");
        setCode("");
      }, 300000);
    } catch (err) {
      if (err.response?.status === 500) {
        setError(
          "Une erreur technique est survenue. Veuillez contacter l'administrateur."
        );
      } else {
        setError(
          err.response?.data?.message ||
            "Une erreur est survenue lors de l'envoi du code."
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  // =========================================================
  // CAMÉRA
  // =========================================================

  const openCamera = async () => {
    setError("");
    setShowCamera(true);
    setIsScanning(true);

    try {
      if (faceapi.tf && faceapi.tf.setBackend) {
        await faceapi.tf.setBackend("cpu");
      }

      if (!isModelsLoaded) {
        await faceapi.nets.tinyFaceDetector.loadFromUri("/models");
        await faceapi.nets.faceLandmark68Net.loadFromUri("/models");
        await faceapi.nets.faceRecognitionNet.loadFromUri("/models");

        setIsModelsLoaded(true);
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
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

  const closeCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    setShowCamera(false);
  };

  // =========================================================
  // CAPTURE VISAGE
  // =========================================================

  const captureFace = async () => {
    if (!videoRef.current) return;

    setIsScanning(true);
    setError("");

    try {
      if (faceapi.tf && faceapi.tf.setBackend) {
        await faceapi.tf.setBackend("cpu");
      }

      const video = videoRef.current;

      const canvas = document.createElement("canvas");

      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;

      const ctx = canvas.getContext("2d");

      ctx.drawImage(
        video,
        0,
        0,
        canvas.width,
        canvas.height
      );

      const detection = await faceapi
        .detectSingleFace(
          canvas,
          new faceapi.TinyFaceDetectorOptions({
            inputSize: 320,
            scoreThreshold: 0.75,
          })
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
        setError(
          "Visage non détecté. Assurez-vous d'être bien de face."
        );
      }
    } catch (err) {
      console.error("Erreur capture :", err);
      setError(
        "Erreur technique lors du calcul du visage."
      );
    } finally {
      setIsScanning(false);
    }
  };

  // =========================================================
  // ÉTAPE 2 : CONFIRMATION
  // =========================================================

  const handleConfirmRegister = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");
    setIsLoading(true);

    try {
      const res = await authService.confirmRegister(
        code,
        formData
      );

      setMessage(
        res.message ||
          "Compte activé avec succès ! Tu peux te connecter."
      );

      setIsCompleted(true);
    } catch (err) {
      if (err.response?.status === 500) {
        setError(
          "Une erreur serveur est survenue lors de la création de votre compte. Veuillez réessayer plus tard."
        );
      } else {
        setError(
          err.response?.data?.message ||
            "Code invalide ou expiré."
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <div style={styles.container}>

      {/* =====================================================
          SECTION GAUCHE
      ===================================================== */}

      <div style={styles.leftSection}>

        <div style={styles.overlay}></div>

        <div style={styles.leftContent}>

          <div style={styles.logoContainer}>
            <h1 style={styles.logoText}>PORTNET</h1>

            <p style={styles.logoSubtext}>
              — COMMERCE EXTÉRIEUR —
            </p>
          </div>

          <div style={styles.badgeLine}>
            <span style={styles.badgeText}>
              Votre Espace
            </span>
          </div>

          <h2 style={styles.mainTitle}>
            Gestion des Franchises
            <br />
            Douanières
          </h2>

          <p style={styles.descriptionText}>
            Le Portail Marocain des Procédures du Commerce
            Extérieur vous permet de saisir, soumettre et
            suivre vos demandes de franchise douanière en
            ligne (DFD). Cet outil simplifie vos démarches
            administratives, assure le suivi chronologique
            de vos dossiers et centralise tous vos documents
            justificatifs.
          </p>

          <div style={styles.featuresContainer}>

            <div style={styles.featureBadge}>
              🛡️ Connexion sécurisée
            </div>

            <div style={styles.featureBadge}>
              🕒 Disponibilité 24/24
            </div>

            <div style={styles.featureBadge}>
              📈 Performance et traçabilité
            </div>

          </div>

        </div>
      </div>

      {/* =====================================================
          SECTION DROITE
      ===================================================== */}

      <div style={styles.rightSection}>

        <div style={styles.formCard}>

          <div style={styles.formHeader}>

            <h3 style={styles.formTitle}>
              {step === 1
                ? "Créer mon espace"
                : "Vérification du compte"}
            </h3>

            <p style={styles.formSubtitle}>
              {step === 1
                ? "Renseignez vos informations pour créer votre compte opérateur."
                : "Saisissez le code reçu par email pour confirmer votre inscription."}
            </p>

          </div>

          {/* ALERTES */}

          {message && (
            <div style={styles.successAlert}>
              <span>✓</span>
              <span>{message}</span>
            </div>
          )}

          {error && (
            <div style={styles.errorAlert}>
              <span>!</span>
              <span>{error}</span>
            </div>
          )}

          {/* =================================================
              ÉTAPE 1
          ================================================= */}

          {step === 1 ? (

            <form onSubmit={handleStartRegister}>

              <div style={styles.formGrid}>

                {/* NOM */}

                <div style={styles.inputGroup}>
                  <label style={styles.label}>
                    Nom
                  </label>

                  <input
                    type="text"
                    name="nom"
                    value={formData.nom}
                    onChange={handleInputChange}
                    required
                    style={styles.input}
                    placeholder="Votre nom"
                  />
                </div>

                {/* PRÉNOM */}

                <div style={styles.inputGroup}>
                  <label style={styles.label}>
                    Prénom
                  </label>

                  <input
                    type="text"
                    name="prenom"
                    value={formData.prenom}
                    onChange={handleInputChange}
                    required
                    style={styles.input}
                    placeholder="Votre prénom"
                  />
                </div>

              </div>

              {/* TELEPHONE FIXE */}

              <div style={styles.inputGroup}>
                <label style={styles.label}>
                  Téléphone fixe
                </label>

                <input
                  type="text"
                  name="telephoneFixe"
                  value={formData.telephoneFixe}
                  onChange={handleInputChange}
                  required
                  style={styles.input}
                  placeholder="05 XX XX XX XX"
                />
              </div>

              {/* TELEPHONE MOBILE */}

              <div style={styles.inputGroup}>
                <label style={styles.label}>
                  Téléphone mobile
                </label>

                <input
                  type="text"
                  name="telephoneMobile"
                  value={formData.telephoneMobile}
                  onChange={handleInputChange}
                  required
                  style={styles.input}
                  placeholder="06 XX XX XX XX"
                />
              </div>

              {/* ADRESSE */}

              <div style={styles.inputGroup}>
                <label style={styles.label}>
                  Adresse
                </label>

                <input
                  type="text"
                  name="adresse"
                  value={formData.adresse}
                  onChange={handleInputChange}
                  required
                  style={styles.input}
                  placeholder="Adresse complète"
                />
              </div>

              {/* EMAIL */}

              <div style={styles.inputGroup}>
                <label style={styles.label}>
                  Adresse Email
                </label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  style={styles.input}
                  placeholder="exemple@email.com"
                />
              </div>

              {/* =================================================
                  RECONNAISSANCE FACIALE
              ================================================= */}

              <div style={styles.inputGroup}>

                <label style={styles.label}>
                  Reconnaissance faciale
                  <span style={styles.required}>
                    *
                  </span>
                </label>

                {!formData.faceDescriptor ? (

                  <button
                    type="button"
                    onClick={openCamera}
                    style={styles.cameraButton}
                  >

                    <span style={styles.cameraIcon}>
                      📷
                    </span>

                    <span>
                      {isScanning
                        ? "Chargement de la caméra..."
                        : "Scanner mon visage"}
                    </span>

                  </button>

                ) : (

                  <div style={styles.faceSuccessBadge}>

                    <span>
                      ✓ Visage enregistré
                    </span>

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

              {/* =================================================
                  MODAL CAMERA
              ================================================= */}

              {showCamera && (

                <div style={styles.cameraModal}>

                  <div style={styles.cameraHeader}>

                    <strong>
                      Reconnaissance faciale
                    </strong>

                    <span>
                      Positionnez votre visage au centre
                    </span>

                  </div>

                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    style={styles.videoPreview}
                  />

                  <div style={styles.cameraActions}>

                    <button
                      type="button"
                      onClick={captureFace}
                      disabled={isScanning}
                      style={styles.captureButton}
                    >
                      {isScanning
                        ? "Analyse..."
                        : "Capturer mon visage"}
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

              {/* =================================================
                  PASSWORD
              ================================================= */}

              <div style={styles.inputGroup}>

                <label style={styles.label}>
                  Mot de passe
                </label>

                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  maxLength={20}
                  required
                  style={styles.input}
                  placeholder="••••••••••"
                />

                {formData.password &&
                  !passwordRegex.test(
                    formData.password
                  ) && (
                    <span style={styles.fieldError}>
                      Au moins 10 caractères avec
                      lettres, chiffres et caractère
                      spécial.
                    </span>
                  )}

              </div>

              {/* CONFIRM PASSWORD */}

              <div style={styles.inputGroup}>

                <label style={styles.label}>
                  Confirmer le mot de passe
                </label>

                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) =>
                    setConfirmPassword(e.target.value)
                  }
                  maxLength={20}
                  required
                  style={styles.input}
                  placeholder="••••••••••"
                />

                {confirmPassword &&
                  formData.password !==
                    confirmPassword && (
                    <span style={styles.fieldError}>
                      Les mots de passe ne correspondent
                      pas.
                    </span>
                  )}

              </div>

              {/* =================================================
                  INFORMATIONS OPERATEUR
              ================================================= */}

              <div style={styles.sectionTitle}>
                Informations de l'opérateur
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>
                  Raison sociale
                </label>

                <input
                  type="text"
                  name="raisonSociale"
                  value={formData.raisonSociale}
                  onChange={handleInputChange}
                  required
                  style={styles.input}
                  placeholder="Raison sociale"
                />
              </div>

              <div style={styles.formGrid}>

                <div style={styles.inputGroup}>
                  <label style={styles.label}>
                    Centre RC
                  </label>

                  <input
                    type="text"
                    name="centreRC"
                    value={formData.centreRC}
                    onChange={handleInputChange}
                    required
                    style={styles.input}
                  />
                </div>

                <div style={styles.inputGroup}>
                  <label style={styles.label}>
                    IFU
                  </label>

                  <input
                    type="text"
                    name="ifu"
                    value={formData.ifu}
                    onChange={handleInputChange}
                    required
                    style={styles.input}
                  />
                </div>

              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>
                  N° d'Enregistrement
                </label>

                <input
                  type="text"
                  name="numeroEnregistrement"
                  value={formData.numeroEnregistrement}
                  onChange={handleInputChange}
                  required
                  style={styles.input}
                />
              </div>

              <div style={styles.formGrid}>

                <div style={styles.inputGroup}>
                  <label style={styles.label}>
                    N° RC
                  </label>

                  <input
                    type="text"
                    name="numeroRC"
                    value={formData.numeroRC}
                    onChange={handleInputChange}
                    required
                    style={styles.input}
                  />
                </div>

                <div style={styles.inputGroup}>
                  <label style={styles.label}>
                    Code PIN
                  </label>

                  <input
                    type="text"
                    name="codePIN"
                    value={formData.codePIN}
                    onChange={handleInputChange}
                    required
                    style={styles.input}
                  />
                </div>

              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>
                  Taxe Professionnelle
                </label>

                <input
                  type="text"
                  name="taxeProfessionnelle"
                  value={formData.taxeProfessionnelle}
                  onChange={handleInputChange}
                  required
                  style={styles.input}
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>
                  N° Fichier DCE
                </label>

                <input
                  type="text"
                  name="numeroFichierDCE"
                  value={formData.numeroFichierDCE}
                  onChange={handleInputChange}
                  required
                  style={styles.input}
                />
              </div>

              <div style={styles.formGrid}>

                <div style={styles.inputGroup}>
                  <label style={styles.label}>
                    N° Voie
                  </label>

                  <input
                    type="text"
                    name="numeroVoie"
                    value={formData.numeroVoie}
                    onChange={handleInputChange}
                    required
                    style={styles.input}
                  />
                </div>

                <div style={styles.inputGroup}>
                  <label style={styles.label}>
                    Code Postal
                  </label>

                  <input
                    type="text"
                    name="codePostal"
                    value={formData.codePostal}
                    onChange={handleInputChange}
                    required
                    style={styles.input}
                  />
                </div>

              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>
                  Libellé Voie
                </label>

                <input
                  type="text"
                  name="libelleVoie"
                  value={formData.libelleVoie}
                  onChange={handleInputChange}
                  required
                  style={styles.input}
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>
                  Localité
                </label>

                <input
                  type="text"
                  name="localite"
                  value={formData.localite}
                  onChange={handleInputChange}
                  required
                  style={styles.input}
                />
              </div>

              {/* =================================================
                  SUBMIT
              ================================================= */}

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
                    <span style={styles.spinner}></span>
                    Envoi en cours...
                  </>
                ) : (
                  "S'inscrire"
                )}

              </button>

              <div style={styles.loginPromptContainer}>

                <span style={styles.loginPromptText}>
                  Vous avez déjà un compte ?
                </span>

                <button
                  type="button"
                  onClick={() => navigate("/login")}
                  style={styles.loginLinkButton}
                >
                  Se connecter
                </button>

              </div>

            </form>

          ) : (

            /* =================================================
                ÉTAPE 2 OTP
            ================================================= */

            <div>

              {!isCompleted ? (

                <form onSubmit={handleConfirmRegister}>

                  <div style={styles.otpContainer}>

                    <div style={styles.otpIcon}>
                      ✉️
                    </div>

                    <h4 style={styles.otpTitle}>
                      Vérifiez votre adresse email
                    </h4>

                    <p style={styles.otpDescription}>
                      Un code de confirmation à 6 chiffres
                      a été envoyé à votre adresse email.
                    </p>

                  </div>

                  <div style={styles.inputGroup}>

                    <label style={styles.label}>
                      Code de confirmation
                    </label>

                    <input
                      type="text"
                      value={code}
                      onChange={(e) => {
                        const val = e.target.value
                          .replace(/\D/g, "")
                          .slice(0, 6);

                        setCode(val);
                      }}
                      maxLength={6}
                      required
                      style={styles.inputOtp}
                      placeholder="123456"
                    />

                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    style={{
                      ...styles.successButton,
                      opacity: isLoading ? 0.7 : 1,
                      cursor: isLoading
                        ? "not-allowed"
                        : "pointer",
                    }}
                  >

                    {isLoading ? (
                      <>
                        <span style={styles.spinner}></span>
                        Validation...
                      </>
                    ) : (
                      "Valider le code"
                    )}

                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      window.location.reload()
                    }
                    style={styles.retryButton}
                  >
                    ← Réessayer l'inscription
                  </button>

                </form>

              ) : (

                <div style={styles.completedContainer}>

                  <div style={styles.completedIcon}>
                    ✓
                  </div>

                  <h3 style={styles.completedTitle}>
                    Compte créé avec succès !
                  </h3>

                  <p style={styles.completedText}>
                    Votre compte opérateur a été créé.
                    Vous pouvez maintenant vous connecter.
                  </p>

                  <button
                    onClick={() => navigate("/login")}
                    style={styles.primaryButton}
                  >
                    Se connecter maintenant
                  </button>

                </div>

              )}

            </div>

          )}

        </div>

      </div>

      {/* =====================================================
          RESPONSIVE CSS
      ===================================================== */}

      <style>
        {`
          @media (max-width: 1100px) {
            .register-left {
              display: none !important;
            }

            .register-right {
              width: 100% !important;
              flex: 1 !important;
            }
          }

          @media (max-width: 600px) {
            .register-right {
              padding: 20px !important;
              align-items: flex-start !important;
            }

            .register-card {
              max-width: 100% !important;
              padding: 10px !important;
            }

            .register-grid {
              grid-template-columns: 1fr !important;
            }

            .register-title {
              font-size: 25px !important;
            }
          }
        `}
      </style>

    </div>
  );
}

// =========================================================
// STYLES
// =========================================================

const styles = {

  container: {
    display: "flex",
    width: "100%",
    minHeight: "100vh",
    backgroundColor: "#f5f7fa",
    fontFamily:
      '"Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    boxSizing: "border-box",
  },

  // =======================================================
  // LEFT
  // =======================================================

  leftSection: {
    flex: "0 0 48%",
    minHeight: "100vh",
    position: "relative",
    backgroundImage: `url(${MonImageFond})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  overlay: {
    position: "absolute",
    inset: 0,
    background:
      "linear-gradient(135deg, rgba(255,255,255,0.92), rgba(230,238,247,0.82))",
  },

  leftContent: {
    position: "relative",
    zIndex: 2,
    width: "80%",
    maxWidth: "620px",
    textAlign: "center",
  },

  logoContainer: {
    marginBottom: "50px",
  },

  logoText: {
    fontSize: "48px",
    fontWeight: "700",
    letterSpacing: "4px",
    color: "#00438b",
    margin: 0,
    textShadow:
      "2px 2px 5px rgba(0,0,0,0.15)",
  },

  logoSubtext: {
    fontSize: "10px",
    letterSpacing: "3px",
    color: "#e79b00",
    margin: "5px 0 0",
    fontWeight: "700",
  },

  badgeLine: {
    marginBottom: "15px",
  },

  badgeText: {
    fontSize: "30px",
    fontWeight: "300",
    color: "#00438b",
    letterSpacing: "1px",
  },

  mainTitle: {
    fontSize: "38px",
    color: "#101820",
    lineHeight: "1.2",
    fontWeight: "700",
    margin: "0 0 25px",
  },

  descriptionText: {
    fontSize: "15px",
    color: "#293241",
    lineHeight: "1.7",
    margin: "0 auto 35px",
    maxWidth: "560px",
  },

  featuresContainer: {
    display: "flex",
    justifyContent: "center",
    gap: "10px",
    flexWrap: "wrap",
  },

  featureBadge: {
    backgroundColor: "rgba(250,171,0,0.95)",
    padding: "9px 15px",
    borderRadius: "20px",
    fontSize: "12px",
    color: "#253047",
    border: "1px solid rgba(255,255,255,0.6)",
    boxShadow:
      "0 3px 10px rgba(0,0,0,0.08)",
    fontWeight: "600",
  },

  // =======================================================
  // RIGHT
  // =======================================================

  rightSection: {
    flex: 1,
    minWidth: 0,
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
    padding: "45px 35px",
    boxSizing: "border-box",
    overflowY: "auto",
    backgroundColor: "#ffffff",
  },

  formCard: {
    width: "100%",
    maxWidth: "600px",
    padding: "10px 5px 40px",
    boxSizing: "border-box",
  },

  formHeader: {
    marginBottom: "25px",
  },

  formTitle: {
    fontSize: "30px",
    color: "#162033",
    fontWeight: "700",
    margin: "0 0 8px",
  },

  formSubtitle: {
    fontSize: "14px",
    color: "#718096",
    lineHeight: "1.5",
    margin: 0,
  },

  // =======================================================
  // FORM
  // =======================================================

  formGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "16px",
  },

  inputGroup: {
    marginBottom: "17px",
    textAlign: "left",
  },

  label: {
    display: "block",
    fontSize: "13px",
    fontWeight: "600",
    color: "#27364b",
    marginBottom: "7px",
  },

  required: {
    color: "#e53e3e",
    marginLeft: "3px",
  },

  input: {
    width: "100%",
    height: "45px",
    padding: "0 14px",
    border: "1px solid #d4dce7",
    borderRadius: "8px",
    backgroundColor: "#f8fafc",
    fontSize: "14px",
    color: "#172033",
    boxSizing: "border-box",
    outline: "none",
    transition: "all 0.2s ease",
    fontWeight: "500",
  },

  inputOtp: {
    width: "100%",
    height: "58px",
    padding: "0 14px",
    border: "2px solid #d4dce7",
    borderRadius: "10px",
    backgroundColor: "#f8fafc",
    fontSize: "24px",
    textAlign: "center",
    color: "#00438b",
    letterSpacing: "8px",
    fontWeight: "700",
    boxSizing: "border-box",
    outline: "none",
  },

  fieldError: {
    color: "#e53e3e",
    fontSize: "11px",
    display: "block",
    marginTop: "6px",
    lineHeight: "1.4",
  },

  sectionTitle: {
    fontSize: "15px",
    fontWeight: "700",
    color: "#00438b",
    borderBottom: "1px solid #e2e8f0",
    paddingBottom: "9px",
    margin: "30px 0 20px",
  },

  // =======================================================
  // ALERTS
  // =======================================================

  successAlert: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
    backgroundColor: "#f0fff4",
    color: "#276749",
    padding: "12px 14px",
    borderRadius: "8px",
    fontSize: "13px",
    marginBottom: "20px",
    border: "1px solid #c6f6d5",
  },

  errorAlert: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
    backgroundColor: "#fff5f5",
    color: "#c53030",
    padding: "12px 14px",
    borderRadius: "8px",
    fontSize: "13px",
    marginBottom: "20px",
    border: "1px solid #fed7d7",
  },

  // =======================================================
  // CAMERA
  // =======================================================

  cameraButton: {
    width: "100%",
    minHeight: "52px",
    padding: "10px 15px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    backgroundColor: "#edf4fc",
    color: "#00438b",
    border: "1px dashed #4c8dcc",
    borderRadius: "9px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s ease",
  },

  cameraIcon: {
    fontSize: "20px",
  },

  faceSuccessBadge: {
    backgroundColor: "#f0fff4",
    color: "#276749",
    padding: "12px 14px",
    borderRadius: "9px",
    fontSize: "13px",
    fontWeight: "600",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    border: "1px solid #c6f6d5",
  },

  reScanLink: {
    background: "none",
    border: "none",
    color: "#2b6cb0",
    textDecoration: "underline",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "600",
  },

  cameraModal: {
    border: "1px solid #d4dce7",
    borderRadius: "12px",
    padding: "14px",
    backgroundColor: "#f8fafc",
    marginBottom: "20px",
    textAlign: "center",
    boxShadow:
      "0 8px 25px rgba(0,0,0,0.08)",
  },

  cameraHeader: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    marginBottom: "12px",
    color: "#27364b",
    fontSize: "14px",
  },

  videoPreview: {
    width: "100%",
    maxHeight: "300px",
    borderRadius: "9px",
    backgroundColor: "#000",
    objectFit: "cover",
    display: "block",
  },

  cameraActions: {
    display: "flex",
    gap: "10px",
    marginTop: "12px",
  },

  captureButton: {
    flex: 1,
    minHeight: "42px",
    padding: "8px 12px",
    backgroundColor: "#00438b",
    color: "#fff",
    border: "none",
    borderRadius: "7px",
    fontWeight: "600",
    cursor: "pointer",
  },

  cancelCameraButton: {
    minHeight: "42px",
    padding: "8px 16px",
    backgroundColor: "#e2e8f0",
    color: "#4a5568",
    border: "none",
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "600",
  },

  // =======================================================
  // BUTTONS
  // =======================================================

  primaryButton: {
    width: "100%",
    minHeight: "47px",
    padding: "12px 15px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "9px",
    backgroundColor: "#00438b",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
    marginTop: "10px",
    boxShadow:
      "0 4px 12px rgba(0,67,139,0.2)",
    transition: "all 0.2s ease",
  },

  successButton: {
    width: "100%",
    minHeight: "47px",
    padding: "12px 15px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "9px",
    backgroundColor: "#2f855a",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
    marginTop: "10px",
  },

  retryButton: {
    width: "100%",
    background: "none",
    border: "none",
    color: "#00438b",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "pointer",
    padding: "14px",
    marginTop: "8px",
  },

  spinner: {
    width: "16px",
    height: "16px",
    border: "2px solid rgba(255,255,255,0.4)",
    borderTop: "2px solid white",
    borderRadius: "50%",
    display: "inline-block",
    animation: "spin 0.8s linear infinite",
  },

  // =======================================================
  // LOGIN
  // =======================================================

  loginPromptContainer: {
    textAlign: "center",
    marginTop: "20px",
    paddingTop: "18px",
    borderTop: "1px solid #edf2f7",
  },

  loginPromptText: {
    fontSize: "13px",
    color: "#718096",
  },

  loginLinkButton: {
    background: "none",
    border: "none",
    color: "#00438b",
    fontSize: "13px",
    fontWeight: "700",
    cursor: "pointer",
    padding: "0 0 0 5px",
    textDecoration: "underline",
  },

  // =======================================================
  // OTP
  // =======================================================

  otpContainer: {
    textAlign: "center",
    padding: "15px 10px 25px",
  },

  otpIcon: {
    fontSize: "45px",
    marginBottom: "10px",
  },

  otpTitle: {
    fontSize: "20px",
    color: "#162033",
    margin: "0 0 8px",
  },

  otpDescription: {
    fontSize: "13px",
    color: "#718096",
    lineHeight: "1.5",
    margin: 0,
  },

  // =======================================================
  // COMPLETED
  // =======================================================

  completedContainer: {
    textAlign: "center",
    padding: "35px 15px",
  },

  completedIcon: {
    width: "70px",
    height: "70px",
    borderRadius: "50%",
    backgroundColor: "#c6f6d5",
    color: "#276749",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "35px",
    fontWeight: "700",
    margin: "0 auto 20px",
  },

  completedTitle: {
    fontSize: "24px",
    color: "#162033",
    margin: "0 0 10px",
  },

  completedText: {
    fontSize: "14px",
    color: "#718096",
    lineHeight: "1.6",
    marginBottom: "25px",
  },
};

export default Register;