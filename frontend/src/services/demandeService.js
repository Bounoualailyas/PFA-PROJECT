import api from './api';

export const demandeService = {

  getMesDemandes: async () => {
    return await api.get('/api/operateurs/dossiers');
  },

  getDemandeDetail: async (numeroDfd) => {
    return await api.get(
      `/api/operateurs/dossiers/${numeroDfd}`
    );
  },

  creerDemande: async (demandeData) => {
    return await api.post(
      '/api/operateurs/dossiers/brouillon',
      demandeData
    );
  },

  modifierDemande: async (numeroDfd, demandeData) => {
    return await api.put(
      `/api/operateurs/dossiers/${numeroDfd}`,
      demandeData
    );
  },

  supprimerDemande: async (numeroDfd) => {
    return await api.delete(
      `/api/operateurs/dossiers/${numeroDfd}`
    );
  },

  soumettreDemande: async (numeroDfd) => {
    return await api.put(
      `/api/operateurs/dossiers/${numeroDfd}/soumettre`
    );
  },

  telechargerPdf: async (numeroDfd) => {
    return await api.get(
      `/api/operateurs/dossiers/${numeroDfd}/pdf`,
      {
        responseType: 'blob'
      }
    );
  },

    uploadDocument: (numeroDfd, file, typeDocument, description) => {

      const formData = new FormData();

      formData.append('file', file);
      formData.append('typeDocument', typeDocument);

      if (description) {
        formData.append('description', description);
      }

      return api.post(
        `/api/operateurs/dossiers/${numeroDfd}/documents/upload`,
        formData
      );
    },
};