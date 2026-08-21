import api from './api';

const API_URL = '/api/agent/dossiers';

const agentService = {

  // ============================================================
  // DOSSIERS AFFECTÉS
  // ============================================================

  getDossiersAffectes: async () => {
    const response = await api.get(API_URL);
    return response.data;
  },

  // ============================================================
  // DETAIL DOSSIER
  // ============================================================

  getDossierByNumero: async (numeroDfd) => {
    const response = await api.get(
      `${API_URL}/${encodeURIComponent(numeroDfd)}`
    );
    return response.data;
  },

  // ============================================================
  // COMMENTAIRE
  // ============================================================

  enregistrerCommentaire: async (numeroDfd, commentaire) => {
    const response = await api.post(
      `${API_URL}/${encodeURIComponent(numeroDfd)}/commentaire`,
      {
        commentaire
      }
    );
    return response.data;
  },

  // ============================================================
  // DECISION
  // ============================================================

  statuerDemande: async (numeroDfd, decisionData) => {
    const response = await api.put(
      `${API_URL}/${encodeURIComponent(numeroDfd)}/decision`,
      decisionData
    );
    return response.data;
  },

  // ============================================================
  // HISTORIQUE
  // ============================================================

  getHistoriqueDossier: async (numeroDfd) => {
    const response = await api.get(
      `${API_URL}/${encodeURIComponent(numeroDfd)}/historique`
    );
    return response.data;
  },

  // ============================================================
  // DOCUMENT JSON
  // ============================================================

  telechargerDocument: async (numeroDfd, documentId) => {
    const response = await api.get(
      `${API_URL}/${encodeURIComponent(numeroDfd)}/documents/${documentId}/telecharger`
    );
    return response.data;
  },

  // ============================================================
  // DOCUMENT PDF / BINAIRE (BLOB)
  // ============================================================

  telechargerDocumentBlob: async (numeroDfd, documentId) => {
    const url = `${API_URL}/${encodeURIComponent(numeroDfd)}/documents/${documentId}/download`;

    console.log('📄 URL document:', url);

    const response = await api.get(url, {
      responseType: 'blob'
    });

    console.log('📄 Status:', response.status);
    console.log('📄 Content-Type:', response.headers?.['content-type']);
    console.log('📄 Taille:', response.data?.size);

    return response.data;
  }

};

export default agentService;