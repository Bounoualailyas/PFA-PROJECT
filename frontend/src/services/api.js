import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8082',
  withCredentials: true
});

api.interceptors.request.use(
  (config) => {

    const token = sessionStorage.getItem('accessToken');
    const userEmail = sessionStorage.getItem('userEmail');

    // =====================================================
    // JWT
    // =====================================================

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // =====================================================
    // USER ID / EMAIL
    // =====================================================

    if (userEmail) {
      config.headers['X-User-Id'] = userEmail;

      console.log(
        '✅ X-User-Id envoyé :',
        userEmail
      );
    }

    // =====================================================
    // CONTENT-TYPE
    // =====================================================
    //
    // JSON -> application/json
    //
    // FormData -> NE PAS définir Content-Type manuellement.
    // Axios ajoutera automatiquement :
    //
    // multipart/form-data; boundary=....
    //
    // =====================================================

    if (config.data instanceof FormData) {

      delete config.headers['Content-Type'];

    } else {

      config.headers['Content-Type'] = 'application/json';
    }

    return config;
  },

  (error) => {
    return Promise.reject(error);
  }
);

export default api;