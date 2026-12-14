// src/api/apiConfig.js
// ─────────────────────────────────────────────────────────────
// Point central pour la configuration de l'API backend.
// Pour changer l'URL du backend, modifie uniquement le fichier .env
// ─────────────────────────────────────────────────────────────
import axios from "axios";

// Récupère l'URL depuis la variable d'environnement Vite
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

// Crée une instance Axios pré-configurée
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// ─── Intercepteur de requête ───────────────────────────────────
// Ajoute automatiquement le token JWT à chaque requête si disponible
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ─── Intercepteur de réponse ───────────────────────────────────
// Gère les erreurs globales (ex: token expiré → déconnexion)
// NOTE : on utilise un événement custom pour éviter window.location.href
// qui coupe le contexte React Router
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token invalide ou expiré → on vide le localStorage
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      // Dispatche un événement custom intercepté par AuthContext
      window.dispatchEvent(new CustomEvent("auth:unauthorized"));
    }
    return Promise.reject(error);
  },
);

// Helper centralisé pour extraire un message d'erreur clair (réseau vs backend)
const getApiErrorMessage = (err, fallbackMessage) => {
  if (!err.response) {
    return "Impossible de contacter le serveur. Vérifiez que le backend est démarré.";
  }
  return (
    err.response?.data?.message || err.response?.data?.error || fallbackMessage
  );
};

export default api;
export { API_BASE_URL, getApiErrorMessage };
