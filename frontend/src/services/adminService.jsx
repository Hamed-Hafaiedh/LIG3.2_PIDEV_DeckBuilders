import api from "../api/apiConfig";

// Service pour les appels API de l'espace administrateur
const adminService = {
  // Récupère la liste de tous les comptes utilisateurs
  getUsers: async () => (await api.get("/admin/users")).data,
  // US-W42 : Récupère les détails complets d'un compte utilisateur
  getUserDetail: async (userId) => (await api.get(`/admin/users/${userId}`)).data,
  // Active ou suspend un compte utilisateur
  updateUserStatus: async (userId, active) =>
    (await api.patch(`/admin/users/${userId}/status`, { active })).data,
  // Supprime un compte utilisateur
  deleteUser: async (userId) =>
    (await api.delete(`/admin/users/${userId}`)).data,
  // Récupère les compétences du référentiel
  getSkills: async () => (await api.get("/admin/skills")).data,
  // Ajoute une compétence
  createSkill: async (name) => (await api.post("/admin/skills", { name })).data,
  // Supprime une compétence
  deleteSkill: async (skillId) =>
    (await api.delete(`/admin/skills/${skillId}`)).data,
  // Récupère tous les postes publiés
  getPosts: async () => (await api.get("/admin/posts")).data,
  // Supprime un poste publié
  deletePost: async (postId) =>
    (await api.delete(`/admin/posts/${postId}`)).data,
};

export default adminService;