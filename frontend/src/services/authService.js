// src/services/authService.js
// ─────────────────────────────────────────────────────────────
// Toutes les appels API liés à l'authentification sont ici.
// Les composants React n'appellent jamais axios directement,
// ils passent par ce service.
// ─────────────────────────────────────────────────────────────
import api from '../api/apiConfig';

const authService = {
  // ── Connexion ──────────────────────────────────────────────
  // Envoie email + password, reçoit le JWT et les infos user
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
    // Format attendu : { token, user: { id, role, name, ... } }
  },

  // ── Inscription Développeur ────────────────────────────────
  // Envoie les données du formulaire développeur
  registerDeveloper: async (developerData) => {
    const response = await api.post('/auth/register/developer', developerData);
    return response.data;
    // Format envoyé : { nom, prenom, email, adresse, ville, password }
  },

  // ── Inscription Organisation ───────────────────────────────
  // Envoie les données du formulaire organisation
  registerOrganization: async (organizationData) => {
    const response = await api.post('/auth/register/organization', organizationData);
    return response.data;
    // Format envoyé : { nom, contact, adresse, ville, email, password }
  },

  // ── Déconnexion ────────────────────────────────────────────
  // Supprime le token du localStorage (déconnexion côté client)
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // ── Profil utilisateur connecté ────────────────────────────
  getProfile: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

export default authService;

