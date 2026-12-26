import api from "../api/apiConfig";

const organizationService = {
  getSkills: async () => (await api.get("/organization/skills")).data,
  getPostes: async () => (await api.get("/organization/postes")).data,
  getMyPostes: async (page = 0, size = 10) =>
    (await api.get("/organisations/me/postes", { params: { page, size } })).data,
  getMyPoste: async (posteId) =>
    (await api.get(`/organisations/me/postes/${posteId}`)).data,
  createPoste: async (poste) =>
    (await api.post("/organization/postes", poste)).data,
  updatePoste: async (posteId, poste) =>
    (await api.put(`/organization/postes/${posteId}`, poste)).data,
  deletePoste: async (posteId) =>
    (await api.delete(`/organization/postes/${posteId}`)).data,
  getApplications: async (posteId) =>
    (await api.get(`/candidatures/postes/${posteId}`)).data,
  searchDevelopers: async (query) =>
    (await api.get("/developers/search", { params: { q: query || undefined } })).data,
  getTalents: async (params) =>
    (await api.get("/developers/talents", { params })).data,
  getDashboard: async () =>
    (await api.get("/organizations/dashboard")).data,
  followOrganization: async (organizationId) =>
    (await api.post(`/follows/organizations/${organizationId}`)).data,
  unfollowOrganization: async (organizationId) =>
    (await api.delete(`/follows/organizations/${organizationId}`)).data,
  getFollowing: async () =>
    (await api.get("/follows/me/following")).data,
};

export default organizationService;
