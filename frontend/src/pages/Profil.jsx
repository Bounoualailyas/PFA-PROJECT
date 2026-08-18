import React, { useEffect, useState } from "react";
import {
  User,
  Building2,
  MapPin,
  Mail,
  Phone,
  Lock,
  Edit2,
  Save,
  X,
  FileText,
  Hash,
  KeyRound,
} from "lucide-react";

import {
  getOperateurProfile,
  updateOperateurProfile,
} from "../services/profileService";

import "./Profile.css";

/* =========================================================
   PROFILE CARD
========================================================= */

const ProfileCard = ({
  title,
  icon: Icon,
  children,
  onEdit,
  isEditing,
  onSave,
  onCancel,
}) => {
  return (
    <div style={styles.card} className="profile-card">
      <div
        style={styles.cardHeader}
        className="profile-card-header"
      >
        <div style={styles.cardTitleGroup}>
          <div style={styles.cardIconBox}>
            <Icon size={21} />
          </div>

          <h2 style={styles.cardTitle}>{title}</h2>
        </div>

        {onEdit && (
          <div
            style={styles.btnGroup}
            className="profile-buttons"
          >
            {isEditing ? (
              <>
                <button
                  type="button"
                  onClick={onCancel}
                  style={styles.btnCancel}
                >
                  <X size={16} />
                  <span>Annuler</span>
                </button>

                <button
                  type="button"
                  onClick={onSave}
                  style={styles.btnSave}
                >
                  <Save size={16} />
                  <span>Enregistrer</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onEdit}
                style={styles.btnEdit}
              >
                <Edit2 size={16} />
                <span>Modifier</span>
              </button>
            )}
          </div>
        )}
      </div>

      {children}
    </div>
  );
};

/* =========================================================
   INFO FIELD
========================================================= */

const InfoField = ({
  label,
  value,
  name,
  icon: Icon,
  isEditing,
  onChange,
  type = "text",
  readOnly = false,
}) => {
  return (
    <div style={styles.infoField}>
      {Icon && (
        <div style={styles.fieldIcon}>
          <Icon size={18} />
        </div>
      )}

      <div style={styles.fieldContent}>
        <p style={styles.fieldLabel}>{label}</p>

        {isEditing && !readOnly ? (
          <input
            type={type}
            name={name}
            value={value ?? ""}
            onChange={onChange}
            style={styles.fieldInput}
          />
        ) : (
          <p style={styles.fieldValue}>
            {value || "Non renseigné"}
          </p>
        )}
      </div>
    </div>
  );
};

/* =========================================================
   PROFILE
========================================================= */

