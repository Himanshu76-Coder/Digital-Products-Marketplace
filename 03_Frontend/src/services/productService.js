import api from './api'

export const productService = {
  getAllProducts: async (params = {}) => {
    const response = await api.get('/products', { params })
    return response.data
  },

  getProductById: async (id) => {
    const response = await api.get(`/products/${id}`)
    return response.data
  },

  getProductsByCategory: async (categoryId, params = {}) => {
    const response = await api.get(`/products/category/${categoryId}`, { params })
    return response.data
  },

  searchProducts: async (keyword, params = {}) => {
    const response = await api.get('/products/search', { params: { keyword, ...params } })
    return response.data
  },

  getFeaturedProducts: async () => {
    const response = await api.get('/products/featured')
    return response.data
  },

  createProduct: async (formData) => {
    // Don't set Content-Type for FormData, let browser set it with boundary
    const response = await api.post('/products', formData, {
      headers: { 'Content-Type': undefined }
    })
    return response.data
  },

  updateProduct: async (id, productData) => {
    const response = await api.put(`/products/${id}`, productData)
    return response.data
  },

  deleteProduct: async (id) => {
    const response = await api.delete(`/products/${id}`)
    return response.data
  },

  getMyProducts: async (params = {}) => {
    const response = await api.get('/products/my-products', { params })
    return response.data
  }
}