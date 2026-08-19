import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8082',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  },
});

// Intercepteur exécuté AVANT chaque requête HTTP
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('accessToken');
    const userEmail = sessionStorage.getItem('userEmail');

    if (token) {
      config.headers.Authorization = 'Bearer ' + token;
      console.log("✅ Token injecté avec succès");
    } else {
      console.warn("⚠️ Aucun token trouvé dans sessionStorage");
    }

    // 👈 Injection indispensable du header X-User-Id
    if (userEmail) {
      config.headers['X-User-Id'] = userEmail;
      console.log("✅ X-User-Id injecté avec succès:", userEmail);
    } else {
      console.warn("⚠️ Aucun 'userEmail' trouvé dans sessionStorage !");
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
