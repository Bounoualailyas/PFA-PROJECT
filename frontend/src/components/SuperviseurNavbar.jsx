import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  User,
  FileText,
  Clock,
  LogOut,
  ShieldCheck
} from 'lucide-react';

const SuperviseurNavbar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Récupérer l'email du superviseur
  const userEmail =
    sessionStorage.getItem('userEmail') ||
    localStorage.getItem('userEmail') ||
    'Superviseur';

  const handleLogout = () => {
    sessionStorage.clear();
    localStorage.clear();
    window.location.replace('/login-superviseur'); // Redirection vers la page de login superviseur
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav style={styles.navbar}>

      {/* Logo / Brand */}
      <div style={styles.brand}>
        <ShieldCheck
          size={24}
          style={{ color: '#0284c7' }}
        />

        <span style={styles.brandText}>
          Espace Superviseur
        </span>
      </div>

      {/* Navigation */}
      <div style={styles.navLinks}>

        {/* Dossiers & Affectations */}
        <Link
          to="/superviseur/dashboard"
          style={{
            ...styles.link,
            ...(isActive('/superviseur/dashboard')
              ? styles.activeLink
              : {}),
          }}
        >
          <FileText size={18} />
          Dossiers & Affectations
        </Link>

        {/* Profil */}
        <Link
          to="/superviseur/profil"
          style={{
            ...styles.link,
            ...(isActive('/superviseur/profil')
              ? styles.activeLink
              : {}),
          }}
        >
          <User size={18} />
          Profil
        </Link>


        {/* Historique */}
        <Link
          to="/superviseur/historique"
          style={{
            ...styles.link,
            ...(isActive('/superviseur/historique')
              ? styles.activeLink
              : {}),
          }}
        >
          <Clock size={18} />
          Historique
        </Link>

      </div>

      {/* User + Logout */}
      <div style={styles.userSection}>

        <span style={styles.userEmail}>
          {userEmail}
        </span>

        <button
          onClick={handleLogout}
          style={styles.btnLogout}
        >
          <LogOut size={16} />
          Déconnexion
        </button>

      </div>

    </nav>
  );
};

const styles = {
  navbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: '0.8rem 2rem',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
  },

  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },

  brandText: {
    fontSize: '1.1rem',
    fontWeight: 'bold',
    color: '#0f172a',
  },

  navLinks: {
    display: 'flex',
    gap: '1rem',
  },

  link: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    padding: '0.5rem 1rem',
    borderRadius: '6px',
    textDecoration: 'none',
    color: '#64748b',
    fontWeight: '500',
    transition: 'all 0.2s',
  },

  activeLink: {
    backgroundColor: '#e0f2fe',
    color: '#0284c7',
  },

  userSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },

  userEmail: {
    fontSize: '0.85rem',
    color: '#64748b',
    fontWeight: '500',
  },

  btnLogout: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.3rem',
    backgroundColor: '#ef4444',
    color: '#fff',
    border: 'none',
    padding: '0.4rem 0.8rem',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '0.85rem',
  },
};

export default SuperviseurNavbar;