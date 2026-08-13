import api from './api';

export const demandeService = {
  getMesDemandes: async () => {
    return await api.get('/api/operateurs/dossiers');
  },

  getDemandeDetail: async (numeroDfd) => {
    return await api.get(`/api/operateurs/dossiers/${numeroDfd}`);
  },

  creerDemande: async (demandeData) => {
    return await api.post('/api/operateurs/dossiers/brouillon', demandeData);
  },

  // ✏️ NOUVEAU : Modifier un brouillon
  modifierDemande: async (numeroDfd, demandeData) => {
    return await api.put(`/api/operateurs/dossiers/${numeroDfd}`, demandeData);
  },

  // 🗑️ NOUVEAU : Supprimer un brouillon
  supprimerDemande: async (numeroDfd) => {
    return await api.delete(`/api/operateurs/dossiers/${numeroDfd}`);
  },

  soumettreDemande: async (numeroDfd) => {
    return await api.put(`/api/operateurs/dossiers/${numeroDfd}/soumettre`);
  },

  // 📄 Téléchargement du fichier PDF
  telechargerPdf: async (numeroDfd) => {
    return await api.get(`/api/operateurs/dossiers/${numeroDfd}/pdf`, {
      responseType: 'blob'
    });
  }
};