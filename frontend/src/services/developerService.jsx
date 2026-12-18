import api from '../api/apiConfig'

const developerService = {
  getProfile: async () => (await api.get('/developers/profile')).data,
  getProfessionalProfile: async () => (await api.get('/developpeurs/me/profil')).data,
  updateProfile: async (profile) => (await api.put('/developers/profile', profile)).data,
  getPosts: async (params) => (await api.get('/postes', { params })).data,
  getPostDetail: async (id) => (await api.get(`/postes/${id}`)).data,
}

export default developerService
