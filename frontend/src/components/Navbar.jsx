import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { User, FileText, Clock, LogOut, Building2 } from 'lucide-react';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const userEmail = sessionStorage.getItem('userEmail');

  const handleLogout = () => {
    sessionStorage.clear();
    window.location.replace('/login'); // Redirection vers la page de login
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav style={styles.navbar}>
      <div style={styles.brand}>
        <Building2 size={24} style={{ color: '#0284c7' }} />
        <span style={styles.brandText}>Espace Opérateur</span>
      </div>

      <div style={styles.navLinks}>
        <Link
          to="/profile"
          style={{
            ...styles.link,
            ...(isActive('/profile') ? styles.activeLink : {}),
          }}
        >
          <User size={18} /> Profil
        </Link>

        <Link
          to="/demandes"
          style={{
            ...styles.link,
            ...(isActive('/demandes') ? styles.activeLink : {}),
          }}
        >
          <FileText size={18} /> Mes Demandes
        </Link>

        {/* Nouveau lien vers la page Historique */}
        <Link
          to="/historique"
          style={{
            ...styles.link,
            ...(isActive('/historique') ? styles.activeLink : {}),
          }}
        >
          <Clock size={18} /> Historique
        </Link>
      </div>

      <div style={styles.userSection}>
        <span style={styles.userEmail}>{userEmail}</span>
        <button onClick={handleLogout} style={styles.btnLogout}>
          <LogOut size={16} /> Déconnexion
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

export default Navbar;