import axios from 'axios';

// Ton port Spring Boot (ex: 8085) et ton@RequestMapping("/auth")
const API_URL = 'http://localhost:8081/auth'; 

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, // Obligatoire pour les cookies
  headers: { 'Content-Type': 'application/json' },
});

export const authService = {
  startRegister: async (data) => {
    const response = await api.post('/start_register', data);
    return response.data;
  },

  confirmRegister: async (code, formData) => {
    // Utilise les params de requête (?code=...) comme attendu par ton @RequestParam String code
    const response = await api.post(`/confirm_register?code=${code}`, formData);
    return response.data;
  },

  startLogin: async (credentials) => {
    const response = await api.post('/start_login', credentials);
    return response.data;
  },

  confirmLogin: async (otpData) => {
    const response = await api.post('/confirm_login', otpData);
    return response.data;
  },
  startForgotPassword: async (email, faceDescriptor) => {
    const response = await api.post('/forgot-password/start', { faceDescriptor }, { params: { email } });
    return response.data;
  },

  resetPassword: async (email, code, newPassword) => {
    const response = await api.post('/forgot-password/reset', null, {
      params: { email, code, newPassword }
    });
    return response.data;
  },
};