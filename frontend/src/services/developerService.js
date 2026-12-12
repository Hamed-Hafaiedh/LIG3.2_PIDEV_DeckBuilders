import api from '../api/apiConfig';

const developerService = {
  getSkillsCatalog: async () => {
    const { data } = await api.get('/skills');
    return data;
  },

  getMyProfile: async () => {
    const { data } = await api.get('/developers/profile/me');
    return data;
  },

  saveProfile: async (profilePayload) => {
    const { data } = await api.post('/developers/profile', profilePayload);
    return data;
  },
};

export default developerService;