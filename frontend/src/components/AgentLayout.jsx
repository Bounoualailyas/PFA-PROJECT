import React from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  User,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  History
} from 'lucide-react';
import './AgentLayout.css';

const AgentLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const userEmail =
    sessionStorage.getItem('userEmail') ||
    localStorage.getItem('userEmail') ||
    'Agent Douanier';

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('userEmail');

    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('userEmail');

    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="agent-layout">

      {/* Navbar */}
      <nav className="agent-navbar">

        {/* Brand */}
        <div className="agent-brand">
          <ShieldCheck size={24} className="agent-brand-icon" />
          <span className="agent-brand-text">
            Espace Agent
          </span>
        </div>

        {/* Navigation */}
        <div className="agent-nav-links">
          <Link
            to="/agent/dashboard"
            className={`agent-nav-link ${
              isActive('/agent/dashboard') ? 'active' : ''
            }`}
          >
            <LayoutDashboard size={18} />
            Tableau de bord
          </Link>

          <Link
            to="/agent/historique"
            className={`agent-nav-link ${
              isActive('/agent/historique') ? 'active' : ''
            }`}
          >
            <History size={18} />
            Historique
          </Link>

          <Link
            to="/profil-agent"
            className={`agent-nav-link ${
              isActive('/profil-agent') ? 'active' : ''
            }`}
          >
            <User size={18} />
            Mon Profil
          </Link>
        </div>

        {/* User section */}
        <div className="agent-user-section">
          <span className="agent-user-email">
            {userEmail}
          </span>

          <button
            onClick={handleLogout}
            className="agent-btn-logout"
          >
            <LogOut size={16} />
            Déconnexion
          </button>
        </div>

      </nav>

      {/* Contenu */}
      <main className="agent-content">
        <Outlet />
      </main>

    </div>
  );
};

export default AgentLayout;