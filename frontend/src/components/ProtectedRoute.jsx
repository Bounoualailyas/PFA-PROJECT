import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoute = () => {
  // 1. On vérifie si le token existe dans le sessionStorage
  const token = sessionStorage.getItem('accessToken');

  // 2. Si le token n'existe pas, on redirige l'utilisateur vers la page de login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // 3. Si le token existe, on affiche le composant enfant (la page protégée)
  return <Outlet />;
};

export default ProtectedRoute;