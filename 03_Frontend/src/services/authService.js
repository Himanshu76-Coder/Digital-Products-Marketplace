import api from './api'

export const authService = {
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials)
    return response.data
  },

  register: async (userData) => {
    const response = await api.post('/auth/register', userData)
    return response.data
  },

  verifyToken: async () => {
    const token = localStorage.getItem('token')
    if (!token) throw new Error('No token found')

    const response = await api.get('/auth/verify')
    return response.data.data
  }
}