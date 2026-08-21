import api from './api';

const API_URL = '/api/agent/dossiers';

const agentService = {
  getDossiersAffectes: async () => {
    const response = await api.get(API_URL);
    return response.data;
  },

  getDossierByNumero: async (numeroDfd) => {
    const response = await api.get(`${API_URL}/${numeroDfd}`);
    return response.data;
  },

  enregistrerCommentaire: async (numeroDfd, commentaire) => {
    const response = await api.post(`${API_URL}/${numeroDfd}/commentaire`, {
      commentaire: commentaire
    });
    return response.data;
  },

  statuerDemande: async (numeroDfd, decisionData) => {
    const response = await api.put(`${API_URL}/${numeroDfd}/decision`, decisionData);
    return response.data;
  },
  getHistoriqueDossier: async (numeroDfd) => {
    const response = await api.get(`${API_URL}/${numeroDfd}/historique`);
    return response.data;
  }
};

export default agentService;