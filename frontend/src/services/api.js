import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8082',
  withCredentials: true,
  // ❌ Ne mettez pas 'Content-Type': 'application/json' en dur ici,
  // car cela écrase le boundary multipart pour les fichiers !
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

    if (userEmail) {
      config.headers['X-User-Id'] = userEmail;
      console.log("✅ X-User-Id injecté avec succès:", userEmail);
    } else {
      console.warn("⚠️ Aucun 'userEmail' trouvé dans sessionStorage !");
    }

    // 👈 CORRECTION CRUCIALE POUR LES FICHIERS :
    // Si on envoie un FormData, on supprime le Content-Type par défaut
    // pour laisser Axios et le navigateur générer le boundary multipart correct.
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