import axios from "axios";

const API_URL = "http://localhost:8082";

export const adminService = {
  saveAgent: async (agentData) => {
    const response = await axios.post(`${API_URL}/admin/save-agent`, agentData, {
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.data;
  },

  saveSuperviseur: async (superviseurData) => {
    const response = await axios.post(`${API_URL}/admin/save-superviseur`, superviseurData, {
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.data;
  },
};