import api from "./api";

export const getOperateurProfile = (email) => {
  return api.get(`/api/Operateur/Profil/${encodeURIComponent(email)}`);
};

export const updateOperateurProfile = (email, data) => {
  return api.put(`/api/Operateur/ModifierProfil/${encodeURIComponent(email)}`, data);
};