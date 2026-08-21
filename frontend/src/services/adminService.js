import api from "./api";

export const adminService = {

  saveAgent: async (agentData) => {
    const response = await api.post(
      "/admin/save-agent",
      agentData
    );

    return response.data;
  },

  saveSuperviseur: async (superviseurData) => {
    const response = await api.post(
      "/admin/save-superviseur",
      superviseurData
    );

    return response.data;
  },

};