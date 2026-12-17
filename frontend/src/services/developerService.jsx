import api from "../api/apiConfig";

const developerService = {
  getProfile: async () => (await api.get("/developers/profile")).data,
  getProfessionalProfile: async () =>
    (await api.get("/developpeurs/me/profil")).data,
  updateProfile: async (profile) =>
    (await api.put("/developers/profile", profile)).data,
  updateMonProfil: async (profilData) =>
    (await api.put("/developpeurs/me/profil", profilData)).data,
  getCatalogueCompetences: async () =>
    (await api.get("/developpeurs/competences")).data,
};

export default developerService;
