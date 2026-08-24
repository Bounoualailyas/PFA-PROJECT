import api from "./api";

const API_URL = "/api/superviseur/dossiers";

const superviseurService = {

  // =========================================================
  // STATISTIQUES
  // =========================================================

  getStats: async () => {
    const response = await api.get(`${API_URL}/stats`);
    return response.data;
  },

  // Alias pour compatibilité avec SuperviseurStats.jsx
  getStatistiques: async () => {
    const response = await api.get(`${API_URL}/stats`);
    return response.data;
  },

  // =========================================================
  // CHARGE DES AGENTS
  // =========================================================

  getChargeAgents: async () => {
    const response = await api.get(
      `${API_URL}/charge-agents`
    );

    return response.data;
  },

  // =========================================================
  // EXPORT CSV
  // =========================================================

  exporterCsv: async () => {

    const response = await api.get(
      `${API_URL}/export/csv`,
      {
        responseType: "blob",
      }
    );

    const blob = new Blob(
      [response.data],
      {
        type: "text/csv;charset=utf-8;",
      }
    );

    const url =
      window.URL.createObjectURL(blob);

    const link =
      document.createElement("a");

    link.href = url;

    const date =
      new Date()
        .toISOString()
        .slice(0, 10);

    link.download =
      `demandes_franchise_${date}.csv`;

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    window.URL.revokeObjectURL(url);
  },

  // =========================================================
  // DEMANDES EN ATTENTE
  // =========================================================

  getDemandesEnAttente: async () => {

    const response =
      await api.get(
        `${API_URL}/en-attente`
      );

    return response.data;
  },

  // =========================================================
  // DEMANDES AFFECTEES
  // =========================================================

  getDemandesAffectees: async () => {

    const response =
      await api.get(
        `${API_URL}/affectees`
      );

    return response.data;
  },

  // =========================================================
  // TOUTES LES DEMANDES
  // =========================================================

  getToutesLesDemandes: async () => {

    const response =
      await api.get(API_URL);

    return response.data;
  },

  // =========================================================
  // DETAIL
  // =========================================================

  getDemandeByNumero: async (
    numeroDfd
  ) => {

    const response =
      await api.get(
        `${API_URL}/${encodeURIComponent(
          numeroDfd
        )}`
      );

    return response.data;
  },

  // =========================================================
  // AGENTS
  // =========================================================

  getAgents: async () => {

    const response =
      await api.get(
        `${API_URL}/agents`
      );

    return response.data;
  },

  // =========================================================
  // AFFECTER
  // =========================================================

  affecterAgent: async (
    numeroDfd,
    agentEmail
  ) => {

    const response =
      await api.put(
        `${API_URL}/${encodeURIComponent(
          numeroDfd
        )}/affecter`,
        null,
        {
          params: {
            agentEmail,
          },
        }
      );

    return response.data;
  },

  // =========================================================
  // REAFFECTER
  // =========================================================

  reaffecterAgent: async (
    numeroDfd,
    nouvelAgentEmail
  ) => {

    const response =
      await api.put(
        `${API_URL}/${encodeURIComponent(
          numeroDfd
        )}/reaffecter`,
        null,
        {
          params: {
            nouvelAgentEmail,
          },
        }
      );

    return response.data;
  },

  // =========================================================
  // REJETER
  // =========================================================

  rejeterDemande: async (
    numeroDfd,
    motif
  ) => {

    const response =
      await api.put(
        `${API_URL}/${encodeURIComponent(
          numeroDfd
        )}/rejeter`,
        null,
        {
          params: {
            motif,
          },
        }
      );

    return response.data;
  },

};

export default superviseurService;