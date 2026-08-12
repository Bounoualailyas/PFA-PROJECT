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
    
    if (token) {
      // Ajout explicite du Token Bearer
      config.headers.Authorization = `Bearer ${token}`;
      console.log("✅ Intercepteur API : Token injecté avec succès dans les headers !");
    } else {
      console.error("❌ Intercepteur API : Aucun token trouvé dans sessionStorage !");
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;