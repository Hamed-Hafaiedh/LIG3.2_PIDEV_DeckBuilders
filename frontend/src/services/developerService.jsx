import api from '../api/apiConfig'

const developerService = {
  getProfile: async () => (await api.get('/developers/profile')).data,
  updateProfile: async (profile) => (await api.put('/developers/profile', profile)).data,
}

export default developerService
