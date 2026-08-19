import api from './api';

export const authService = {
  startRegister: async (data) => {
    const response = await api.post('/auth-operateur/start_register', data);
    return response.data;
  },

  confirmRegister: async (code, formData) => {
    // Utilise les params de requête (?code=...) comme attendu par ton @RequestParam String code
    const response = await api.post(`/auth-operateur/confirm_register?code=${code}`, formData);
    return response.data;
  },

  startLogin: async (credentials) => {
    const response = await api.post('/auth-operateur/start_login', credentials);
    return response.data;
  },

  confirmLogin: async (otpData) => {
    const response = await api.post('/auth-operateur/confirm_login', otpData);
    return response.data;
  },
  startForgotPassword: async (email, faceDescriptor) => {
    const response = await api.post('/auth-operateur/forgot-password/start', { faceDescriptor }, { params: { email } });
    return response.data;
  },

  resetPassword: async (email, code, newPassword) => {
    const response = await api.post('/auth-operateur/forgot-password/reset', null, {
      params: { email, code, newPassword }
    });
    return response.data;
  },

};