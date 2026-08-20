import api from "./api";

export const getSuperviseurProfile = (email) => {
  return api.get(`/api/Superviseur/Profil/${encodeURIComponent(email)}`);
};

