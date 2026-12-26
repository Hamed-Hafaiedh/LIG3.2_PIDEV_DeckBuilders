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
  applyToPost: async (id) =>
    (await api.post(`/candidatures/postes/${id}`)).data,
  getPostApplicationStatus: async (id) =>
    (await api.get(`/candidatures/postes/${id}/statut`)).data,
  getFeed: async (params) =>
    (await api.get("/developers/feed", { params })).data,
  getApplications: async () =>
    (await api.get("/candidatures/me")).data,
  followOrganization: async (organizationId) =>
    (await api.post(`/follows/organizations/${organizationId}`)).data,
  unfollowOrganization: async (organizationId) =>
    (await api.delete(`/follows/organizations/${organizationId}`)).data,
  getFollowing: async () =>
    (await api.get("/follows/me/following")).data,
};

export default developerService;
