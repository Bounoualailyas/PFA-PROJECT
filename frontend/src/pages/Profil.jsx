import React, { useState, useEffect } from "react";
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

const ProfileCard = ({
  title,
  icon: Icon,
  children,
  onEdit,
  isEditing,
  onSave,
  onCancel,
}) => (
  <div style={styles.card}>
    <div style={styles.cardHeader}>
      <div style={styles.cardTitleGroup}>
        <div style={styles.cardIconBox}>
          <Icon size={22} />
        </div>
        <h2 style={styles.cardTitle}>{title}</h2>
      </div>

      {onEdit && (
        <div style={styles.btnGroup}>
          {isEditing ? (
            <>
              <button onClick={onCancel} style={styles.btnCancel}>
                <X size={16} /> Annuler
              </button>
              <button onClick={onSave} style={styles.btnSave}>
                <Save size={16} /> Enregistrer
              </button>
            </>
          ) : (
            <button onClick={onEdit} style={styles.btnEdit}>
              <Edit2 size={16} /> Modifier
            </button>
          )}
        </div>
      )}
    </div>
    {children}
  </div>
);

const InfoField = ({
  label,
  value,
  name,
  icon: Icon,
  isEditing,
  onChange,
  type = "text",
  readOnly = false,
}) => (
  <div style={styles.infoField}>
    {Icon && <Icon size={20} style={{ color: "#94a3b8", marginTop: "2px" }} />}
    <div style={{ flex: 1 }}>
      <p style={styles.fieldLabel}>{label}</p>
      {isEditing && !readOnly ? (
        <input
          type={type}
          name={name}
          value={value || ""}
          onChange={onChange}
          style={styles.fieldInput}
        />
      ) : (
        <p style={styles.fieldValue}>{value || "Non renseigné"}</p>
      )}
    </div>
  </div>
);

const Profile = () => {
  const userEmail = sessionStorage.getItem("userEmail");

  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [tempData, setTempData] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const token = sessionStorage.getItem('accessToken');
  
  if (!token) {
    window.location.replace('/login');
    return;
  }
    const fetchProfile = async () => {
      if (!userEmail) {
        setErrorMessage("Aucun utilisateur connecté trouvé dans la session.");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);

        const response = await getOperateurProfile(userEmail);

        setProfileData(response.data);
        setTempData(response.data);
      } catch (error) {
        console.error("Erreur lors de la récupération du profil:", error);
        setErrorMessage(
          "Impossible de charger le profil. Vérifiez la connexion backend.",
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [userEmail]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setTempData((prev) => ({ ...prev, [name]: value }));
  };

  const handleEdit = () => {
    setTempData({ ...profileData });
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setTempData({ ...profileData });
  };

  const handleSave = async () => {
    try {
      await updateOperateurProfile(userEmail, tempData);
      setProfileData({ ...tempData });
      setIsEditing(false);
      alert("Profil mis à jour avec succès !");
    } catch (error) {
      console.error("Erreur lors de la mise à jour du profil:", error);
      alert("Une erreur est survenue lors de la mise à jour.");
    }
  };

  if (isLoading) {
    return (
      <div style={{ padding: "3rem", textAlign: "center", color: "#64748b" }}>
        Chargement du profil...
      </div>
    );
  }

  if (errorMessage || !profileData || !tempData) {
    return (
      <div style={{ padding: "3rem", textAlign: "center", color: "#ef4444" }}>
        {errorMessage || "Erreur d'affichage du profil."}
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.wrapper}>
        {/* EN-TÊTE PRINCIPAL */}
        <div style={styles.headerCard}>
          <div style={styles.avatarWrapper}>
            <img
              src={`https://api.dicebear.com/8.x/notionists/svg?seed=${profileData.prenom || "User"}`}
              alt="Avatar"
              style={styles.avatarImg}
            />
            <div style={styles.avatarBadge}>
              <User size={18} />
            </div>
          </div>

          <div>
            <h1 style={styles.userName}>
              {profileData.prenom} {profileData.nom}
            </h1>
            <p style={styles.userRole}>
              <Building2 size={18} style={{ color: "#0284c7" }} />
              {profileData.raisonSociale || "Opérateur"}
            </p>
            <p style={styles.userLocation}>
              <MapPin size={16} style={{ color: "#94a3b8" }} />
              {profileData.localite || "Ville non spécifiée"},{" "}
              {profileData.codePostal || ""}
            </p>
          </div>
        </div>

        {/* CONTENU EN GRILLE */}
        <div style={styles.gridContainer}>
          <div style={{ gridColumn: "span 2" }}>
            {/* SECTION 1 : INFORMATIONS PERSONNELLES */}
            <ProfileCard
              title="Informations Personnelles"
              icon={User}
              onEdit={handleEdit}
              isEditing={isEditing}
              onSave={handleSave}
              onCancel={handleCancel}
            >
              <div style={styles.fieldsGridTwoCols}>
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
                  label="Téléphone Fixe"
                  value={tempData.telephoneFixe}
                  name="telephoneFixe"
                  icon={Phone}
                  type="tel"
                  isEditing={isEditing}
                  onChange={handleInputChange}
                />
                <InfoField
                  label="Téléphone Mobile"
                  value={tempData.telephoneMobile}
                  name="telephoneMobile"
                  icon={Phone}
                  type="tel"
                  isEditing={isEditing}
                  onChange={handleInputChange}
                />
              </div>
            </ProfileCard>

            {/* SECTION 2 : INFORMATIONS PROFESSIONNELLES */}
            <ProfileCard title="Informations Professionnelles" icon={Building2}>
              <div style={styles.fieldsGridTwoCols}>
                <InfoField
                  label="Raison Sociale"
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
                  value={tempData.numeroEnregistrement}
                  name="numeroEnregistrement"
                  icon={Hash}
                  isEditing={isEditing}
                  onChange={handleInputChange}
                />
                <InfoField
                  label="Taxe Professionnelle"
                  value={tempData.taxeProfessionnelle}
                  name="taxeProfessionnelle"
                  icon={FileText}
                  isEditing={isEditing}
                  onChange={handleInputChange}
                />
                <InfoField
                  label="N° Fichier DCE"
                  value={tempData.numeroFichierDCE}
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

          <div style={{ gridColumn: "span 1" }}>
            <ProfileCard title="Adresse Légale" icon={MapPin}>
              <div style={styles.fieldsStack}>
                <InfoField
                  label="Adresse principale"
                  value={tempData.adresse}
                  name="adresse"
                  isEditing={isEditing}
                  onChange={handleInputChange}
                />
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "1rem",
                  }}
                >
                  <InfoField
                    label="N° Voie"
                    value={tempData.numeroVoie}
                    name="numeroVoie"
                    isEditing={isEditing}
                    onChange={handleInputChange}
                  />
                  <InfoField
                    label="Libellé Voie"
                    value={tempData.libelleVoie}
                    name="libelleVoie"
                    isEditing={isEditing}
                    onChange={handleInputChange}
                  />
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "1rem",
                  }}
                >
                  <InfoField
                    label="Code Postal"
                    value={tempData.codePostal}
                    name="codePostal"
                    isEditing={isEditing}
                    onChange={handleInputChange}
                  />
                  <InfoField
                    label="Localité"
                    value={tempData.localite}
                    name="localite"
                    isEditing={isEditing}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
            </ProfileCard>
          </div>
        </div>
      </div>
    </div>
  );
};

