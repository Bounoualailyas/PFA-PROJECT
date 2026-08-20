import React from "react";
import { useNavigate } from "react-router-dom";
import BackgroundImg from "../assets/bg-home.jpg";

function Home() {
  const navigate = useNavigate();

  return (
    <div style={styles.pageContainer}>
      {/* Container Principal avec Image de Fond & Coins Arrondis */}
      <div
        style={{ ...styles.heroCard, backgroundImage: `url(${BackgroundImg})` }}
      >
        <div style={styles.darkOverlay} />

        {/* Header / Navbar */}
        <header style={styles.header}>
          <div style={styles.logoBox}>
            <span style={styles.logoPort}>PORTNET</span>
          </div>
        </header>

        {/* Section Principale (Alignée à droite comme dans l'image) */}
        <div style={styles.mainContent}>
          <h1 style={styles.heroTitle}>Franchise Douanière</h1>

          <p style={styles.heroDescription}>
            Digitalisez vos procédures d'exonération et facilitez le
            dédouanement de vos marchandises grâce à notre plateforme sécurisée.
          </p>
        </div>

        {/* 3 Cartes Flottantes en Bas (Inspirées des blocs de l'image) */}
        <div style={styles.bottomCardsContainer}>
          {/* Espace Opérateur */}
          <div
            style={{ ...styles.card, ...styles.cardPrimary }}
            onClick={() => navigate("/login")}
          >
            <div style={styles.cardHeader}>
              <div style={styles.cardIconBox}>
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
              </div>
              {/* <span style={styles.badgeYellow}>USAGERS</span> */}
            </div>
            <h3 style={styles.cardTitle}>Espace Opérateur</h3>
            
          </div>

          {/* Espace Agent */}
          <div
            style={{ ...styles.card, ...styles.cardPrimary }} // 👈 Changé : cardPrimary au lieu de cardHighlight
            onClick={() => navigate("/login-agent")}
          >
            <div style={styles.cardHeader}>
              <div style={styles.cardIconBox}>
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                  <path d="m9 12 2 2 4-4"></path>
                </svg>
              </div>
              {/*   <span style={styles.badgeYellow}>DOUANE</span>{" "} */}
            </div>
            <h3 style={styles.cardTitle}>Espace Agent</h3>{" "}
          </div>

          {/* Espace Superviseur */}
          <div
            style={{ ...styles.card, ...styles.cardPrimary }}
            onClick={() => navigate("/login-superviseur")}
          >
            <div style={styles.cardHeader}>
              <div style={styles.cardIconBox}>
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                  <circle cx="8.5" cy="7" r="4"></circle>
                  <polyline points="17 11 19 13 23 9"></polyline>
                </svg>
              </div>
              {/* <span style={styles.badgeYellow}>ADMIN</span>{" "} */}
            </div>
            <h3 style={styles.cardTitle}>Espace Superviseur</h3>
          </div>
        </div>
      </div>
    </div>
  );
}

// Styles reproduisant fidèlement l'ambiance et la structure de l'image
const styles = {
  pageContainer: {
    minHeight: "100vh",
    backgroundColor: "#fbf0f0", // Fond global très sombre
    padding: "0px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxSizing: "border-box",
    fontFamily: '"Plus Jakarta Sans", "Inter", sans-serif',
  },
  heroCard: {
    width: "100vw", // 👈 Force la largeur sur 100% de la fenêtre
    minHeight: "100vh",
    borderRadius: "0px",
    backgroundSize: "cover",
    backgroundPosition: "center",
    position: "relative",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    padding: "40px 50px",
    boxSizing: "border-box",
    overflow: "hidden",
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
  },
  darkOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "hsla(0, 0%, 100%, 0.00)", // Filtre sombre pour ressortir le texte
    //backdropFilter: "blur(2px)",
    zIndex: 1,
  },
  header: {
    position: "relative",
    zIndex: 2,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logoBox: {
    fontSize: "26px",
    fontWeight: "900",
    letterSpacing: "-0.5px",
    display: "flex",
    alignItems: "center",
  },
  logoPort: { color: "#FFFFFF" },
  logoStar: { color: "#E53E3E", margin: "0 2px" },
  logoNet: { color: "#FFFFFF" },
  navLinks: {
    display: "flex",
    alignItems: "center",
  },
  mainContent: {
    position: "relative",
    zIndex: 2,
    alignSelf: "flex-end", // Aligné à droite exactement comme dans l'image
    maxWidth: "900px",
    marginTop: "40px",
    marginBottom: "40px",
    marginRight: "auto", // 👈 Aligne au centre horizontalement
    marginLeft: "auto", // 👈 Aligne au centre horizontalement
    textAlign: "center",
  },
  heroTitle: {
    fontSize: "3.8rem",
    fontWeight: "800",
    lineHeight: "1.05",
    color: "#FFFFFF",
    margin: "0 0 20px 0",
    letterSpacing: "-1.5px",
  },
  heroDescription: {
    fontSize: "1.05rem",
    color: "rgba(255, 255, 255, 0.8)",
    lineHeight: "1.6",
    margin: 0,
  },
  bottomCardsContainer: {
    position: "relative",
    zIndex: 2,
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "20px",
    marginTop: "20px",  
  },
  card: {
    borderRadius: "14px", // 👈 Coin moins arrondi pour un vrai look rectangle
    padding: "30px 20px", // 👈 Ajustement du rembourrage
    cursor: "pointer",
    transition: "all 0.3s ease",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center", // 👈 Centre verticalement
    alignItems: "center",     // 👈 Centre horizontalement
    minHeight: "140px",
  },
  cardPrimary: {
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    backdropFilter: "blur(16px)",
    border: "1px solid rgba(255, 255, 255, 0.18)",
    color: "#FFFFFF",
  },
  cardHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center", // 👈 Centre l'icône et le badge au milieu
    gap: "10px",              // 👈 Espace régulier entre l'icône et le badge
    marginBottom: "12px",
  },
  cardIconBox: {
    width: "40px",
    height: "40px",
    borderRadius: "12px",
    backgroundColor: "#F3B312",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "rgb(5, 4, 1)",
  },
  cardTitle: {
    fontSize: "1.25rem",
    fontWeight: "700",
    margin: 0,
    textAlign: "center", 
  },
};

export default Home;
