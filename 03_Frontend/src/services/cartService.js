import api from './api'

export const cartService = {
  getCartItems: async () => {
    const response = await api.get('/cart')
    return response.data
  },

  addToCart: async (productId) => {
    const response = await api.post(`/cart/add/${productId}`)
    return response.data
  },

  removeFromCart: async (productId) => {
    const response = await api.delete(`/cart/remove/${productId}`)
    return response.data
  },

  clearCart: async () => {
    const response = await api.delete('/cart/clear')
    return response.data
  }
}