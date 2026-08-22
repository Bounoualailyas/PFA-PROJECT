import api from './api';

export const demandeService = {

  // ============================================================
  // MES DEMANDES
  // ============================================================
  getMesDemandes: async () => {
    return await api.get('/api/operateurs/dossiers');
  },

  // ============================================================
  // DETAIL D'UNE DEMANDE
  // ============================================================
  getDemandeDetail: async (numeroDfd) => {
    return await api.get(
      `/api/operateurs/dossiers/${numeroDfd}`
    );
  },

  // ============================================================
  // CREER UN BROUILLON
  // ============================================================
  creerDemande: async (demandeData) => {
    return await api.post(
      '/api/operateurs/dossiers/brouillon',
      demandeData
    );
  },

  // ============================================================
  // TELECHARGER UN DOCUMENT
  // ============================================================
  telechargerDocument: async (
    numeroDfd,
    documentId,
    emailOperateur
  ) => {

    return await api.get(
      `/api/operateurs/dossiers/${numeroDfd}/documents/${documentId}/download`,
      {
        params: {
          emailOperateur
        },
        responseType: 'blob'
      }
    );
  },

  // ============================================================
  // MODIFIER UNE DEMANDE
  // ============================================================
  modifierDemande: async (numeroDfd, demandeData) => {
    return await api.put(
      `/api/operateurs/dossiers/${numeroDfd}`,
      demandeData
    );
  },

  // ============================================================
  // SUPPRIMER
  // ============================================================
  supprimerDemande: async (numeroDfd) => {
    return await api.delete(
      `/api/operateurs/dossiers/${numeroDfd}`
    );
  },

  // ============================================================
  // SOUMETTRE
  // ============================================================
  soumettreDemande: async (numeroDfd) => {
    return await api.put(
      `/api/operateurs/dossiers/${numeroDfd}/soumettre`
    );
  },

  // ============================================================
  // TELECHARGER PDF
  // ============================================================
  telechargerPdf: async (numeroDfd) => {
    return await api.get(
      `/api/operateurs/dossiers/${numeroDfd}/pdf`,
      {
        responseType: 'blob'
      }
    );
  },

  // ============================================================
  // UPLOAD DOCUMENT
  // ============================================================
  uploadDocument: async (
    numeroDfd,
    file,
    typeDocument,
    description
  ) => {

    const formData = new FormData();

    formData.append('file', file);
    formData.append('typeDocument', typeDocument);

    if (description && description.trim() !== '') {
      formData.append(
        'description',
        description.trim()
      );
    }

    return await api.post(
      `/api/operateurs/dossiers/${numeroDfd}/documents/upload`,
      formData,
      {
        // 50 MB côté navigateur Axios
        maxContentLength: 50 * 1024 * 1024,
        maxBodyLength: 50 * 1024 * 1024
      }
    );
  }
};