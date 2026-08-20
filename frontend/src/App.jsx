import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Register from './pages/Register';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import Profile from './pages/Profil';
import DemandeOperateur from './pages/DemandeOperateur';
import OperateurLayout from './components/OperateurLayout';
import Admin from "./pages/Admin";
import AdminDashboard from './pages/Admin';
import LoginAgent from './pages/LoginAgent';
import LoginSuperviseur from './pages/LoginSuperviseur';
import Home from './pages/Home';
import HistoriquePage from './pages/HistoriquePage'; 
import ProfilSuperviseur from './pages/ProfilSuperviseur';

function App() {
  return (
    <Router>
      <Routes>
        {/* Routes Publiques */}
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/login-agent" element={<LoginAgent />} />
        <Route path="/login-superviseur" element={<LoginSuperviseur />} />
        <Route path="/" element={<Home />} />
        <Route path="/profil-superviseur" element={<ProfilSuperviseur />} />
        

        {/* Espace Opérateur (Protégé avec la Navbar) */}
        <Route element={<OperateurLayout />}>
          <Route path="/profile" element={<Profile />} />
          <Route path="/demandes" element={<DemandeOperateur />} />
          <Route path="/historique" element={<HistoriquePage />} />
        </Route>

        {/* Redirection par défaut */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;