import api from "./api";

export const getAgentProfile = (email) => {
  return api.get(`/api/Agent/Profil/${encodeURIComponent(email)}`);
};

export const getTousLesAgents = () => {
  return api.get(`/api/Agent`);
};
