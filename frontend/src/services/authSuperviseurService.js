import axios from "axios";

const API_URL = "http://localhost:8082";

export const authSuperviseurService = {

  startLogin: async (credentials) => {
    const response = await axios.post(`${API_URL}/auth-superviseur/start_login`, credentials);
    return response.data;
  },

  confirmLogin: async (otpData) => {
    const response = await axios.post(`${API_URL}/auth-superviseur/confirm_login`, otpData);
    return response.data;
  },

};