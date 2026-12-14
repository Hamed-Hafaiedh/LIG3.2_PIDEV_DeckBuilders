import api from '../api/apiConfig'

const authService = {
  login: async (email, password) => (await api.post('/auth/login', { email, password })).data,
  registerDeveloper: async (developerData) => (await api.post('/auth/register/developer', developerData)).data,
  registerOrganization: async (organizationData) => (await api.post('/auth/register/organization', organizationData)).data,
  getProfile: async () => (await api.get('/auth/me')).data,
  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  },
}

export default authService