const Profile = () => {
  const userEmail = sessionStorage.getItem("userEmail");

  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  const [profileData, setProfileData] = useState(null);
  const [tempData, setTempData] = useState(null);

  const [errorMessage, setErrorMessage] = useState("");

  /* =======================================================
     CHARGER LE PROFIL
  ======================================================= */

  useEffect(() => {
    const fetchProfile = async () => {
      if (!userEmail) {
        setErrorMessage(
          "Aucun utilisateur connecté trouvé dans la session."
        );

        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setErrorMessage("");

        const response = await getOperateurProfile(userEmail);

        console.log("Profil reçu :", response.data);

        setProfileData(response.data);
        setTempData(response.data);
      } catch (error) {
        console.error(
          "Erreur lors de la récupération du profil :",
          error
        );

        setErrorMessage(
          "Impossible de charger le profil. Vérifiez la connexion avec le backend."
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [userEmail]);

  /* =======================================================
     MODIFICATION DES CHAMPS
  ======================================================= */

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setTempData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /* =======================================================
     ACTIVER MODIFICATION
  ======================================================= */

  const handleEdit = () => {
    setTempData({
      ...profileData,
    });

    setIsEditing(true);
  };

  /* =======================================================
     ANNULER
  ======================================================= */

  const handleCancel = () => {
    setTempData({
      ...profileData,
    });

    setIsEditing(false);
  };

  /* =======================================================
     ENREGISTRER
  ======================================================= */

  const handleSave = async () => {
    if (!userEmail || !tempData) {
      return;
    }

    try {
      setIsLoading(true);

      console.log(
        "Données envoyées au backend :",
        tempData
      );

      const response = await updateOperateurProfile(
        userEmail,
        tempData
      );

      console.log(
        "Réponse mise à jour :",
        response?.data
      );

      /*
       * Si le backend retourne le profil mis à jour,
       * on utilise directement response.data.
       *
       * Sinon on garde tempData.
       */

      const updatedProfile =
        response?.data || tempData;

      setProfileData(updatedProfile);
      setTempData(updatedProfile);

      setIsEditing(false);

      alert("Profil mis à jour avec succès !");
    } catch (error) {
      console.error(
        "Erreur lors de la mise à jour du profil :",
        error
      );

      alert(
        "Une erreur est survenue lors de la mise à jour du profil."
      );
    } finally {
      setIsLoading(false);
    }
  };

  /* =======================================================
     LOADING
  ======================================================= */

  if (isLoading && !profileData) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>

        <p style={styles.loadingText}>
          Chargement du profil...
        </p>
      </div>
    );
  }

  /* =======================================================
     ERROR
  ======================================================= */

  if (
    errorMessage ||
    !profileData ||
    !tempData
  ) {
    return (
      <div style={styles.errorContainer}>
        <div style={styles.errorCard}>
          <div style={styles.errorIcon}>
            <X size={28} />
          </div>

          <h2 style={styles.errorTitle}>
            Impossible de charger le profil
          </h2>

          <p style={styles.errorText}>
            {errorMessage ||
              "Une erreur est survenue lors du chargement du profil."}
          </p>
        </div>
      </div>
    );
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div
      style={styles.container}
      className="profile-container"
    >
      <div
        style={styles.wrapper}
        className="profile-wrapper"
      >

        {/* =================================================
            HEADER
        ================================================= */}

        <div
          style={styles.headerCard}
          className="profile-header"
        >
          <div style={styles.avatarWrapper}>
            <img
              src={`https://api.dicebear.com/8.x/notionists/svg?seed=${
                profileData.prenom || "User"
              }`}
              alt="Avatar"
              style={styles.avatarImg}
            />

            <div style={styles.avatarBadge}>
              <User size={16} />
            </div>
          </div>

          <div style={styles.headerInfo}>
            <h1 style={styles.userName}>
              {profileData.prenom || ""}{" "}
              {profileData.nom || ""}
            </h1>

            <p style={styles.userRole}>
              <Building2
                size={17}
                style={{ color: "#0284c7" }}
              />

              <span>
                {profileData.raisonSociale ||
                  "Opérateur"}
              </span>
            </p>

            <p style={styles.userLocation}>
              <MapPin
                size={16}
                style={{ color: "#94a3b8" }}
              />

              <span>
                {profileData.localite ||
                  "Ville non spécifiée"}

                {profileData.codePostal
                  ? `, ${profileData.codePostal}`
                  : ""}
              </span>
            </p>
          </div>
        </div>

        {/* =================================================
            GRID PRINCIPAL
        ================================================= */}

        <div
          style={styles.gridContainer}
          className="profile-grid"
        >

          {/* =================================================
              COLONNE GAUCHE
          ================================================= */}

          <div>

            {/* =============================================
                INFORMATIONS PERSONNELLES
            ============================================== */}

            <ProfileCard
              title="Informations personnelles"
              icon={User}
              onEdit={handleEdit}
              isEditing={isEditing}
              onSave={handleSave}
              onCancel={handleCancel}
            >
              <div
                style={styles.fieldsGridTwoCols}
                className="profile-fields-grid"
              >

                <InfoField
                  label="Nom"
                  value={tempData.nom}
                  name="nom"
                  icon={User}
                  isEditing={isEditing}
                  onChange={handleInputChange}
                />

                <InfoField
                  label="Prénom"
                  value={tempData.prenom}
                  name="prenom"
                  icon={User}
                  isEditing={isEditing}
                  onChange={handleInputChange}
                />

                <InfoField
                  label="Email"
                  value={tempData.email}
                  name="email"
                  icon={Mail}
                  type="email"
                  isEditing={false}
                  readOnly={true}
                />

                <InfoField
                  label="Mot de passe"
                  value="••••••••"
                  name="password"
                  icon={Lock}
                  isEditing={false}
                  readOnly={true}
                />

                <InfoField
                  label="Téléphone fixe"
                  value={tempData.telephoneFixe}
                  name="telephoneFixe"
                  icon={Phone}
                  type="tel"
                  isEditing={isEditing}
                  onChange={handleInputChange}
                />

                <InfoField
                  label="Téléphone mobile"
                  value={tempData.telephoneMobile}
                  name="telephoneMobile"
                  icon={Phone}
                  type="tel"
                  isEditing={isEditing}
                  onChange={handleInputChange}
                />

              </div>
            </ProfileCard>

            {/* =============================================
                INFORMATIONS PROFESSIONNELLES
            ============================================== */}

            <ProfileCard
              title="Informations professionnelles"
              icon={Building2}
            >
              <div
                style={styles.fieldsGridTwoCols}
                className="profile-fields-grid"
              >

                <InfoField
                  label="Raison sociale"
                  value={tempData.raisonSociale}
                  name="raisonSociale"
                  icon={Building2}
                  isEditing={isEditing}
                  onChange={handleInputChange}
                />

                <InfoField
                  label="Centre RC"
                  value={tempData.centreRC}
                  name="centreRC"
                  icon={Hash}
                  isEditing={isEditing}
                  onChange={handleInputChange}
                />

                <InfoField
                  label="Numéro RC"
                  value={tempData.numeroRC}
                  name="numeroRC"
                  icon={Hash}
                  isEditing={isEditing}
                  onChange={handleInputChange}
                />

                <InfoField
                  label="IFU"
                  value={tempData.ifu}
                  name="ifu"
                  icon={FileText}
                  isEditing={isEditing}
                  onChange={handleInputChange}
                />

                <InfoField
                  label="N° Enregistrement"
                  value={
                    tempData.numeroEnregistrement
                  }
                  name="numeroEnregistrement"
                  icon={Hash}
                  isEditing={isEditing}
                  onChange={handleInputChange}
                />

                <InfoField
                  label="Taxe professionnelle"
                  value={
                    tempData.taxeProfessionnelle
                  }
                  name="taxeProfessionnelle"
                  icon={FileText}
                  isEditing={isEditing}
                  onChange={handleInputChange}
                />

                <InfoField
                  label="N° Fichier DCE"
                  value={
                    tempData.numeroFichierDCE
                  }
                  name="numeroFichierDCE"
                  icon={FileText}
                  isEditing={isEditing}
                  onChange={handleInputChange}
                />

                <InfoField
                  label="Code PIN"
                  value={tempData.codePIN}
                  name="codePIN"
                  icon={KeyRound}
                  isEditing={isEditing}
                  onChange={handleInputChange}
                />

              </div>
            </ProfileCard>

          </div>

          {/* =================================================
              COLONNE DROITE
          ================================================= */}

          <div>

            {/* =============================================
                ADRESSE LÉGALE
            ============================================== */}

            <ProfileCard
              title="Adresse légale"
              icon={MapPin}
            >
              <div style={styles.fieldsStack}>

                <InfoField
                  label="Adresse principale"
                  value={tempData.adresse}
                  name="adresse"
                  icon={MapPin}
                  isEditing={isEditing}
                  onChange={handleInputChange}
                />

                <div
                  style={styles.twoColumn}
                  className="profile-two-column"
                >
                  <InfoField
                    label="N° Voie"
                    value={tempData.numeroVoie}
                    name="numeroVoie"
                    icon={Hash}
                    isEditing={isEditing}
                    onChange={handleInputChange}
                  />

                  <InfoField
                    label="Libellé voie"
                    value={tempData.libelleVoie}
                    name="libelleVoie"
                    icon={MapPin}
                    isEditing={isEditing}
                    onChange={handleInputChange}
                  />
                </div>

                <div
                  style={styles.twoColumn}
                  className="profile-two-column"
                >
                  <InfoField
                    label="Code postal"
                    value={tempData.codePostal}
                    name="codePostal"
                    icon={Hash}
                    isEditing={isEditing}
                    onChange={handleInputChange}
                  />

                  <InfoField
                    label="Localité"
                    value={tempData.localite}
                    name="localite"
                    icon={MapPin}
                    isEditing={isEditing}
                    onChange={handleInputChange}
                  />
                </div>

              </div>
            </ProfileCard>

            {/* =============================================
                INFORMATIONS DE CONTACT
            ============================================== */}

            <div style={styles.contactCard}>

              <div style={styles.contactIcon}>
                <Mail size={20} />
              </div>

              <div>
                <p style={styles.contactTitle}>
                  Email de connexion
                </p>

                <p style={styles.contactEmail}>
                  {profileData.email ||
                    userEmail ||
                    "Non renseigné"}
                </p>

                <p style={styles.contactDescription}>
                  L'adresse email est utilisée pour
                  l'authentification de votre compte.
                </p>
              </div>

            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   STYLES
========================================================= */

const styles = {
  /* =======================================================
     PAGE
  ======================================================= */

  container: {
    minHeight: "100vh",
    width: "100%",
    boxSizing: "border-box",
    padding: "32px",
    background:
      "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 55%, #e0f2fe 100%)",
  },

  wrapper: {
    width: "100%",
    maxWidth: "1500px",
    margin: "0 auto",
  },

  /* =======================================================
     HEADER
  ======================================================= */

  headerCard: {
    display: "flex",
    alignItems: "center",
    gap: "24px",
    background: "rgba(255,255,255,0.96)",
    padding: "28px 32px",
    borderRadius: "20px",
    marginBottom: "28px",
    border: "1px solid #e2e8f0",
    boxShadow:
      "0 10px 30px rgba(15,23,42,0.06)",
  },

  avatarWrapper: {
    position: "relative",
    flexShrink: 0,
  },

  avatarImg: {
    width: "92px",
    height: "92px",
    borderRadius: "50%",
    backgroundColor: "#e0f2fe",
    border: "4px solid #ffffff",
    boxShadow:
      "0 6px 18px rgba(2,132,199,0.18)",
    objectFit: "cover",
  },

  avatarBadge: {
    position: "absolute",
    bottom: "2px",
    right: "2px",
    width: "30px",
    height: "30px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0284c7",
    color: "#ffffff",
    border: "3px solid #ffffff",
    borderRadius: "50%",
    boxShadow:
      "0 3px 8px rgba(2,132,199,0.25)",
  },

  headerInfo: {
    minWidth: 0,
  },

  userName: {
    fontSize: "clamp(1.4rem, 2vw, 2rem)",
    fontWeight: "700",
    margin: "0 0 8px 0",
    color: "#0f172a",
    letterSpacing: "-0.02em",
  },

  userRole: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    color: "#334155",
    margin: "0 0 6px 0",
    fontSize: "0.95rem",
    fontWeight: "600",
  },

  userLocation: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    color: "#64748b",
    margin: 0,
    fontSize: "0.9rem",
  },

  /* =======================================================
     GRID
  ======================================================= */

  gridContainer: {
    display: "grid",
    gridTemplateColumns:
      "minmax(0, 2fr) minmax(300px, 1fr)",
    gap: "24px",
    width: "100%",
    alignItems: "start",
  },

  /* =======================================================
     CARD
  ======================================================= */

  card: {
    backgroundColor: "#ffffff",
    borderRadius: "18px",
    padding: "24px",
    marginBottom: "24px",
    border: "1px solid #e2e8f0",
    boxShadow:
      "0 8px 24px rgba(15,23,42,0.05)",
  },

  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "16px",
    marginBottom: "22px",
    borderBottom: "1px solid #f1f5f9",
    paddingBottom: "16px",
  },

  cardTitleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    minWidth: 0,
  },

  cardIconBox: {
    width: "42px",
    height: "42px",
    background:
      "linear-gradient(135deg,#e0f2fe 0%,#bae6fd 100%)",
    color: "#0284c7",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  cardTitle: {
    fontSize: "1.05rem",
    fontWeight: "700",
    margin: 0,
    color: "#1e293b",
  },

  /* =======================================================
     BUTTONS
  ======================================================= */

  btnGroup: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flexShrink: 0,
  },

  btnEdit: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "7px",
    backgroundColor: "#0284c7",
    color: "#ffffff",
    border: "none",
    padding: "9px 14px",
    borderRadius: "9px",
    cursor: "pointer",
    fontSize: "0.85rem",
    fontWeight: "600",
    boxShadow:
      "0 4px 10px rgba(2,132,199,0.2)",
  },

  btnSave: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "7px",
    backgroundColor: "#16a34a",
    color: "#ffffff",
    border: "none",
    padding: "9px 14px",
    borderRadius: "9px",
    cursor: "pointer",
    fontSize: "0.85rem",
    fontWeight: "600",
    boxShadow:
      "0 4px 10px rgba(22,163,74,0.18)",
  },

  btnCancel: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "7px",
    backgroundColor: "#f1f5f9",
    color: "#475569",
    border: "1px solid #e2e8f0",
    padding: "9px 14px",
    borderRadius: "9px",
    cursor: "pointer",
    fontSize: "0.85rem",
    fontWeight: "600",
  },

  /* =======================================================
     FIELDS
  ======================================================= */

  fieldsGridTwoCols: {
    display: "grid",
    gridTemplateColumns:
      "repeat(2,minmax(0,1fr))",
    gap: "18px",
  },

  fieldsStack: {
    display: "flex",
    flexDirection: "column",
    gap: "18px",
  },

  twoColumn: {
    display: "grid",
    gridTemplateColumns:
      "repeat(2,minmax(0,1fr))",
    gap: "16px",
  },

  infoField: {
    display: "flex",
    gap: "12px",
    alignItems: "flex-start",
    padding: "14px",
    backgroundColor: "#f8fafc",
    border: "1px solid #f1f5f9",
    borderRadius: "12px",
    minWidth: 0,
  },

  fieldIcon: {
    width: "34px",
    height: "34px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#e0f2fe",
    color: "#0284c7",
    borderRadius: "9px",
    flexShrink: 0,
  },

  fieldContent: {
    flex: 1,
    minWidth: 0,
  },

  fieldLabel: {
    fontSize: "0.72rem",
    color: "#64748b",
    margin: 0,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: "0.04em",
  },

  fieldValue: {
    fontSize: "0.92rem",
    color: "#0f172a",
    margin: "5px 0 0 0",
    fontWeight: "600",
    lineHeight: "1.4",
    wordBreak: "break-word",
  },

  fieldInput: {
    width: "100%",
    boxSizing: "border-box",
    padding: "9px 11px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    marginTop: "6px",
    fontSize: "0.9rem",
    color: "#0f172a",
    backgroundColor: "#ffffff",
    outline: "none",
  },

  /* =======================================================
     CONTACT CARD
  ======================================================= */

  contactCard: {
    display: "flex",
    gap: "14px",
    alignItems: "flex-start",
    background:
      "linear-gradient(135deg,#ffffff 0%,#f0f9ff 100%)",
    border: "1px solid #bae6fd",
    borderRadius: "18px",
    padding: "20px",
    marginBottom: "24px",
  },

  contactIcon: {
    width: "42px",
    height: "42px",
    borderRadius: "11px",
    backgroundColor: "#e0f2fe",
    color: "#0284c7",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  contactTitle: {
    margin: "0 0 4px 0",
    fontSize: "0.8rem",
    color: "#64748b",
    fontWeight: "600",
    textTransform: "uppercase",
  },

  contactEmail: {
    margin: 0,
    fontSize: "0.95rem",
    color: "#0f172a",
    fontWeight: "700",
    wordBreak: "break-word",
  },

  contactDescription: {
    margin: "6px 0 0 0",
    fontSize: "0.78rem",
    color: "#64748b",
    lineHeight: "1.5",
  },

  /* =======================================================
     LOADING
  ======================================================= */

  loadingContainer: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f8fafc",
  },

  spinner: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    border: "4px solid #e0f2fe",
    borderTopColor: "#0284c7",
    animation: "profileSpin 0.8s linear infinite",
  },

  loadingText: {
    marginTop: "16px",
    color: "#64748b",
    fontSize: "0.95rem",
  },

  /* =======================================================
     ERROR
  ======================================================= */

  errorContainer: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "24px",
    backgroundColor: "#f8fafc",
  },

  errorCard: {
    maxWidth: "500px",
    width: "100%",
    backgroundColor: "#ffffff",
    borderRadius: "18px",
    padding: "32px",
    textAlign: "center",
    border: "1px solid #fee2e2",
    boxShadow:
      "0 10px 30px rgba(15,23,42,0.06)",
  },

  errorIcon: {
    width: "54px",
    height: "54px",
    margin: "0 auto 16px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "50%",
    backgroundColor: "#fee2e2",
    color: "#dc2626",
  },

  errorTitle: {
    margin: "0 0 8px",
    color: "#991b1b",
    fontSize: "1.2rem",
  },

  errorText: {
    margin: 0,
    color: "#64748b",
    fontSize: "0.9rem",
    lineHeight: "1.6",
  },
};

export default Profile;