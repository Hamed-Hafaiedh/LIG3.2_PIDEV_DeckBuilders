import api from "../api/apiConfig";

const developerService = {
  getProfile: async () => (await api.get("/developers/profile")).data,
  updateProfile: async (profile) =>
    (await api.put("/developers/profile", profile)).data,

  getProfessionalProfile: async () =>
    (await api.get("/developpeurs/me/profil")).data,
  getCompleteProfile: async () =>
    (await api.get("/developpeurs/me/profil-complet")).data,
  updateMonProfil: async (profile) =>
    (await api.put("/developpeurs/me/profil", profile)).data,
  getCatalogueCompetences: async () =>
    (await api.get("/developpeurs/competences")).data,

  getPosts: async (params) => (await api.get("/postes", { params })).data,
  getPostDetail: async (id) => (await api.get(`/postes/${id}`)).data,
  getPostSkillGap: async (id) =>
    (await api.get(`/postes/${id}/skill-gap`)).data,
};

export default developerService;
