// src/services/adminService.js
// ─────────────────────────────────────────────────────────────
// Appels API pour l'espace administrateur (US-W41 & US-W47).
// ─────────────────────────────────────────────────────────────
import api from '../api/apiConfig';

const adminService = {
  // US-W41 : Liste paginée des développeurs et organisations
  getUsers: async (params = {}) => {
    const response = await api.get('/admin/users', { params });
    return response.data;
  },

  // US-W47 : Liste paginée du référentiel des compétences
  getSkills: async (params = {}) => {
    const response = await api.get('/admin/skills', { params });
    return response.data;
  },

  // US-W47 : Ajout d'une compétence / technologie
  createSkill: async (skillData) => {
    const response = await api.post('/admin/skills', skillData);
    return response.data;
  },

  // US-W47 : Modification d'une compétence / technologie
  updateSkill: async (id, skillData) => {
    const response = await api.put(`/admin/skills/${id}`, skillData);
    return response.data;
  },

  // US-W47 : Suppression d'une compétence / technologie
  deleteSkill: async (id) => {
    const response = await api.delete(`/admin/skills/${id}`);
    return response.data;
  },
};

export default adminService;
