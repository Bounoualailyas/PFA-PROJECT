import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Register from './pages/Register';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import Profile from './pages/Profil';
import DemandeOperateur from './pages/DemandeOperateur';
import HistoriquePage from './pages/HistoriquePage'; // <-- Import de la page Historique
import OperateurLayout from './components/OperateurLayout';

function App() {
  return (
    <Router>
      <Routes>
        {/* Routes Publiques */}
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Espace Opérateur (Protégé avec le Layout / Navbar) */}
        <Route element={<OperateurLayout />}>
          <Route path="/profile" element={<Profile />} />
          <Route path="/demandes" element={<DemandeOperateur />} />
          <Route path="/historique" element={<HistoriquePage />} /> {/* <-- Nouvelle Route */}
        </Route>

        {/* Redirection par défaut */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}

export default App;