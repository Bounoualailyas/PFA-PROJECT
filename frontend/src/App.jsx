import React from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate
} from 'react-router-dom';

import Home from './pages/Home';
import Register from './pages/Register';
import Login from './pages/Login';
import LoginAgent from './pages/LoginAgent';
import LoginSuperviseur from './pages/LoginSuperviseur';
import ForgotPassword from './pages/ForgotPassword';

import AdminDashboard from './pages/Admin';

import OperateurLayout from './components/OperateurLayout';
import Profile from './pages/Profil';
import DemandeOperateur from './pages/DemandeOperateur';
import HistoriquePage from './pages/HistoriquePage';

import SuperviseurLayout from './components/SuperviseurLayout';
import SuperviseurDashboard from './pages/SuperviseurDashboard';
import ProfilSuperviseur from './pages/ProfilSuperviseur';
import HistoriqueSuperviseur from "./pages/HistoriqueSuperviseur";

// Importer le nouveau Layout Agent et les composants associés
import AgentLayout from './components/AgentLayout';
import ProfilAgent from './pages/ProfilAgent';
import AgentDashboard from './pages/AgentDashboard.jsx';
import AgentHistorique from './components/AgentHistorique';


function App() {
  return (
    <Router>
      <Routes>

        {/* Routes publiques */}
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/login-agent" element={<LoginAgent />} />
        <Route path="/login-superviseur" element={<LoginSuperviseur />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Administration */}
        <Route path="/admin" element={<AdminDashboard />} />

        {/* Espace Opérateur */}
        <Route element={<OperateurLayout />}>
          <Route path="/profile" element={<Profile />} />
          <Route path="/demandes" element={<DemandeOperateur />} />
          <Route path="/historique" element={<HistoriquePage />} />
        </Route>

        {/* Espace Superviseur */}
        <Route element={<SuperviseurLayout />}>

          <Route
            path="/superviseur/dashboard"
            element={<SuperviseurDashboard />}
          />

          <Route
            path="/superviseur/profil"
            element={<ProfilSuperviseur />}
          />

          <Route
            path="/superviseur/historique"
            element={<HistoriqueSuperviseur />}
          />


        </Route>

        {/* Espace Agent Douanier avec Layout dédié */}
                <Route element={<AgentLayout />}>
                  <Route
                    path="/agent/dashboard"
                    element={<AgentDashboard />}
                  />
                  <Route
                    path="/agent/historique"
                    element={<AgentHistorique />}
                  />
                  <Route
                    path="/profil-agent"
                    element={<ProfilAgent />}
                  />
                </Route>

        {/* Redirection par défaut */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </Router>
  );
}

export default App;