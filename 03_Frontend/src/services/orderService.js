import api from './api'

export const orderService = {
  placeOrder: async () => {
    const response = await api.post('/orders/place')
    return response.data
  }
}
