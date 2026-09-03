
import React, { useState, useEffect, useRef } from "react";
import { authService } from "../services/authService";
import { useNavigate } from "react-router-dom";

import BackgroundVideo from "../assets/abdo.mp4";
import * as faceapi from "@vladmandic/face-api";

function Register() {
  const navigate = useNavigate();

  /* ============================================================
     BODY
  ============================================================ */

  useEffect(() => {
    document.body.style.margin = "0";
    document.body.style.padding = "0";
    document.body.style.overflowX = "hidden";
    document.body.style.overflowY = "auto";

    return () => {
      document.body.style.margin = "";
      document.body.style.padding = "";
      document.body.style.overflowX = "";
      document.body.style.overflowY = "";
    };
  }, []);

  /* ============================================================
     FORM DATA
  ============================================================ */

  const [formData, setFormData] = useState({
    /* Informations personnelles */
    nom: "",
    prenom: "",
    email: "",
    telephoneFixe: "",
    telephoneMobile: "",
    adresse: "",

    /* Sécurité */
    password: "",
    role: "OPERATEUR",
    faceDescriptor: null,

    /* Informations entreprise */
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

  /*
    currentStep :
    1 = Informations personnelles
    2 = Informations entreprise
    3 = Sécurité
  */
  const [currentStep, setCurrentStep] = useState(1);

  /*
    step :
    1 = formulaire
    2 = OTP
  */
  const [step, setStep] = useState(1);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [isCompleted, setIsCompleted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  /* ============================================================
     PASSWORD
  ============================================================ */

  const passwordRegex =
    /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&.#_-])[A-Za-z\d@$!%*?&.#_-]{10,20}$/;

  /* ============================================================
     FACE API
  ============================================================ */

  const [showCamera, setShowCamera] = useState(false);
  const [isModelsLoaded, setIsModelsLoaded] = useState(false);
  const [isScanning, setIsScanning] = useState(false);

  const videoRef = useRef(null);
  const streamRef = useRef(null);

  /* ============================================================
     CHANGEMENT INPUT
  ============================================================ */

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setMessage("");
  };

  /* ============================================================
     VALIDATION ÉTAPE 1
  ============================================================ */

  const validateStep1 = () => {
    setError("");
    setMessage("");

    if (!formData.nom.trim()) {
      setError("Veuillez saisir votre nom.");
      return false;
    }

    if (!formData.prenom.trim()) {
      setError("Veuillez saisir votre prénom.");
      return false;
    }

    if (!formData.email.trim()) {
      setError("Veuillez saisir votre adresse email.");
      return false;
    }

    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(formData.email)) {
      setError("Veuillez saisir une adresse email valide.");
      return false;
    }

    if (!formData.telephoneMobile.trim()) {
      setError("Veuillez saisir votre numéro de téléphone mobile.");
      return false;
    }

    if (!formData.adresse.trim()) {
      setError("Veuillez saisir votre adresse.");
      return false;
    }

    return true;
  };

  /* ============================================================
     VALIDATION ÉTAPE 2
  ============================================================ */

  const validateStep2 = () => {
    setError("");
    setMessage("");

    const fields = [
      {
        value: formData.raisonSociale,
        label: "la raison sociale",
      },
      {
        value: formData.centreRC,
        label: "le centre RC",
      },
      {
        value: formData.ifu,
        label: "l'IFU",
      },
      {
        value: formData.numeroEnregistrement,
        label: "le numéro d'enregistrement",
      },
      {
        value: formData.numeroRC,
        label: "le numéro RC",
      },
      {
        value: formData.codePIN,
        label: "le code PIN",
      },
      {
        value: formData.taxeProfessionnelle,
        label: "la taxe professionnelle",
      },
      {
        value: formData.numeroFichierDCE,
        label: "le numéro fichier DCE",
      },
      {
        value: formData.numeroVoie,
        label: "le numéro de voie",
      },
      {
        value: formData.libelleVoie,
        label: "le libellé de la voie",
      },
      {
        value: formData.codePostal,
        label: "le code postal",
      },
      {
        value: formData.localite,
        label: "la localité",
      },
    ];

    for (const field of fields) {
      if (!String(field.value || "").trim()) {
        setError(`Veuillez renseigner ${field.label}.`);
        return false;
      }
    }

    return true;
  };

  /* ============================================================
     VALIDATION ÉTAPE 3
  ============================================================ */

  const validateStep3 = () => {
    setError("");
    setMessage("");

    if (!formData.password) {
      setError("Veuillez saisir un mot de passe.");
      return false;
    }

    if (!passwordRegex.test(formData.password)) {
      setError(
        "Le mot de passe doit contenir entre 10 et 20 caractères, avec des lettres, des chiffres et un caractère spécial."
      );
      return false;
    }

    if (!confirmPassword) {
      setError("Veuillez confirmer votre mot de passe.");
      return false;
    }

    if (formData.password !== confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return false;
    }

    if (!formData.faceDescriptor) {
      setError(
        "Veuillez scanner votre visage avant de continuer."
      );
      return false;
    }

    return true;
  };

  /* ============================================================
     ÉTAPE 1 → ÉTAPE 2
  ============================================================ */

  const handleNextStep1 = () => {
    if (!validateStep1()) {
      return;
    }

    setCurrentStep(2);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  /* ============================================================
     ÉTAPE 2 → ÉTAPE 3
  ============================================================ */

  const handleNextStep2 = () => {
    if (!validateStep2()) {
      return;
    }

    setCurrentStep(3);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  /* ============================================================
     RETOUR
  ============================================================ */

  const handlePreviousStep = () => {
    setError("");
    setMessage("");

    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  /* ============================================================
     ALLER DIRECTEMENT À UNE ÉTAPE DÉJÀ VALIDÉE
  ============================================================ */

  const handleStepClick = (targetStep) => {
    setError("");
    setMessage("");

    if (targetStep < currentStep) {
      setCurrentStep(targetStep);
    }
  };

  /* ============================================================
     DÉMARRER INSCRIPTION
  ============================================================ */

  const handleStartRegister = async (e) => {
    e.preventDefault();

    if (!validateStep3()) {
      return;
    }

    setIsLoading(true);
    setError("");
    setMessage("");

    try {
      const res = await authService.startRegister({
        email: formData.email,
      });

      setMessage(
        res.message ||
          "Un code de vérification a été envoyé à votre adresse email."
      );

      setStep(2);
    } catch (err) {
      console.error(
        "Erreur startRegister :",
        err.response?.data
      );

      if (err.response?.status === 500) {
        setError(
          "Une erreur technique est survenue. Veuillez contacter l'administrateur."
        );
      } else {
        const backendMessage =
          err.response?.data?.message ||
          err.response?.data;

        setError(
          typeof backendMessage === "string"
            ? backendMessage
            : "Une erreur est survenue lors de l'envoi du code."
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  /* ============================================================
     CONFIRMATION OTP
  ============================================================ */

  const handleConfirmRegister = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!code || code.length !== 6) {
      setError(
        "Veuillez saisir le code de vérification à 6 chiffres."
      );
      return;
    }

    setIsLoading(true);

    try {
      const res = await authService.confirmRegister(
        code,
        formData
      );

      setMessage(
        res.message ||
          "Compte activé avec succès ! Vous pouvez maintenant vous connecter."
      );

      setIsCompleted(true);
    } catch (err) {
      console.error(
        "Erreur confirmRegister :",
        err.response?.data
      );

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

  /* ============================================================
     OUVRIR CAMÉRA
  ============================================================ */

  const openCamera = async () => {
    setError("");
    setMessage("");

    setShowCamera(true);
    setIsScanning(true);

    try {
      /*
        Backend TensorFlow CPU
      */
      if (faceapi.tf && faceapi.tf.setBackend) {
        await faceapi.tf.setBackend("cpu");
        await faceapi.tf.ready();
      }

      /*
        Chargement modèles
      */
      if (!isModelsLoaded) {
        await faceapi.nets.tinyFaceDetector.loadFromUri(
          "/models"
        );

        await faceapi.nets.faceLandmark68Net.loadFromUri(
          "/models"
        );

        await faceapi.nets.faceRecognitionNet.loadFromUri(
          "/models"
        );

        setIsModelsLoaded(true);
      }

      /*
        Accès caméra
      */
      const stream =
        await navigator.mediaDevices.getUserMedia({
          video: {
            width: {
              ideal: 640,
            },
            height: {
              ideal: 480,
            },
            facingMode: "user",
          },
          audio: false,
        });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error(
        "Erreur openCamera :",
        err
      );

      setError(
        "Impossible d'accéder à la caméra ou de charger le système de reconnaissance faciale."
      );

      closeCamera();
    } finally {
      setIsScanning(false);
    }
  };

  /* ============================================================
     FERMER CAMÉRA
  ============================================================ */

  const closeCamera = () => {
    if (streamRef.current) {
      streamRef.current
        .getTracks()
        .forEach((track) => track.stop());

      streamRef.current = null;
    }

    setShowCamera(false);
  };

  /* ============================================================
     CAPTURE VISAGE
  ============================================================ */

  const captureFace = async () => {
    if (!videoRef.current) {
      return;
    }

    setIsScanning(true);
    setError("");
    setMessage("");

    try {
      if (faceapi.tf && faceapi.tf.setBackend) {
        await faceapi.tf.setBackend("cpu");
        await faceapi.tf.ready();
      }

      const video = videoRef.current;

      /*
        Canvas temporaire
      */
      const canvas =
        document.createElement("canvas");

      canvas.width =
        video.videoWidth || 640;

      canvas.height =
        video.videoHeight || 480;

      const ctx =
        canvas.getContext("2d");

      ctx.drawImage(
        video,
        0,
        0,
        canvas.width,
        canvas.height
      );

      /*
        Détection visage
      */
      const detection =
        await faceapi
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
        const descriptorArray =
          Array.from(
            detection.descriptor
          );

        setFormData((prev) => ({
          ...prev,

          faceDescriptor:
            JSON.stringify(
              descriptorArray
            ),
        }));

        setMessage(
          "Visage scanné avec succès !"
        );

        closeCamera();
      } else {
        setError(
          "Visage non détecté. Assurez-vous d'être bien de face, dans un endroit suffisamment éclairé."
        );
      }
    } catch (err) {
      console.error(
        "Erreur capture :",
        err
      );

      setError(
        "Une erreur technique est survenue lors de l'analyse du visage."
      );
    } finally {
      setIsScanning(false);
    }
  };

  /* ============================================================
     NETTOYAGE CAMÉRA
  ============================================================ */

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current
          .getTracks()
          .forEach((track) =>
            track.stop()
          );
      }
    };
  }, []);

  /* ============================================================
     INFORMATIONS ÉTAPES
  ============================================================ */

  const steps = [
    {
      number: 1,
      title: "Informations",
      shortTitle: "Personnel",
    },
    {
      number: 2,
      title: "Entreprise",
      shortTitle: "Entreprise",
    },
    {
      number: 3,
      title: "Sécurité",
      shortTitle: "Sécurité",
    },
  ];

  /* ============================================================
     RENDER
  ============================================================ */

  return (
    <div style={styles.container}>

      {/* ========================================================
          PARTIE GAUCHE
          VIDÉO
      ======================================================== */}

      <div style={styles.leftSection}>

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

        <div style={styles.videoOverlay} />

        <div style={styles.videoGradient} />

        <div style={styles.leftContent}>

          {/* LOGO */}

          <div style={styles.logoContainer}>

            <h1 style={styles.logoText}>
              PORTNET
            </h1>

            <p style={styles.logoSubtext}>
              — COMMERCE EXTÉRIEUR —
            </p>

          </div>

          {/* BADGE */}

          <div style={styles.badgeLine}>

            <span style={styles.badgeText}>
              Votre Espace
            </span>

          </div>

          {/* TITRE */}

          <h2 style={styles.mainTitle}>

            Franchise
            <br />

            <span style={styles.titleAccent}>
              Douanière
            </span>

          </h2>

          {/* DESCRIPTION */}

          <p style={styles.descriptionText}>
            Le Portail Marocain des Procédures du
            Commerce Extérieur met à votre disposition
            un espace sécurisé pour gérer vos demandes
            de franchise douanière.
          </p>

          {/* FEATURES */}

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
      ======================================================== */}

      <div style={styles.rightSection}>

        <div style={styles.formCard}>

          {/* ====================================================
              HEADER
          ==================================================== */}

          <div style={styles.formHeader}>

            <div>

              <h3 style={styles.formTitle}>
                Créer mon espace
              </h3>

              <p style={styles.formSubtitle}>
                Créez votre espace opérateur sécurisé
              </p>

            </div>

          </div>

          {/* ====================================================
              BARRE DE PROGRESSION 1 → 2 → 3
          ==================================================== */}

          {step === 1 && (

            <div style={styles.progressContainer}>

              <div style={styles.progressTop}>

                <span style={styles.progressLabel}>
                  Étape {currentStep} sur 3
                </span>

                <span style={styles.progressPercentage}>
                  {Math.round(
                    (currentStep / 3) * 100
                  )}
                  %
                </span>

              </div>

              <div style={styles.progressTrack}>

                <div
                  style={{
                    ...styles.progressFill,
                    width:
                      `${((currentStep - 1) / 2) * 100}%`,
                  }}
                />

              </div>

              <div style={styles.stepsContainer}>

                {steps.map((item, index) => {

                  const isActive =
                    currentStep === item.number;

                  const isCompleted =
                    currentStep > item.number;

                  const isLast =
                    index === steps.length - 1;

                  return (
                    <React.Fragment
                      key={item.number}
                    >

                      <button
                        type="button"
                        onClick={() =>
                          handleStepClick(
                            item.number
                          )
                        }
                        disabled={
                          item.number > currentStep
                        }
                        style={{
                          ...styles.stepItem,
                          cursor:
                            item.number <
                            currentStep
                              ? "pointer"
                              : "default",
                        }}
                      >

                        <div
                          style={{
                            ...styles.stepCircle,

                            ...(isActive
                              ? styles.stepActive
                              : {}),

                            ...(isCompleted
                              ? styles.stepCompleted
                              : {}),
                          }}
                        >

                          {isCompleted
                            ? "✓"
                            : item.number}

                        </div>

                        <div
                          style={{
                            ...styles.stepText,

                            ...(isActive
                              ? styles.stepTextActive
                              : {}),

                            ...(isCompleted
                              ? styles.stepTextCompleted
                              : {}),
                          }}
                        >

                          <strong>
                            {item.shortTitle}
                          </strong>

                          <span>
                            {item.title}
                          </span>

                        </div>

                      </button>

                      {!isLast && (

                        <div
                          style={{
                            ...styles.stepLine,

                            ...(currentStep >
                            item.number
                              ? styles.stepLineActive
                              : {}),
                          }}
                        />

                      )}

                    </React.Fragment>
                  );
                })}

              </div>

            </div>
          )}

          {/* ====================================================
              OTP
          ==================================================== */}

          {step === 2 && (

            <div style={styles.otpStepIndicator}>

              <div style={styles.otpStepCircle}>
                ✓
              </div>

              <div>

                <strong>
                  Vérification finale
                </strong>

                <span>
                  Code envoyé par email
                </span>

              </div>

            </div>
          )}

          {/* ====================================================
              ALERT SUCCESS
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
              ALERT ERROR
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
              FORMULAIRE
          ==================================================== */}

          {step === 1 ? (

            <form onSubmit={handleStartRegister}>

              {/* =================================================
                  ÉTAPE 1 — INFORMATIONS PERSONNELLES
              ================================================= */}

              {currentStep === 1 && (

                <>

                  <div style={styles.stepHeader}>

                    <span style={styles.stepKicker}>
                      ÉTAPE 1
                    </span>

                    <h4 style={styles.stepTitle}>
                      Informations personnelles
                    </h4>

                    <p style={styles.stepDescription}>
                      Renseignez vos informations personnelles
                      et vos coordonnées.
                    </p>

                  </div>

                  {/* NOM */}

                  <div style={styles.inputGroup}>

                    <label style={styles.label}>
                      Nom
                    </label>

                    <input
                      type="text"
                      name="nom"
                      value={formData.nom}
                      onChange={
                        handleInputChange
                      }
                      required
                      autoComplete="family-name"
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
                      value={
                        formData.prenom
                      }
                      onChange={
                        handleInputChange
                      }
                      required
                      autoComplete="given-name"
                      style={styles.input}
                      placeholder="Votre prénom"
                    />

                  </div>

                  {/* TÉLÉPHONE FIXE */}

                  <div style={styles.inputGroup}>

                    <label style={styles.label}>
                      Téléphone fixe
                    </label>

                    <input
                      type="text"
                      name="telephoneFixe"
                      value={
                        formData.telephoneFixe
                      }
                      onChange={
                        handleInputChange
                      }
                      style={styles.input}
                      placeholder="05XXXXXXXX"
                    />

                  </div>

                  {/* MOBILE */}

                  <div style={styles.inputGroup}>

                    <label style={styles.label}>
                      Téléphone mobile
                    </label>

                    <input
                      type="text"
                      name="telephoneMobile"
                      value={
                        formData.telephoneMobile
                      }
                      onChange={
                        handleInputChange
                      }
                      required
                      style={styles.input}
                      placeholder="06XXXXXXXX"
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
                      value={
                        formData.adresse
                      }
                      onChange={
                        handleInputChange
                      }
                      required
                      style={styles.input}
                      placeholder="Votre adresse"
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
                      value={
                        formData.email
                      }
                      onChange={
                        handleInputChange
                      }
                      required
                      autoComplete="email"
                      style={styles.input}
                      placeholder="exemple@email.com"
                    />

                  </div>

                  {/* ACTION */}

                  <button
                    type="button"
                    onClick={
                      handleNextStep1
                    }
                    style={styles.primaryButton}
                  >
                    Continuer
                    <span style={styles.buttonArrow}>
                      →
                    </span>
                  </button>

                </>
              )}

              {/* =================================================
                  ÉTAPE 2 — ENTREPRISE
              ================================================= */}

              {currentStep === 2 && (

                <>

                  <div style={styles.stepHeader}>

                    <span style={styles.stepKicker}>
                      ÉTAPE 2
                    </span>

                    <h4 style={styles.stepTitle}>
                      Informations entreprise
                    </h4>

                    <p style={styles.stepDescription}>
                      Renseignez les informations administratives
                      de votre entreprise.
                    </p>

                  </div>

                  {/* RAISON SOCIALE */}

                  <div style={styles.inputGroup}>

                    <label style={styles.label}>
                      Raison sociale
                    </label>

                    <input
                      type="text"
                      name="raisonSociale"
                      value={
                        formData.raisonSociale
                      }
                      onChange={
                        handleInputChange
                      }
                      required
                      style={styles.input}
                      placeholder="Nom officiel de l'entreprise"
                    />

                  </div>

                  {/* CENTRE RC */}

                  <div style={styles.inputGroup}>

                    <label style={styles.label}>
                      Centre RC
                    </label>

                    <input
                      type="text"
                      name="centreRC"
                      value={
                        formData.centreRC
                      }
                      onChange={
                        handleInputChange
                      }
                      required
                      style={styles.input}
                      placeholder="Centre RC"
                    />

                  </div>

                  {/* IFU */}

                  <div style={styles.inputGroup}>

                    <label style={styles.label}>
                      IFU
                    </label>

                    <input
                      type="text"
                      name="ifu"
                      value={
                        formData.ifu
                      }
                      onChange={
                        handleInputChange
                      }
                      required
                      style={styles.input}
                      placeholder="Identifiant fiscal"
                    />

                  </div>

                  {/* ENREGISTREMENT */}

                  <div style={styles.inputGroup}>

                    <label style={styles.label}>
                      N° d'enregistrement
                    </label>

                    <input
                      type="text"
                      name="numeroEnregistrement"
                      value={
                        formData.numeroEnregistrement
                      }
                      onChange={
                        handleInputChange
                      }
                      required
                      style={styles.input}
                      placeholder="Numéro d'enregistrement"
                    />

                  </div>

                  {/* RC */}

                  <div style={styles.inputGroup}>

                    <label style={styles.label}>
                      N° RC
                    </label>

                    <input
                      type="text"
                      name="numeroRC"
                      value={
                        formData.numeroRC
                      }
                      onChange={
                        handleInputChange
                      }
                      required
                      style={styles.input}
                      placeholder="Numéro RC"
                    />

                  </div>

                  {/* CODE PIN */}

                  <div style={styles.inputGroup}>

                    <label style={styles.label}>
                      Code PIN
                    </label>

                    <input
                      type="text"
                      name="codePIN"
                      value={
                        formData.codePIN
                      }
                      onChange={
                        handleInputChange
                      }
                      required
                      style={styles.input}
                      placeholder="Code PIN"
                    />

                  </div>

                  {/* TAXE */}

                  <div style={styles.inputGroup}>

                    <label style={styles.label}>
                      Taxe professionnelle
                    </label>

                    <input
                      type="text"
                      name="taxeProfessionnelle"
                      value={
                        formData.taxeProfessionnelle
                      }
                      onChange={
                        handleInputChange
                      }
                      required
                      style={styles.input}
                      placeholder="Taxe professionnelle"
                    />

                  </div>

                  {/* DCE */}

                  <div style={styles.inputGroup}>

                    <label style={styles.label}>
                      N° fichier DCE
                    </label>

                    <input
                      type="text"
                      name="numeroFichierDCE"
                      value={
                        formData.numeroFichierDCE
                      }
                      onChange={
                        handleInputChange
                      }
                      required
                      style={styles.input}
                      placeholder="Numéro fichier DCE"
                    />

                  </div>

                  {/* NUMERO VOIE */}

                  <div style={styles.inputGroup}>

                    <label style={styles.label}>
                      N° voie
                    </label>

                    <input
                      type="text"
                      name="numeroVoie"
                      value={
                        formData.numeroVoie
                      }
                      onChange={
                        handleInputChange
                      }
                      required
                      style={styles.input}
                      placeholder="Numéro de voie"
                    />

                  </div>

                  {/* LIBELLE VOIE */}

                  <div style={styles.inputGroup}>

                    <label style={styles.label}>
                      Libellé voie
                    </label>

                    <input
                      type="text"
                      name="libelleVoie"
                      value={
                        formData.libelleVoie
                      }
                      onChange={
                        handleInputChange
                      }
                      required
                      style={styles.input}
                      placeholder="Rue, avenue..."
                    />

                  </div>

                  {/* CODE POSTAL */}

                  <div style={styles.inputGroup}>

                    <label style={styles.label}>
                      Code postal
                    </label>

                    <input
                      type="text"
                      name="codePostal"
                      value={
                        formData.codePostal
                      }
                      onChange={
                        handleInputChange
                      }
                      required
                      style={styles.input}
                      placeholder="Code postal"
                    />

                  </div>

                  {/* LOCALITE */}

                  <div style={styles.inputGroup}>

                    <label style={styles.label}>
                      Localité
                    </label>

                    <input
                      type="text"
                      name="localite"
                      value={
                        formData.localite
                      }
                      onChange={
                        handleInputChange
                      }
                      required
                      style={styles.input}
                      placeholder="Ville / localité"
                    />

                  </div>

                  {/* ACTIONS */}

                  <div style={styles.formActions}>

                    <button
                      type="button"
                      onClick={
                        handlePreviousStep
                      }
                      style={
                        styles.secondaryButton
                      }
                    >
                      ← Retour
                    </button>

                    <button
                      type="button"
                      onClick={
                        handleNextStep2
                      }
                      style={{
                        ...styles.primaryButton,
                        flex: 1,
                      }}
                    >
                      Continuer
                      <span
                        style={
                          styles.buttonArrow
                        }
                      >
                        →
                      </span>
                    </button>

                  </div>

                </>
              )}

              {/* =================================================
                  ÉTAPE 3 — SÉCURITÉ
              ================================================= */}

              {currentStep === 3 && (

                <>

                  <div style={styles.stepHeader}>

                    <span style={styles.stepKicker}>
                      ÉTAPE 3
                    </span>

                    <h4 style={styles.stepTitle}>
                      Sécurité du compte
                    </h4>

                    <p style={styles.stepDescription}>
                      Sécurisez votre espace avec un mot de passe
                      et une reconnaissance faciale.
                    </p>

                  </div>

                  {/* PASSWORD */}

                  <div style={styles.inputGroup}>

                    <label style={styles.label}>
                      Mot de passe
                    </label>

                    <input
                      type="password"
                      name="password"
                      value={
                        formData.password
                      }
                      onChange={
                        handleInputChange
                      }
                      required
                      maxLength={20}
                      autoComplete="new-password"
                      style={styles.input}
                      placeholder="••••••••"
                    />

                    {formData.password &&
                      !passwordRegex.test(
                        formData.password
                      ) && (

                        <span
                          style={
                            styles.fieldError
                          }
                        >
                          10 à 20 caractères, avec
                          lettres, chiffres et caractère
                          spécial (@$!%*?&.#_-).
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
                      value={
                        confirmPassword
                      }
                      onChange={(e) => {
                        setConfirmPassword(
                          e.target.value
                        );

                        setError("");
                        setMessage("");
                      }}
                      required
                      maxLength={20}
                      autoComplete="new-password"
                      style={styles.input}
                      placeholder="••••••••"
                    />

                    {confirmPassword &&
                      formData.password !==
                        confirmPassword && (

                        <span
                          style={
                            styles.fieldError
                          }
                        >
                          Les mots de passe ne
                          correspondent pas.
                        </span>

                      )}

                  </div>

                  {/* =================================================
                      RECONNAISSANCE FACIALE
                  ================================================= */}

                  <div style={styles.inputGroup}>

                    <label style={styles.label}>
                      Reconnaissance faciale
                    </label>

                    {!formData.faceDescriptor ? (

                      <button
                        type="button"
                        onClick={
                          openCamera
                        }
                        disabled={
                          isScanning
                        }
                        style={{
                          ...styles.cameraButton,

                          opacity:
                            isScanning
                              ? 0.7
                              : 1,

                          cursor:
                            isScanning
                              ? "not-allowed"
                              : "pointer",
                        }}
                      >

                        <span
                          style={
                            styles.cameraIcon
                          }
                        >
                          📷
                        </span>

                        {isScanning
                          ? "Chargement de la caméra..."
                          : "Scanner mon visage"}

                      </button>

                    ) : (

                      <div
                        style={
                          styles.faceSuccessBadge
                        }
                      >

                        <span>
                          ✓ Visage enregistré
                        </span>

                        <button
                          type="button"
                          onClick={
                            openCamera
                          }
                          style={
                            styles.reScanLink
                          }
                        >
                          Refaire
                        </button>

                      </div>

                    )}

                  </div>

                  {/* =================================================
                      CAMERA
                  ================================================= */}

                  {showCamera && (

                    <div
                      style={
                        styles.cameraModal
                      }
                    >

                      <div
                        style={
                          styles.cameraTitle
                        }
                      >
                        Positionnez votre visage
                        devant la caméra
                      </div>

                      <div
                        style={
                          styles.cameraPreviewContainer
                        }
                      >

                        <video
                          ref={videoRef}
                          autoPlay
                          playsInline
                          muted
                          style={
                            styles.videoPreview
                          }
                        />

                        <div
                          style={
                            styles.faceFrame
                          }
                        />

                      </div>

                      <div
                        style={
                          styles.cameraActions
                        }
                      >

                        <button
                          type="button"
                          onClick={
                            captureFace
                          }
                          disabled={
                            isScanning
                          }
                          style={{
                            ...styles.captureButton,

                            opacity:
                              isScanning
                                ? 0.7
                                : 1,

                            cursor:
                              isScanning
                                ? "not-allowed"
                                : "pointer",
                          }}
                        >

                          {isScanning
                            ? "Analyse..."
                            : "Capturer mon visage"}

                        </button>

                        <button
                          type="button"
                          onClick={
                            closeCamera
                          }
                          style={
                            styles.cancelCameraButton
                          }
                        >
                          Annuler
                        </button>

                      </div>

                    </div>
                  )}

                  {/* ACTIONS */}

                  <div style={styles.formActions}>

                    <button
                      type="button"
                      onClick={
                        handlePreviousStep
                      }
                      style={
                        styles.secondaryButton
                      }
                    >
                      ← Retour
                    </button>

                    <button
                      type="submit"
                      disabled={
                        isLoading
                      }
                      style={{
                        ...styles.primaryButton,

                        flex: 1,

                        opacity:
                          isLoading
                            ? 0.7
                            : 1,

                        cursor:
                          isLoading
                            ? "not-allowed"
                            : "pointer",
                      }}
                    >

                      {isLoading ? (

                        <>
                          <span
                            style={
                              styles.spinner
                            }
                          />

                          Envoi en cours...
                        </>

                      ) : (

                        <>
                          S'inscrire

                          <span
                            style={
                              styles.buttonArrow
                            }
                          >
                            →
                          </span>
                        </>

                      )}

                    </button>

                  </div>

                </>
              )}

              {/* =================================================
                  LOGIN
              ================================================= */}

              <div
                style={
                  styles.registerPromptContainer
                }
              >

                <span
                  style={
                    styles.registerPromptText
                  }
                >
                  Vous avez déjà un compte ?
                </span>

                <button
                  type="button"
                  onClick={() =>
                    navigate("/login")
                  }
                  style={
                    styles.registerLinkButton
                  }
                >
                  Se connecter
                </button>

              </div>

            </form>

          ) : (

            /* ==================================================
               OTP
            ================================================== */

            <div>

              {!isCompleted ? (

                <form
                  onSubmit={
                    handleConfirmRegister
                  }
                >

                  {/* INFO EMAIL */}

                  <div
                    style={
                      styles.otpInfo
                    }
                  >

                    <div
                      style={
                        styles.otpIcon
                      }
                    >
                      ✉
                    </div>

                    <div>

                      <strong>
                        Vérifiez votre adresse email
                      </strong>

                      <p>
                        Un code de vérification
                        a été envoyé à :
                      </p>

                      <span
                        style={
                          styles.emailHighlight
                        }
                      >
                        {formData.email}
                      </span>

                    </div>

                  </div>

                  {/* CODE */}

                  <div
                    style={
                      styles.inputGroup
                    }
                  >

                    <label
                      style={
                        styles.label
                      }
                    >
                      Code de vérification
                    </label>

                    <input
                      type="text"
                      value={code}
                      onChange={(e) => {

                        const value =
                          e.target.value
                            .replace(/\D/g, "")
                            .slice(0, 6);

                        setCode(value);

                        setError("");
                      }}
                      required
                      maxLength={6}
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      style={
                        styles.inputOtp
                      }
                      placeholder="000000"
                    />

                  </div>

                  {/* VALIDATION */}

                  <button
                    type="submit"
                    disabled={
                      isLoading
                    }
                    style={{
                      ...styles.primaryButton,

                      opacity:
                        isLoading
                          ? 0.7
                          : 1,

                      cursor:
                        isLoading
                          ? "not-allowed"
                          : "pointer",
                    }}
                  >

                    {isLoading ? (

                      <>
                        <span
                          style={
                            styles.spinner
                          }
                        />

                        Validation...
                      </>

                    ) : (

                      <>
                        Valider le code

                        <span
                          style={
                            styles.buttonArrow
                          }
                        >
                          →
                        </span>
                      </>

                    )}

                  </button>

                  {/* RETOUR */}

                  <button
                    type="button"
                    onClick={() => {

                      setStep(1);

                      setCurrentStep(3);

                      setCode("");

                      setError("");

                      setMessage("");

                    }}
                    style={
                      styles.retryButton
                    }
                  >
                    ← Modifier mes informations
                  </button>

                </form>

              ) : (

                /* =================================================
                   INSCRIPTION TERMINÉE
                ================================================= */

                <div
                  style={
                    styles.completedContainer
                  }
                >

                  <div
                    style={
                      styles.completedIcon
                    }
                  >
                    ✓
                  </div>

                  <h3
                    style={
                      styles.completedTitle
                    }
                  >
                    Compte créé avec succès
                  </h3>

                  <p
                    style={
                      styles.completedText
                    }
                  >
                    Votre adresse email a été
                    vérifiée et votre compte
                    opérateur est maintenant
                    activé.
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      navigate("/login")
                    }
                    style={
                      styles.primaryButton
                    }
                  >
                    Se connecter maintenant

                    <span
                      style={
                        styles.buttonArrow
                      }
                    >
                      →
                    </span>

                  </button>

                </div>
              )}

            </div>
          )}

          {/* ====================================================
              FOOTER
          ==================================================== */}

          <div
            style={
              styles.formFooter
            }
          >

            <span>
              PORTNET
            </span>

            <span
              style={
                styles.footerDot
              }
            >
              •
            </span>

            <span>
              Guichet Unique National
            </span>

          </div>

        </div>

      </div>

      {/* ========================================================
          RESPONSIVE + ANIMATION
      ======================================================== */}

      <style>
        {`

          @keyframes registerSpin {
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

          @media (max-width: 1000px) {

            .register-left-section {
              display: none !important;
            }

          }

          @media (max-width: 700px) {

            .register-right-section {
              padding: 30px 20px !important;
            }

          }

        `}
      </style>

    </div>
  );
}

/* ==============================================================
   STYLES
============================================================== */

const styles = {

  /* ============================================================
     CONTAINER
  ============================================================ */

  container: {
    position: "relative",

    display: "flex",

    width: "100vw",

    minHeight: "100vh",

    margin: 0,

    padding: 0,

    boxSizing: "border-box",

    overflow: "hidden",

    fontFamily:
      '"Inter", "Segoe UI", Roboto, Helvetica, Arial, sans-serif',

    backgroundColor: "#ffffff",
  },

  /* ============================================================
     LEFT
  ============================================================ */

  leftSection: {
    position: "relative",

    flex: "1.05",

    minWidth: 0,

    minHeight: "100vh",

    overflow: "hidden",

    display: "flex",

    alignItems: "center",

    justifyContent: "center",

    textAlign: "center",

    color: "#ffffff",
  },

  /* ============================================================
     VIDEO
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
     LEFT CONTENT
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
     TITLE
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
     RIGHT
  ============================================================ */

  rightSection: {
    flex: "0.95",

    minWidth: 0,

    minHeight: "100vh",

    display: "flex",

    alignItems: "center",

    justifyContent: "center",

    padding: "40px 70px",

    boxSizing: "border-box",

    background:
      "linear-gradient(145deg, #ffffff 0%, #f7faff 100%)",

    overflowY: "auto",
  },

  /* ============================================================
     FORM CARD
  ============================================================ */

  formCard: {
    width: "100%",

    maxWidth: "450px",

    paddingTop: "20px",

    paddingBottom: "20px",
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

    marginBottom: "28px",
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
     PROGRESS
  ============================================================ */

  progressContainer: {
    marginBottom: "28px",
  },

  progressTop: {
    display: "flex",

    alignItems: "center",

    justifyContent: "space-between",

    marginBottom: "8px",
  },

  progressLabel: {
    color: "#718096",

    fontSize: "10px",

    fontWeight: "700",

    textTransform: "uppercase",

    letterSpacing: "0.7px",
  },

  progressPercentage: {
    color: "#00438B",

    fontSize: "10px",

    fontWeight: "800",
  },

  progressTrack: {
    width: "100%",

    height: "3px",

    borderRadius: "20px",

    backgroundColor: "#E2E8F0",

    overflow: "hidden",

    marginBottom: "18px",
  },

  progressFill: {
    height: "100%",

    borderRadius: "20px",

    background:
      "linear-gradient(90deg, #00438B, #0065B3)",

    transition:
      "width 0.35s ease",
  },

  stepsContainer: {
    display: "flex",

    alignItems: "center",

    width: "100%",
  },

  stepItem: {
    display: "flex",

    alignItems: "center",

    gap: "8px",

    padding: 0,

    border: "none",

    background: "transparent",

    textAlign: "left",
  },

  stepCircle: {
    width: "29px",

    height: "29px",

    flexShrink: 0,

    borderRadius: "50%",

    display: "flex",

    alignItems: "center",

    justifyContent: "center",

    backgroundColor: "#EDF2F7",

    color: "#A0AEC0",

    fontSize: "10px",

    fontWeight: "800",

    transition:
      "all 0.25s ease",
  },

  stepActive: {
    backgroundColor: "#00438B",

    color: "#ffffff",

    boxShadow:
      "0 5px 12px rgba(0,67,139,0.22)",
  },

  stepCompleted: {
    backgroundColor: "#00438B",

    color: "#ffffff",
  },

  stepText: {
    display: "flex",

    flexDirection: "column",

    gap: "2px",

    color: "#A0AEC0",

    fontSize: "9px",

    fontWeight: "600",

    whiteSpace: "nowrap",
  },

  stepTextActive: {
    color: "#00438B",
  },

  stepTextCompleted: {
    color: "#00438B",
  },

  stepLine: {
    flex: 1,

    height: "1px",

    margin:
      "0 10px",

    backgroundColor: "#E2E8F0",

    transition:
      "background-color 0.3s ease",
  },

  stepLineActive: {
    backgroundColor: "#00438B",
  },

  /* ============================================================
     STEP HEADER
  ============================================================ */

  stepHeader: {
    marginBottom: "20px",

    paddingBottom: "12px",

    borderBottom:
      "1px solid #EDF2F7",
  },

  stepKicker: {
    color: "#F5B719",

    fontSize: "10px",

    fontWeight: "800",

    letterSpacing: "1.5px",
  },

  stepTitle: {
    margin:
      "5px 0 4px",

    color: "#102A43",

    fontSize: "20px",

    fontWeight: "750",
  },

  stepDescription: {
    margin: 0,

    color: "#718096",

    fontSize: "11px",

    lineHeight: "1.5",
  },

  /* ============================================================
     OTP STEP
  ============================================================ */

  otpStepIndicator: {
    display: "flex",

    alignItems: "center",

    justifyContent: "center",

    gap: "10px",

    marginBottom: "25px",

    padding: "13px",

    borderRadius: "10px",

    background:
      "rgba(0,67,139,0.05)",

    border:
      "1px solid rgba(0,67,139,0.09)",
  },

  otpStepCircle: {
    width: "30px",

    height: "30px",

    borderRadius: "50%",

    display: "flex",

    alignItems: "center",

    justifyContent: "center",

    backgroundColor: "#00438B",

    color: "#ffffff",

    fontSize: "12px",

    fontWeight: "800",
  },

  /* ============================================================
     ALERTS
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
     INPUTS
  ============================================================ */

  inputGroup: {
    marginBottom: "18px",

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

  fieldError: {
    display: "block",

    marginTop: "5px",

    color: "#C53030",

    fontSize: "10px",

    lineHeight: "1.5",
  },

  /* ============================================================
     BUTTONS
  ============================================================ */

  primaryButton: {
    width: "100%",

    minHeight: "48px",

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

  secondaryButton: {
    minHeight: "48px",

    padding:
      "0 17px",

    display: "flex",

    alignItems: "center",

    justifyContent: "center",

    border:
      "1px solid #E2E8F0",

    borderRadius: "10px",

    backgroundColor: "#EDF2F7",

    color: "#4A5568",

    fontSize: "12px",

    fontWeight: "600",

    cursor: "pointer",
  },

  buttonArrow: {
    fontSize: "18px",

    lineHeight: "1",
  },

  formActions: {
    display: "flex",

    alignItems: "center",

    gap: "10px",

    marginTop: "8px",
  },

  spinner: {
    width: "16px",

    height: "16px",

    border:
      "2px solid rgba(255,255,255,0.35)",

    borderTop:
      "2px solid #ffffff",

    borderRadius: "50%",

    animation:
      "registerSpin 0.8s linear infinite",
  },

  /* ============================================================
     CAMERA BUTTON
  ============================================================ */

  cameraButton: {
    width: "100%",

    minHeight: "48px",

    display: "flex",

    alignItems: "center",

    justifyContent: "center",

    gap: "8px",

    padding: "10px 15px",

    border:
      "1px dashed #B8C7D9",

    borderRadius: "10px",

    backgroundColor: "#F8FAFC",

    color: "#00438B",

    fontSize: "13px",

    fontWeight: "700",

    cursor: "pointer",

    transition:
      "all 0.2s ease",
  },

  cameraIcon: {
    fontSize: "16px",
  },

  /* ============================================================
     FACE SUCCESS
  ============================================================ */

  faceSuccessBadge: {
    display: "flex",

    alignItems: "center",

    justifyContent: "space-between",

    minHeight: "48px",

    padding: "0 14px",

    boxSizing: "border-box",

    borderRadius: "10px",

    backgroundColor: "#F0FFF4",

    border:
      "1px solid #C6F6D5",

    color: "#276749",

    fontSize: "12px",

    fontWeight: "700",
  },

  reScanLink: {
    padding: 0,

    border: "none",

    background: "none",

    color: "#00438B",

    textDecoration: "underline",

    cursor: "pointer",

    fontSize: "11px",

    fontWeight: "700",
  },

  /* ============================================================
     CAMERA
  ============================================================ */

  cameraModal: {
    marginBottom: "19px",

    padding: "15px",

    borderRadius: "12px",

    backgroundColor: "#F8FAFC",

    border:
      "1px solid #E2E8F0",

    boxShadow:
      "0 8px 25px rgba(0,0,0,0.05)",
  },

  cameraTitle: {
    marginBottom: "12px",

    color: "#2D3748",

    fontSize: "12px",

    fontWeight: "700",

    textAlign: "center",
  },

  cameraPreviewContainer: {
    position: "relative",

    width: "100%",

    overflow: "hidden",

    borderRadius: "10px",

    backgroundColor: "#020617",
  },

  videoPreview: {
    display: "block",

    width: "100%",

    height: "240px",

    borderRadius: "10px",

    backgroundColor: "#020617",

    objectFit: "cover",

    objectPosition: "center",

    transform: "scaleX(-1)",
  },

  faceFrame: {
    position: "absolute",

    top: "50%",

    left: "50%",

    width: "145px",

    height: "185px",

    transform:
      "translate(-50%, -50%)",

    border:
      "2px solid rgba(255,255,255,0.80)",

    borderRadius: "50%",

    pointerEvents: "none",

    boxShadow:
      "0 0 0 9999px rgba(0,0,0,0.08)",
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

    border: "none",

    borderRadius: "9px",

    background:
      "linear-gradient(135deg, #00438B, #0065B3)",

    color: "#ffffff",

    fontSize: "12px",

    fontWeight: "700",

    cursor: "pointer",
  },

  cancelCameraButton: {
    minHeight: "42px",

    padding: "8px 15px",

    border:
      "1px solid #E2E8F0",

    borderRadius: "9px",

    backgroundColor: "#EDF2F7",

    color: "#4A5568",

    fontSize: "12px",

    fontWeight: "600",

    cursor: "pointer",
  },

  /* ============================================================
     REGISTER PROMPT
  ============================================================ */

  registerPromptContainer: {
    marginTop: "22px",

    textAlign: "center",
  },

  registerPromptText: {
    color: "#718096",

    fontSize: "12px",
  },

  registerLinkButton: {
    marginLeft: "5px",

    padding: 0,

    border: "none",

    background: "none",

    color: "#00438B",

    fontSize: "12px",

    fontWeight: "700",

    cursor: "pointer",

    textDecoration: "underline",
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
     RETRY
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
     COMPLETED
  ============================================================ */

  completedContainer: {
    textAlign: "center",

    paddingTop: "15px",
  },

  completedIcon: {
    width: "65px",

    height: "65px",

    margin:
      "0 auto 18px",

    display: "flex",

    alignItems: "center",

    justifyContent: "center",

    borderRadius: "50%",

    backgroundColor: "#F0FFF4",

    border:
      "2px solid #9AE6B4",

    color: "#276749",

    fontSize: "30px",

    fontWeight: "800",
  },

  completedTitle: {
    margin:
      "0 0 10px",

    color: "#102A43",

    fontSize: "21px",

    fontWeight: "750",
  },

  completedText: {
    margin:
      "0 auto 25px",

    maxWidth: "380px",

    color: "#718096",

    fontSize: "13px",

    lineHeight: "1.7",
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

export default Register;

