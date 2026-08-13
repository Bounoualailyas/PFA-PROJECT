import api from './api';

export const demandeService = {
  getMesDemandes: async () => {
    const response = await api.get('/api/operateurs/dossiers');
    return response;
  },

  getDemandeDetail: async (numeroDfd) => {
    const response = await api.get(`/api/operateurs/dossiers/${numeroDfd}`);
    return response;
  },

  creerDemande: async (demandeData) => {
    const response = await api.post('/api/operateurs/dossiers/brouillon', demandeData);
    return response;
  },

  soumettreDemande: async (numeroDfd) => {
    const response = await api.put(`/api/operateurs/dossiers/${numeroDfd}/soumettre`);
    return response;
  },

  // 📄 Téléchargement du fichier PDF
  telechargerPdf: async (numeroDfd) => {
    const response = await api.get(`/api/operateurs/dossiers/${numeroDfd}/pdf`, {
      responseType: 'blob' // Important pour gérer les données binaires
    });
    return response;
  }
};