// CSS-in-JS minimaliste pour garantir le rendu sans erreurs
const styles = {
  container: {
    padding: "2rem",
    backgroundColor: "#f8fafc",
    minHeight: "100vh",
    width: "100%",
    boxSizing: "border-box",
  },
  wrapper: {
    width: "100%",
    margin: "0",
  },
  headerCard: {
    display: "flex",
    alignItems: "center",
    gap: "1.5rem",
    backgroundColor: "#ffffff",
    padding: "1.5rem",
    borderRadius: "12px",
    marginBottom: "2rem",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
  },
  avatarWrapper: { position: "relative" },
  avatarImg: {
    width: "80px",
    height: "80px",
    borderRadius: "50%",
    backgroundColor: "#e2e8f0",
  },
  avatarBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#0284c7",
    color: "#fff",
    borderRadius: "50%",
    padding: "4px",
  },
  userName: {
    fontSize: "1.5rem",
    fontWeight: "bold",
    margin: 0,
    color: "#0f172a",
  },
  userRole: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    color: "#475569",
    margin: "0.25rem 0",
  },
  userLocation: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    color: "#64748b",
    margin: 0,
  },
  gridContainer: {
    display: "grid",
    gridTemplateColumns: "2fr 1fr", // 👈 Changez "repeat(3, 1fr)" par "2fr 1fr"
    gap: "1.5rem",
    width: "100%",
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: "12px",
    padding: "1.5rem",
    marginBottom: "1.5rem",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "1rem",
    borderBottom: "1px solid #f1f5f9",
    paddingBottom: "0.75rem",
  },
  cardTitleGroup: { display: "flex", alignItems: "center", gap: "0.75rem" },
  cardIconBox: {
    backgroundColor: "#e0f2fe",
    color: "#0284c7",
    padding: "8px",
    borderRadius: "8px",
    display: "flex",
  },
  cardTitle: {
    fontSize: "1.1rem",
    fontWeight: "600",
    margin: 0,
    color: "#1e293b",
  },
  btnGroup: { display: "flex", gap: "0.5rem" },
  btnEdit: {
    display: "flex",
    alignItems: "center",
    gap: "0.25rem",
    backgroundColor: "#0284c7",
    color: "#fff",
    border: "none",
    padding: "0.5rem 0.75rem",
    borderRadius: "6px",
    cursor: "pointer",
  },
  btnSave: {
    display: "flex",
    alignItems: "center",
    gap: "0.25rem",
    backgroundColor: "#16a34a",
    color: "#fff",
    border: "none",
    padding: "0.5rem 0.75rem",
    borderRadius: "6px",
    cursor: "pointer",
  },
  btnCancel: {
    display: "flex",
    alignItems: "center",
    gap: "0.25rem",
    backgroundColor: "#64748b",
    color: "#fff",
    border: "none",
    padding: "0.5rem 0.75rem",
    borderRadius: "6px",
    cursor: "pointer",
  },
  fieldsGridTwoCols: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "1rem",
  },
  fieldsStack: { display: "flex", flexDirection: "column", gap: "1rem" },
  infoField: { display: "flex", gap: "0.75rem", alignItems: "flex-start" },
  fieldLabel: {
    fontSize: "0.8rem",
    color: "#64748b",
    margin: 0,
    fontWeight: "500",
  },
  fieldValue: {
    fontSize: "0.95rem",
    color: "#0f172a",
    margin: "0.25rem 0 0 0",
    fontWeight: "500",
  },
  fieldInput: {
    width: "100%",
    padding: "0.4rem 0.6rem",
    border: "1px solid #cbd5e1",
    borderRadius: "6px",
    marginTop: "0.25rem",
    fontSize: "0.9rem",
  },
};

export default Profile;
