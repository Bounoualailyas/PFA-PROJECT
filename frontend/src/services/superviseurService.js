// Importez votre instance 'api' personnalisée
import api from './api'; // Ajustez le chemin vers votre fichier api.js

const API_URL = "/api/superviseur/dossiers"; // baseURL est déjà http://localhost:8082

const superviseurService = {

  // =========================================================
  // STATISTIQUES & TABLEAU DE BORD
  // =========================================================

  /**
   * Récupère les données chiffrées du tableau de bord (nombre total, par état, etc.)
   */
  getStats: async () => {
    const response = await api.get(`${API_URL}/stats`);
    return response.data;
  },

  // =========================================================
  // EXPORTATION DE DONNÉES
  // =========================================================

  /**
   * Télécharge la liste complète des demandes au format CSV
   */
  exporterCsv: async () => {
    const response = await api.get(`${API_URL}/export/csv`, {
      responseType: 'blob' // Indispensable pour la gestion du téléchargement de fichier
    });

    // Déclenchement automatique du téléchargement dans le navigateur
    const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `demandes_franchise_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  // =========================================================
  // LISTES DE DEMANDES
  // =========================================================

  getDemandesEnAttente: async () => {
    const response = await api.get(`${API_URL}/en-attente`);
    return response.data;
  },

  getDemandesAffectees: async () => {
    const response = await api.get(`${API_URL}/affectees`);
    return response.data;
  },

  getToutesLesDemandes: async () => {
    const response = await api.get(API_URL);
    return response.data;
  },

  getDemandeByNumero: async (numeroDfd) => {
    const response = await api.get(`${API_URL}/${numeroDfd}`);
    return response.data;
  },

  // =========================================================
  // GESTION DES AGENTS & AFFECTATIONS
  // =========================================================

  getAgents: async () => {
    const response = await api.get(`${API_URL}/agents`);
    return response.data;
  },

  affecterAgent: async (numeroDfd, agentEmail) => {
    const response = await api.put(
      `${API_URL}/${numeroDfd}/affecter`,
      null,
      { params: { agentEmail } }
    );
    return response.data;
  },

  reaffecterAgent: async (numeroDfd, nouvelAgentEmail) => {
    const response = await api.put(
      `${API_URL}/${numeroDfd}/reaffecter`,
      null,
      { params: { nouvelAgentEmail } }
    );
    return response.data;
  },

  rejeterDemande: async (numeroDfd, motif) => {
    const response = await api.put(
      `${API_URL}/${numeroDfd}/rejeter`,
      null,
      { params: { motif } }
    );
    return response.data;
  }
};

export default superviseurService;