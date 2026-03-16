import api from './api'

export const customerService = {
  getDashboardData: async () => {
    const response = await api.get('/customer/dashboard')
    return response.data
  },

  getRecentActivity: async () => {
    const response = await api.get('/customer/activity')
    return response.data
  },

  getPurchases: async (page = 0, size = 10) => {
    const response = await api.get('/customer/purchases', {
      params: { page, size }
    })
    return response.data
  },

  getOrderDetails: async (orderId) => {
    const response = await api.get(`/customer/orders/${orderId}`)
    return response.data
  },

  getDownloads: async () => {
    const response = await api.get('/customer/downloads')
    return response.data
  },

  downloadProduct: async (productId) => {
    const response = await api.post(`/customer/download/${productId}`)
    return response.data
  },

  downloadFile: async (productId) => {
    const token = localStorage.getItem('token')
    const response = await fetch(`/api/customer/download-file/${productId}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(error || 'Download failed')
    }

    const blob = await response.blob()
    const contentDisposition = response.headers.get('content-disposition')
    let filename = 'download'

    if (contentDisposition) {
      const filenameMatch = contentDisposition.match(/filename="(.+)"/)
      if (filenameMatch) {
        filename = filenameMatch[1]
      }
    }

    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  },

  updateProfile: async (profileData) => {
    const response = await api.put('/customer/profile', profileData)
    return response.data
  },

  changePassword: async (passwordData) => {
    const response = await api.put('/customer/password', passwordData)
    return response.data
  }
}
