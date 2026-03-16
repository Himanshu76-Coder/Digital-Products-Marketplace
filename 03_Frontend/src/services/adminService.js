import api from './api'

export const adminService = {
  // User management
  getAllUsers: async (params = {}) => {
    const response = await api.get('/admin/users', { params })
    return response.data
  },

  getRecentUsers: async (params = {}) => {
    const response = await api.get('/admin/users/recent', { params })
    return response.data
  },

  getPendingSellers: async (params = {}) => {
    const response = await api.get('/admin/users/pending', { params })
    return response.data
  },

  approveSeller: async (userId) => {
    const response = await api.put(`/admin/users/${userId}/approve`)
    return response.data
  },

  rejectSeller: async (userId) => {
    const response = await api.put(`/admin/users/${userId}/reject`)
    return response.data
  },

  blockUser: async (userId) => {
    const response = await api.put(`/admin/users/${userId}/block`)
    return response.data
  },

  activateUser: async (userId) => {
    const response = await api.put(`/admin/users/${userId}/activate`)
    return response.data
  },

  // Product management
  getAllProducts: async (params = {}) => {
    const response = await api.get('/admin/products', { params })
    return response.data
  },

  approveProduct: async (productId) => {
    const response = await api.put(`/admin/products/${productId}/approve`)
    return response.data
  },

  blockProduct: async (productId) => {
    const response = await api.put(`/admin/products/${productId}/block`)
    return response.data
  },

  deleteProduct: async (productId) => {
    const response = await api.delete(`/admin/products/${productId}`)
    return response.data
  },

  // Category management
  getAllCategories: async () => {
    const response = await api.get('/admin/categories')
    return response.data
  },

  createCategory: async (category) => {
    const response = await api.post('/admin/categories', category)
    return response.data
  },

  updateCategory: async (categoryId, category) => {
    const response = await api.put(`/admin/categories/${categoryId}`, category)
    return response.data
  },

  deleteCategory: async (categoryId) => {
    const response = await api.delete(`/admin/categories/${categoryId}`)
    return response.data
  },

  // Statistics
  getStats: async () => {
    const response = await api.get('/admin/stats')
    return response.data
  },

  getAnalytics: async () => {
    const response = await api.get('/admin/analytics')
    return response.data
  }
}