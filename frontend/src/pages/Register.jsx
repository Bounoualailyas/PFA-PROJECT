{
  /*cette page est pour l'inscription, et se fait via deux etape : 
  1.le remplissage des info indiqué dans le formulaire et bien apres que le client va appyer sur le button s'inscrire un code de verification envoyé vers l'email du client 
  2. le client doit saisir le code qu'il a reçus pour avoir un compte sinon le compte ne va pas être crée */
}
import React, { useState, useEffect, useRef } from "react";
import { authService } from "../services/authService";
import MonImageFond from "../assets/bg-auth.jpg";
import { useNavigate } from "react-router-dom";
import { PAYS_LIST } from "../data/countries";
import * as faceapi from "@vladmandic/face-api";

function Register() {
  useEffect(() => {
    document.body.style.margin = "0";
    document.body.style.padding = "0";
    document.body.style.overflowX = "hidden";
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
    // Infos Opérateur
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
  const [formStep, setFormStep] = useState(1);
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const [isCompleted, setIsCompleted] = useState(false);
  const passwordRegex =
    /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&.#_-])[A-Za-z\d@$!%*?&.#_-]{10,20}$/;
  const [showCamera, setShowCamera] = useState(false);
  const [isModelsLoaded, setIsModelsLoaded] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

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
      const res = await authService.startRegister({ email: formData.email });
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

  const closeCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setShowCamera(false);
  };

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
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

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
        setError("Visage non détecté. Assurez-vous d'être bien de face.");
      }
    } catch (err) {
      console.error("Erreur capture :", err);
      setError("Erreur technique lors du calcul du visage.");
    } finally {
      setIsScanning(false);
    }
  };

  const handleNextStep = () => {
    setError("");
    if (
      !formData.nom ||
      !formData.prenom ||
      !formData.email ||
      !formData.password ||
      !formData.telephoneMobile
    ) {
      setError("Veuillez remplir tous les champs personnels obligatoires.");
      return;
    }
    if (!formData.faceDescriptor) {
      setError("Veuillez scanner votre visage avant de continuer.");
      return;
    }
    if (
      !passwordRegex.test(formData.password) ||
      formData.password !== confirmPassword
    ) {
      setError("Veuillez corriger votre mot de passe.");
      return;
    }
    setFormStep(2);
  };

  const handleConfirmRegister = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setIsLoading(true);
    try {
      const res = await authService.confirmRegister(code, formData);
      setMessage(
        res.message || "Compte activé avec succès ! Tu peux te connecter."
      );
      setIsCompleted(true);
    } catch (err) {
      if (err.response?.status === 500) {
        setError(
          "Une erreur serveur est survenue lors de la création de votre compte. Veuillez réessayer plus tard."
        );
      } else {
        setError(err.response?.data?.message || "Code invalide ou expiré.");
      }
    } finally {
      setIsLoading(false);
    }
  };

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
          <h3 style={styles.formTitle}>Créer mon espace</h3>
          <p style={styles.formSubtitle}>
            Renseignez vos informations pour créer votre compte opérateur.
          </p>

          {message && <p style={styles.successAlert}>{message}</p>}
          {error && <p style={styles.errorAlert}>{error}</p>}

          {step === 1 ? (
            <form onSubmit={handleStartRegister}>
              <div
                style={{
                  marginBottom: "15px",
                  fontWeight: "bold",
                  textAlign: "center",
                }}
              >
                Étape {formStep} sur 2 :{" "}
                {formStep === 1
                  ? "Informations Personnelles"
                  : "Informations Entreprise"}
              </div>

              {/* 🟢 SOUS-ÉTAPE 1 : INFORMATIONS PERSONNELLES */}
              {formStep === 1 && (
                <>
                  <div style={styles.inputGroup}>
                    <label style={styles.label}>Nom</label>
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
                    <label style={styles.label}>Prénom</label>
                    <input
                      type="text"
                      name="prenom"
                      value={formData.prenom}
                      onChange={handleInputChange}
                      required
                      style={{ ...styles.input }}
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
                    <label style={styles.label}>Téléphone Mobile</label>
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
                    <label style={styles.label}>Adresse</label>
                    <input
                      type="text"
                      name="adresse"
                      value={formData.adresse}
                      onChange={handleInputChange}
                      required
                      style={styles.input}
                    />
                  </div>

                  <div style={styles.inputGroup}>
                    <label style={styles.label}>Adresse Email</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      style={styles.input}
                    />
                  </div>

                  {/* SCAN FACIAL */}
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
                        {isScanning
                          ? "Chargement de la caméra..."
                          : "📷 Scanner mon visage"}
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

                  {/* WEBCAM MODAL */}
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
                        style={{
                          display: "flex",
                          gap: "10px",
                          marginTop: "10px",
                        }}
                      >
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

                  <div style={styles.inputGroup}>
                    <label style={styles.label}>Mot de passe</label>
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
                    {formData.password &&
                      !passwordRegex.test(formData.password) && (
                        <span style={styles.fieldError}>
                          Au moins 10 caractères, incluant lettres, chiffres et un
                          caractère spécial (@$!%*?&.#_-).
                        </span>
                      )}
                  </div>

                  <div style={styles.inputGroup}>
                    <label style={styles.label}>
                      Confirmer le mot de passe
                    </label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      maxLength={20}
                      required
                      style={styles.input}
                    />
                    {confirmPassword &&
                      formData.password !== confirmPassword && (
                        <span style={styles.fieldError}>
                          Les mots de passe ne correspondent pas.
                        </span>
                      )}
                  </div>

                  <button
                    type="button"
                    onClick={handleNextStep}
                    style={styles.primaryButton}
                  >
                    Suivant ➔
                  </button>
                </>
              )}

              {/* 🟢 SOUS-ÉTAPE 2 : INFORMATIONS ENTREPRISE */}
              {formStep === 2 && (
                <>
                  <div style={styles.inputGroup}>
                    <label style={styles.label}>Raison sociale</label>
                    <input
                      type="text"
                      name="raisonSociale"
                      value={formData.raisonSociale}
                      onChange={handleInputChange}
                      required
                      style={styles.input}
                    />
                  </div>

                  <div style={styles.inputGroup}>
                    <label style={styles.label}>Centre RC</label>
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
                    <label style={styles.label}>IFU</label>
                    <input
                      type="text"
                      name="ifu"
                      value={formData.ifu}
                      onChange={handleInputChange}
                      required
                      style={styles.input}
                    />
                  </div>

                  <div style={styles.inputGroup}>
                    <label style={styles.label}>N° d'Enregistrement</label>
                    <input
                      type="text"
                      name="numeroEnregistrement"
                      value={formData.numeroEnregistrement}
                      onChange={handleInputChange}
                      required
                      style={styles.input}
                    />
                  </div>

                  <div style={styles.inputGroup}>
                    <label style={styles.label}>N° RC</label>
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
                    <label style={styles.label}>Code PIN</label>
                    <input
                      type="text"
                      name="codePIN"
                      value={formData.codePIN}
                      onChange={handleInputChange}
                      required
                      style={styles.input}
                    />
                  </div>

                  <div style={styles.inputGroup}>
                    <label style={styles.label}>Taxe Professionnelle</label>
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
                    <label style={styles.label}>N° Fichier DCE</label>
                    <input
                      type="text"
                      name="numeroFichierDCE"
                      value={formData.numeroFichierDCE}
                      onChange={handleInputChange}
                      required
                      style={styles.input}
                    />
                  </div>

                  <div style={styles.inputGroup}>
                    <label style={styles.label}>N° Voie</label>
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
                    <label style={styles.label}>Libellé Voie</label>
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
                    <label style={styles.label}>Code Postal</label>
                    <input
                      type="text"
                      name="codePostal"
                      value={formData.codePostal}
                      onChange={handleInputChange}
                      required
                      style={styles.input}
                    />
                  </div>

                  <div style={styles.inputGroup}>
                    <label style={styles.label}>Localité</label>
                    <input
                      type="text"
                      name="localite"
                      value={formData.localite}
                      onChange={handleInputChange}
                      required
                      style={styles.input}
                    />
                  </div>

                  <div
                    style={{
                      display: "flex",
                      gap: "10px",
                      marginTop: "15px",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setFormStep(1)}
                      style={styles.cancelCameraButton}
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
                            style={{
                              animation: "spin 1s linear infinite",
                            }}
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
                          Envoi en cours...
                        </>
                      ) : (
                        "S'inscrire"
                      )}
                    </button>
                  </div>
                </>
              )}

              <div style={styles.loginPromptContainer}>
                <span style={styles.loginPromptText}>
                  Vous avez déjà un compte ?{" "}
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
            <div>
              {!isCompleted ? (
                <form onSubmit={handleConfirmRegister}>
                  <div style={styles.inputGroup}>
                    <label style={styles.label}>Code de confirmation</label>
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
                    style={styles.loginLinkButton}
                  >
                    Réessayer l'inscription
                  </button>
                </form>
              ) : (
                <button
                  onClick={() => navigate("/login")}
                  style={styles.primaryButton}
                >
                  Se connecter maintenant
                </button>
              )}
            </div>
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
  /*mainTitleAccent: {
    color: '#00438b',
    borderBottom: '3px solid #2f855a',
    display: 'inline-block',
    paddingBottom: '2px',
  },*/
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
    margin: "0 0 10px 0",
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
  selectInput: {
    width: "100%",
    padding: "11px 14px",
    border: "1px solid #cbd5e0",
    borderRadius: "10px",
    backgroundColor: "#d3e1f0",
    fontSize: "15px",
    color: "#020202",
    boxSizing: "border-box",
    outline: "none",
    fontWeight: "bold",
    cursor: "pointer",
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
  fieldError: {
    color: "#e53e3e",
    fontSize: "12px",
    display: "block",
    marginTop: "5px",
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

  loginPromptContainer: {
    textAlign: "center",
    marginTop: "20px",
  },
  loginPromptText: {
    fontSize: "14px",
    color: "#718096",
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

export default Register;
