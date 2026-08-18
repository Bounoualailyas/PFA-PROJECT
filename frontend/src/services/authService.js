import api from './api';

export const authService = {
  startRegister: async (data) => {
    const response = await api.post('/auth/start_register', data);
    return response.data;
  },

  confirmRegister: async (code, formData) => {
    const response = await api.post(`/auth/confirm_register?code=${code}`, formData);
    return response.data;
  },

  startLogin: async (credentials) => {
    const response = await api.post('/auth/start_login', credentials);
    return response.data;
  },

  // 🛠️ CORRECTION : Enregistrement automatique du Token et du userId dans sessionStorage
  confirmLogin: async (otpData) => {
    const response = await api.post('/auth/confirm_login', otpData);
    const data = response.data;

    // Récupération dynamique selon la structure de réponse du backend
    const token = data.accessToken || data.token;
    const userId = data.userId || data.id || (data.user && data.user.id);

    if (token) {
      sessionStorage.setItem('accessToken', token);
    }

    if (userId) {
      sessionStorage.setItem('userId', userId);
    }

    return data;
  },

  startForgotPassword: async (email, faceDescriptor) => {
    const response = await api.post('/auth/forgot-password/start', { faceDescriptor }, { params: { email } });
    return response.data;
  },

  resetPassword: async (email, code, newPassword) => {
    const response = await api.post('/auth/forgot-password/reset', null, {
      params: { email, code, newPassword }
    });
    return response.data;
  },
};