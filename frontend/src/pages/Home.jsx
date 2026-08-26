import React from "react";
import { useNavigate } from "react-router-dom";

import {
  User,
  ShieldCheck,
  Users,
  ArrowRight,
} from "lucide-react";

import BackgroundVideo from "../assets/abdo.mp4";
import PortnetLogo from "../assets/chat.png";

function Home() {
  const navigate = useNavigate();

  const handleNavigation = (path) => {
    navigate(path);
  };

  return (
    <div style={styles.pageContainer}>
      <div style={styles.heroCard}>

        {/* =====================================================
            VIDÉO BACKGROUND
        ====================================================== */}
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          style={styles.backgroundVideo}
        >
          <source src={BackgroundVideo} type="video/mp4" />
          Votre navigateur ne supporte pas la lecture vidéo.
        </video>

        {/* =====================================================
            OVERLAYS
        ====================================================== */}
        <div style={styles.videoOverlay} />
        <div style={styles.gradientOverlay} />

        {/* =====================================================
            CONTENU PRINCIPAL
        ====================================================== */}
        <div style={styles.content}>

          {/* =================================================
              HEADER
          ================================================== */}
          <header style={styles.header}>

            {/* Logo PORTNET */}
            <div style={styles.logoContainer}>
              <img
                src={PortnetLogo}
                alt="PORTNET"
                style={styles.logoImage}
              />
            </div>

            {/* Badge plateforme */}
            <div style={styles.headerBadge}>
              <span style={styles.headerBadgeDot} />

              <span>
                PLATEFORME SÉCURISÉE
              </span>
            </div>

          </header>

          {/* =================================================
              HERO
          ================================================== */}
          <main style={styles.mainContent}>

            <div style={styles.heroBadge}>
              <span style={styles.heroBadgeLine} />

              <span>
                ESPACE DIGITAL
              </span>

              <span style={styles.heroBadgeLine} />
            </div>

            <h1 style={styles.heroTitle}>
              Franchise
              <span style={styles.heroTitleAccent}>
                {" "}Douanière
              </span>
            </h1>

            <p style={styles.heroDescription}>
              Digitalisez vos procédures d'exonération et facilitez
              le dédouanement de vos marchandises grâce à une plateforme
              moderne, sécurisée et entièrement digitalisée.
            </p>

          </main>

          {/* =================================================
              ESPACES UTILISATEURS
          ================================================== */}
          <section style={styles.spacesSection}>

            {/* Titre */}
            <div style={styles.sectionHeader}>
              <div>

                <span style={styles.sectionEyebrow}>
                  ACCÈS À LA PLATEFORME
                </span>

                <h2 style={styles.sectionTitle}>
                  Choisissez votre espace
                </h2>

              </div>
            </div>

            {/* =================================================
                CARTES
            ================================================== */}
            <div style={styles.cardsContainer}>

              {/* =================================================
                  ESPACE OPÉRATEUR
              ================================================== */}
              <div
                style={{
                  ...styles.card,
                  ...styles.operatorCard,
                }}
                onClick={() =>
                  handleNavigation("/login")
                }
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform =
                    "translateY(-8px)";

                  e.currentTarget.style.background =
                    "linear-gradient(145deg, rgba(255,255,255,0.22), rgba(255,255,255,0.08))";

                  e.currentTarget.style.borderColor =
                    "rgba(245,183,25,0.65)";

                  e.currentTarget.style.boxShadow =
                    "0 25px 55px rgba(0,0,0,0.35)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform =
                    "translateY(0)";

                  e.currentTarget.style.background =
                    "linear-gradient(145deg, rgba(255,255,255,0.15), rgba(255,255,255,0.055))";

                  e.currentTarget.style.borderColor =
                    "rgba(255,255,255,0.20)";

                  e.currentTarget.style.boxShadow =
                    "0 15px 40px rgba(0,0,0,0.22)";
                }}
              >

                <div style={styles.cardTop}>

                  <div style={styles.iconWrapper}>
                    <User
                      size={23}
                      strokeWidth={2}
                    />
                  </div>

                  <span style={styles.cardNumber}>
                    01
                  </span>

                </div>

                <div style={styles.cardContent}>

                  <span style={styles.cardLabel}>
                    USAGERS
                  </span>

                  <h3 style={styles.cardTitle}>
                    Espace Opérateur
                  </h3>

                  <p style={styles.cardDescription}>
                    Déposez et suivez vos demandes de franchise
                    douanière en toute simplicité.
                  </p>

                </div>

                <div style={styles.cardFooter}>

                  <span>
                    Accéder à l'espace
                  </span>

                  <div style={styles.arrowCircle}>
                    <ArrowRight
                      size={16}
                      strokeWidth={2}
                    />
                  </div>

                </div>

              </div>

              {/* =================================================
                  ESPACE AGENT
              ================================================== */}
              <div
                style={{
                  ...styles.card,
                  ...styles.agentCard,
                }}
                onClick={() =>
                  handleNavigation("/login-agent")
                }
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform =
                    "translateY(-8px)";

                  e.currentTarget.style.background =
                    "linear-gradient(145deg, rgba(255,255,255,0.22), rgba(255,255,255,0.08))";

                  e.currentTarget.style.borderColor =
                    "rgba(245,183,25,0.65)";

                  e.currentTarget.style.boxShadow =
                    "0 25px 55px rgba(0,0,0,0.35)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform =
                    "translateY(0)";

                  e.currentTarget.style.background =
                    "linear-gradient(145deg, rgba(255,255,255,0.15), rgba(255,255,255,0.055))";

                  e.currentTarget.style.borderColor =
                    "rgba(255,255,255,0.20)";

                  e.currentTarget.style.boxShadow =
                    "0 15px 40px rgba(0,0,0,0.22)";
                }}
              >

                <div style={styles.cardTop}>

                  <div style={styles.iconWrapper}>
                    <ShieldCheck
                      size={23}
                      strokeWidth={2}
                    />
                  </div>

                  <span style={styles.cardNumber}>
                    02
                  </span>

                </div>

                <div style={styles.cardContent}>

                  <span style={styles.cardLabel}>
                    DOUANE
                  </span>

                  <h3 style={styles.cardTitle}>
                    Espace Agent
                  </h3>

                  <p style={styles.cardDescription}>
                    Traitez les dossiers qui vous sont affectés
                    et assurez leur suivi.
                  </p>

                </div>

                <div style={styles.cardFooter}>

                  <span>
                    Accéder à l'espace
                  </span>

                  <div style={styles.arrowCircle}>
                    <ArrowRight
                      size={16}
                      strokeWidth={2}
                    />
                  </div>

                </div>

              </div>

              {/* =================================================
                  ESPACE SUPERVISEUR
              ================================================== */}
              <div
                style={{
                  ...styles.card,
                  ...styles.supervisorCard,
                }}
                onClick={() =>
                  handleNavigation("/login-superviseur")
                }
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform =
                    "translateY(-8px)";

                  e.currentTarget.style.background =
                    "linear-gradient(145deg, rgba(255,255,255,0.22), rgba(255,255,255,0.08))";

                  e.currentTarget.style.borderColor =
                    "rgba(245,183,25,0.65)";

                  e.currentTarget.style.boxShadow =
                    "0 25px 55px rgba(0,0,0,0.35)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform =
                    "translateY(0)";

                  e.currentTarget.style.background =
                    "linear-gradient(145deg, rgba(255,255,255,0.15), rgba(255,255,255,0.055))";

                  e.currentTarget.style.borderColor =
                    "rgba(255,255,255,0.20)";

                  e.currentTarget.style.boxShadow =
                    "0 15px 40px rgba(0,0,0,0.22)";
                }}
              >

                <div style={styles.cardTop}>

                  <div style={styles.iconWrapper}>
                    <Users
                      size={23}
                      strokeWidth={2}
                    />
                  </div>

                  <span style={styles.cardNumber}>
                    03
                  </span>

                </div>

                <div style={styles.cardContent}>

                  <span style={styles.cardLabel}>
                    ADMINISTRATION
                  </span>

                  <h3 style={styles.cardTitle}>
                    Espace Superviseur
                  </h3>

                  <p style={styles.cardDescription}>
                    Gérez les affectations, contrôlez les dossiers
                    et suivez l'activité des agents.
                  </p>

                </div>

                <div style={styles.cardFooter}>

                  <span>
                    Accéder à l'espace
                  </span>

                  <div style={styles.arrowCircle}>
                    <ArrowRight
                      size={16}
                      strokeWidth={2}
                    />
                  </div>

                </div>

              </div>

            </div>
          </section>

          {/* =================================================
              FOOTER
          ================================================== */}
          <footer style={styles.footer}>

            <div style={styles.footerLine} />

            <div style={styles.footerContent}>

              <span>
                PORTNET
              </span>

              <span style={styles.footerSeparator}>
                •
              </span>

              <span>
                Guichet Unique National
              </span>

              <span style={styles.footerSeparator}>
                •
              </span>

              <span>
                Procédures du Commerce Extérieur
              </span>

            </div>

          </footer>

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

  pageContainer: {
    width: "100%",
    height: "100vh",
    minHeight: "100vh",
    margin: 0,
    padding: 0,
    overflow: "hidden",

    backgroundColor: "#06152F",

    fontFamily:
      '"Inter", "Segoe UI", Arial, sans-serif',
  },

  heroCard: {
    position: "relative",

    width: "100%",
    height: "100vh",
    minHeight: "100vh",

    overflow: "hidden",

    backgroundColor: "#06152F",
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
    objectPosition: "center center",

    zIndex: 0,

    transform: "scale(1.02)",
  },

  /* Overlay léger */
  videoOverlay: {
    position: "absolute",

    top: 0,
    left: 0,
    right: 0,
    bottom: 0,

    zIndex: 1,

    //background:
      //"linear-gradient(90deg, rgba(3,15,39,0.72) 0%, rgba(4,20,48,0.42) 45%, rgba(4,17,40,0.62) 100%)",
  },

  /* Dégradé inférieur */
  gradientOverlay: {
    position: "absolute",

    top: 0,
    left: 0,
    right: 0,
    bottom: 0,

    zIndex: 2,

    background:
      "linear-gradient(180deg, rgba(3,13,34,0.55) 0%, rgba(3,16,39,0.08) 40%, rgba(3,12,30,0.82) 100%)",

    pointerEvents: "none",
  },

  /* ============================================================
     CONTENU
  ============================================================ */

  content: {
    position: "relative",

    zIndex: 5,

    width: "100%",
    height: "100%",
    minHeight: "100vh",

    padding: "28px 55px 25px",

    boxSizing: "border-box",

    display: "flex",
    flexDirection: "column",
  },

  /* ============================================================
     HEADER
  ============================================================ */

  header: {
    width: "100%",

    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",

    flexShrink: 0,
  },

  logoContainer: {
    position: "relative",

    display: "flex",
    alignItems: "flex-start",

    padding: "5px 0",
  },

  logoImage: {
    width: "350px",
    maxWidth: "38vw",

    height: "auto",

    objectFit: "contain",
    objectPosition: "left center",

    display: "block",

    filter:
      "drop-shadow(0 8px 18px rgba(0,0,0,0.40))",
  },

  /* ============================================================
     BADGE HEADER
  ============================================================ */

  headerBadge: {
    display: "flex",
    alignItems: "center",

    gap: "9px",

    padding: "10px 17px",

    marginTop: "5px",

    borderRadius: "30px",

    background:
      "rgba(8,25,54,0.48)",

    border:
      "1px solid rgba(255,255,255,0.20)",

    boxShadow:
      "0 8px 25px rgba(0,0,0,0.20)",

    backdropFilter: "blur(14px)",
    WebkitBackdropFilter: "blur(14px)",

    color:
      "rgba(255,255,255,0.88)",

    fontSize: "9px",

    fontWeight: "700",

    letterSpacing: "1.4px",
  },

  headerBadgeDot: {
    width: "8px",
    height: "8px",

    borderRadius: "50%",

    backgroundColor: "#F5B719",

    boxShadow:
      "0 0 0 4px rgba(245,183,25,0.12), 0 0 15px rgba(245,183,25,0.70)",
  },

  /* ============================================================
     HERO
  ============================================================ */

  mainContent: {
    width: "100%",

    maxWidth: "1000px",

    margin:
      "auto auto 28px",

    alignSelf: "center",

    textAlign: "center",

    flexShrink: 1,
  },

  heroBadge: {
    display: "inline-flex",

    alignItems: "center",
    justifyContent: "center",

    gap: "13px",

    marginBottom: "15px",

    padding: "7px 16px",

    borderRadius: "30px",

    background:
      "rgba(245,183,25,0.08)",

    border:
      "1px solid rgba(245,183,25,0.28)",

    color: "#F5B719",

    fontSize: "9px",

    fontWeight: "800",

    letterSpacing: "2.8px",
  },

  heroBadgeLine: {
    width: "24px",

    height: "1px",

    background:
      "rgba(245,183,25,0.65)",
  },

  heroTitle: {
    margin: 0,

    color: "#FFFFFF",

    fontSize:
      "clamp(2.8rem, 5.2vw, 5rem)",

    fontWeight: "800",

    lineHeight: "0.98",

    letterSpacing: "-3px",

    textShadow:
      "0 10px 30px rgba(0,0,0,0.35)",
  },

  heroTitleAccent: {
    color: "#F5B719",

    textShadow:
      "0 5px 20px rgba(245,183,25,0.15)",
  },

  heroDescription: {
    maxWidth: "720px",

    margin: "18px auto 0",

    color:
      "rgba(255,255,255,0.78)",

    fontSize: "13px",

    lineHeight: "1.7",

    fontWeight: "400",

    letterSpacing: "0.1px",
  },

  /* ============================================================
     SECTION
  ============================================================ */

  spacesSection: {
    width: "100%",

    flexShrink: 0,
  },

  sectionHeader: {
    display: "flex",

    justifyContent: "center",
    alignItems: "center",

    marginBottom: "12px",
  },

  sectionEyebrow: {
    display: "block",

    textAlign: "center",

    marginBottom: "4px",

    color:
      "rgba(255,255,255,0.48)",

    fontSize: "8px",

    fontWeight: "800",

    letterSpacing: "2.5px",
  },

  sectionTitle: {
    margin: 0,

    color: "#FFFFFF",

    fontSize: "18px",

    fontWeight: "700",

    textAlign: "center",

    letterSpacing: "-0.3px",
  },

  /* ============================================================
     CARDS CONTAINER
  ============================================================ */

  cardsContainer: {
    width: "100%",

    display: "grid",

    gridTemplateColumns:
      "repeat(3, minmax(0, 1fr))",

    gap: "15px",
  },

  /* ============================================================
     CARD
  ============================================================ */

  card: {
    position: "relative",

    minHeight: "175px",

    padding: "18px 20px",

    boxSizing: "border-box",

    borderRadius: "18px",

    display: "flex",

    flexDirection: "column",

    cursor: "pointer",

    background:
      "linear-gradient(145deg, rgba(255,255,255,0.15), rgba(255,255,255,0.055))",

    border:
      "1px solid rgba(255,255,255,0.20)",

    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",

    boxShadow:
      "0 15px 40px rgba(0,0,0,0.22)",

    transition:
      "transform 0.30s ease, background 0.30s ease, border 0.30s ease, box-shadow 0.30s ease",

    color: "#FFFFFF",

    overflow: "hidden",
  },

  operatorCard: {},

  agentCard: {},

  supervisorCard: {},

  /* ============================================================
     CARD TOP
  ============================================================ */

  cardTop: {
    width: "100%",

    display: "flex",

    alignItems: "center",

    justifyContent: "space-between",
  },

  iconWrapper: {
    width: "44px",
    height: "44px",

    borderRadius: "13px",

    display: "flex",

    alignItems: "center",

    justifyContent: "center",

    background:
      "linear-gradient(135deg, #F7C62D, #E7A900)",

    color: "#101010",

    boxShadow:
      "0 8px 20px rgba(245,183,25,0.28)",
  },

  cardNumber: {
    fontSize: "11px",

    fontWeight: "800",

    letterSpacing: "1.5px",

    color:
      "rgba(255,255,255,0.27)",
  },

  /* ============================================================
     CARD CONTENT
  ============================================================ */

  cardContent: {
    flex: 1,

    marginTop: "11px",
  },

  cardLabel: {
    display: "block",

    marginBottom: "4px",

    color: "#F5B719",

    fontSize: "8px",

    fontWeight: "800",

    letterSpacing: "1.8px",
  },

  cardTitle: {
    margin: 0,

    color: "#FFFFFF",

    fontSize: "18px",

    fontWeight: "750",

    lineHeight: "1.2",

    letterSpacing: "-0.4px",
  },

  cardDescription: {
    margin: "7px 0 0",

    color:
      "rgba(255,255,255,0.60)",

    fontSize: "10.5px",

    lineHeight: "1.5",
  },

  /* ============================================================
     CARD FOOTER
  ============================================================ */

  cardFooter: {
    width: "100%",

    display: "flex",

    alignItems: "center",

    justifyContent: "space-between",

    paddingTop: "10px",

    marginTop: "10px",

    borderTop:
      "1px solid rgba(255,255,255,0.10)",

    color:
      "rgba(255,255,255,0.78)",

    fontSize: "9px",

    fontWeight: "700",
  },

  arrowCircle: {
    width: "27px",
    height: "27px",

    borderRadius: "50%",

    display: "flex",

    alignItems: "center",

    justifyContent: "center",

    background:
      "rgba(245,183,25,0.12)",

    border:
      "1px solid rgba(245,183,25,0.30)",

    color: "#F5B719",

    transition:
      "all 0.25s ease",
  },

  /* ============================================================
     FOOTER
  ============================================================ */

  footer: {
    width: "100%",

    marginTop: "15px",

    flexShrink: 0,
  },

  footerLine: {
    width: "100%",

    height: "1px",

    background:
      "linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent)",
  },

  footerContent: {
    display: "flex",

    alignItems: "center",

    justifyContent: "center",

    flexWrap: "wrap",

    gap: "8px",

    paddingTop: "9px",

    color:
      "rgba(255,255,255,0.38)",

    fontSize: "7px",

    fontWeight: "600",

    letterSpacing: "0.8px",

    textTransform: "uppercase",
  },


};

export default Home;