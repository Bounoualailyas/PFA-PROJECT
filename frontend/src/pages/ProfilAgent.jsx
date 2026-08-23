import React, { useState, useEffect } from "react";
import {
  User,
  Building2,
  MapPin,
  Mail,
  Phone,
  Lock,
  Briefcase,
  IdCard,
} from "lucide-react";
import { getAgentProfile } from "../services/profileAgentService";

const ProfileCard = ({ title, icon: Icon, children }) => (
  <div style={styles.card}>
    <div style={styles.cardHeader}>
      <div style={styles.cardTitleGroup}>
        <div style={styles.cardIconBox}>
          <Icon size={22} />
        </div>
        <h2 style={styles.cardTitle}>{title}</h2>
      </div>
    </div>
    {children}
  </div>
);

const InfoField = ({ label, value, icon: Icon }) => (
  <div style={styles.infoField}>
    {Icon && <Icon size={20} style={{ color: "#94a3b8", marginTop: "2px" }} />}
    <div style={{ flex: 1 }}>
      <p style={styles.fieldLabel}>{label}</p>
      <p style={styles.fieldValue}>{value || "Non renseigné"}</p>
    </div>
  </div>
);

const ProfilAgent = () => {
  const userEmail = sessionStorage.getItem("userEmail");

  const [isLoading, setIsLoading] = useState(true);
  const [profileData, setProfileData] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const token = sessionStorage.getItem("accessToken");

    if (!token) {
      window.location.replace("/login-agent");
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
        const response = await getAgentProfile(userEmail);
        setProfileData(response.data);
      } catch (error) {
        console.error("Erreur lors de la récupération du profil agent:", error);
        setErrorMessage(
          "Impossible de charger le profil agent. Vérifiez la connexion backend.",
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [userEmail]);

  if (isLoading) {
    return (
      <div style={{ padding: "3rem", textAlign: "center", color: "#64748b" }}>
        Chargement du profil agent...
      </div>
    );
  }

  if (errorMessage || !profileData) {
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
              src={`https://api.dicebear.com/8.x/notionists/svg?seed=${profileData.prenom || "Agent"}`}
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
              <Briefcase size={18} style={{ color: "#0284c7" }} />
              Agent
            </p>
            <p style={styles.userLocation}>
              <Building2 size={16} style={{ color: "#94a3b8" }} />
              {profileData.bureauRattachement || "Bureau non spécifié"}
            </p>
          </div>
        </div>

        {/* CONTENU EN GRILLE */}
        <div style={styles.gridContainer}>
          <div style={{ gridColumn: "span 2" }}>
            {/* SECTION 1 : INFORMATIONS PERSONNELLES */}
            <ProfileCard title="Informations Personnelles" icon={User}>
              <div style={styles.fieldsGridTwoCols}>
                <InfoField label="Nom" value={profileData.nom} icon={User} />
                <InfoField
                  label="Prénom"
                  value={profileData.prenom}
                  icon={User}
                />
                <InfoField
                  label="Email"
                  value={profileData.email}
                  icon={Mail}
                />
                <InfoField label="Mot de passe" value="••••••••" icon={Lock} />
                <InfoField
                  label="Téléphone Fixe"
                  value={profileData.telephoneFixe}
                  icon={Phone}
                />
                <InfoField
                  label="Téléphone Mobile"
                  value={profileData.telephoneMobile}
                  icon={Phone}
                />
              </div>
            </ProfileCard>
          </div>

          <div style={{ gridColumn: "span 1" }}>
            {/* SECTION 2 : AFFECTATION & ADRESSE */}
            <ProfileCard title="Affectation & Identification" icon={MapPin}>
              <div style={styles.fieldsStack}>
                <InfoField
                  label="Matricule"
                  value={profileData.matricule}
                  icon={IdCard}
                />
                <InfoField
                  label="Bureau de rattachement"
                  value={profileData.bureauRattachement}
                  icon={Building2}
                />
                <InfoField
                  label="Adresse principale"
                  value={profileData.adresse}
                  icon={MapPin}
                />
              </div>
            </ProfileCard>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: "2rem",
    backgroundColor: "#f8fafc",
    minHeight: "100vh",
    width: "100%",
    boxSizing: "border-box",
  },
  wrapper: { width: "100%", margin: "0" },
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
    gridTemplateColumns: "2fr 1fr",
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
};

export default ProfilAgent;
