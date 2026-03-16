import api from './api'

export const sellerService = {
  getStats: async () => {
    const response = await api.get('/seller/stats')
    return response.data
  },

  getProducts: async (params = {}) => {
    const response = await api.get('/seller/products', { params })
    return response.data
  }
}