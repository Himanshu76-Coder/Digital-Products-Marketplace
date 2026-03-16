import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Download, ShoppingBag, User, Settings, LogOut, Eye, ChevronLeft, ChevronRight, AlertCircle, CheckCircle, Lock, Save, IndianRupee } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { customerService } from '../../services/customerService'

function CustomerDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('overview')
  const [dashboardData, setDashboardData] = useState({
    totalPurchases: 0,
    totalDownloads: 0,
    totalSpent: 0
  })
  const [recentActivity, setRecentActivity] = useState([])
  const [loading, setLoading] = useState(true)
  const [purchases, setPurchases] = useState([])
  const [purchasesPage, setPurchasesPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [purchasesLoading, setPurchasesLoading] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [downloads, setDownloads] = useState([])
  const [downloadsLoading, setDownloadsLoading] = useState(false)
  const [downloadingId, setDownloadingId] = useState(null)
  const [profileData, setProfileData] = useState({ fullName: '', email: '' })
  const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadDashboardData()
  }, [])

  useEffect(() => {
    if (user) {
      setProfileData({ fullName: user.fullName || '', email: user.email || '' })
    }
  }, [user])

  useEffect(() => {
    if (activeTab === 'purchases') {
      loadPurchases()
    } else if (activeTab === 'downloads') {
      loadDownloads()
    }
  }, [activeTab, purchasesPage])

  const loadDashboardData = async () => {
    try {
      const [dashboardResponse, activityResponse] = await Promise.all([
        customerService.getDashboardData(),
        customerService.getRecentActivity()
      ])
      setDashboardData(dashboardResponse.data)
      setRecentActivity(activityResponse.data || [])
    } catch (error) {
      console.error('Failed to load dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatTimeAgo = (timestamp) => {
    const date = new Date(timestamp)
    const now = new Date()
    const seconds = Math.floor((now - date) / 1000)
    
    if (seconds < 60) return 'Just now'
    if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`
    return `${Math.floor(seconds / 86400)} days ago`
  }

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const loadPurchases = async () => {
    setPurchasesLoading(true)
    try {
      const response = await customerService.getPurchases(purchasesPage, 10)
      setPurchases(response.data.purchases)
      setTotalPages(response.data.totalPages)
    } catch (error) {
      console.error('Failed to load purchases:', error)
    } finally {
      setPurchasesLoading(false)
    }
  }

  const viewOrderDetails = async (orderId) => {
    try {
      const response = await customerService.getOrderDetails(orderId)
      setSelectedOrder(response.data)
    } catch (error) {
      console.error('Failed to load order details:', error)
    }
  }

  const loadDownloads = async () => {
    setDownloadsLoading(true)
    try {
      const response = await customerService.getDownloads()
      setDownloads(response.data || [])
    } catch (error) {
      console.error('Failed to load downloads:', error)
    } finally {
      setDownloadsLoading(false)
    }
  }

  const handleDownload = async (productId) => {
    setDownloadingId(productId)
    try {
      await customerService.downloadProduct(productId)
      await customerService.downloadFile(productId)
      loadDownloads()
    } catch (error) {
      console.error('Download error:', error)
      alert(error.response?.data?.message || error.message || 'Download failed')
    } finally {
      setDownloadingId(null)
    }
  }

  const handleProfileUpdate = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await customerService.updateProfile(profileData)
      alert('Profile updated successfully')
    } catch (error) {
      alert(error.response?.data?.message || 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('Passwords do not match')
      return
    }
    setSaving(true)
    try {
      await customerService.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      })
      alert('Password changed successfully')
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (error) {
      alert(error.response?.data?.message || 'Password change failed')
    } finally {
      setSaving(false)
    }
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: User },
    { id: 'purchases', label: 'My Purchases', icon: ShoppingBag },
    { id: 'downloads', label: 'Downloads', icon: Download },
    { id: 'settings', label: 'Settings', icon: Settings }
  ]

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-full mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 2xl:px-20">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Customer Dashboard</h1>
          <p className="text-gray-600 mt-2">Welcome back, {user?.fullName || user?.username}!</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                  <span className="text-xl font-bold text-primary-600">
                    {user?.fullName?.charAt(0) || user?.username?.charAt(0) || 'U'}
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{user?.fullName}</h3>
                  <p className="text-sm text-gray-600">Customer</p>
                </div>
              </div>
              <div className="mb-6 text-sm text-gray-600">
                {user?.email}
              </div>
              
              <nav className="space-y-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors ${
                        activeTab === tab.id
                          ? 'bg-primary-50 text-primary-600 border-r-2 border-primary-600'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      <span>{tab.label}</span>
                    </button>
                  )
                })}
              </nav>

              <div className="mt-6 pt-6 border-t">
                <button
                  onClick={() => {
                    logout()
                    setTimeout(() => navigate('/'), 100)
                  }}
                  className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="h-5 w-5" />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-4">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <ShoppingBag className="h-6 w-6 text-blue-600" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm text-gray-600">Total Purchases</p>
                        <p className="text-2xl font-bold text-gray-900">
                          {loading ? '...' : dashboardData.totalPurchases}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                        <Download className="h-6 w-6 text-green-600" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm text-gray-600">Total Downloads</p>
                        <p className="text-2xl font-bold text-gray-900">
                          {loading ? '...' : dashboardData.totalDownloads}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                        <IndianRupee className="h-6 w-6 text-purple-600" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm text-gray-600">Total Spent</p>
                        <p className="text-2xl font-bold text-gray-900">
                          {loading ? '...' : `₹${dashboardData.totalSpent}`}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
                  {loading ? (
                    <div className="text-center py-8 text-gray-500">Loading...</div>
                  ) : recentActivity.length > 0 ? (
                    <div className="space-y-3">
                      {recentActivity.slice(0, 3).map((activity, index) => (
                        <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                          <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                            {activity.type === 'purchase' ? (
                              <ShoppingBag className="h-5 w-5 text-primary-600" />
                            ) : (
                              <Download className="h-5 w-5 text-primary-600" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-900 truncate">
                              {activity.type === 'purchase' ? 'Purchased' : 'Downloaded'} "{activity.productName}"
                            </p>
                            <p className="text-sm text-gray-600">{formatTimeAgo(activity.timestamp)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <ShoppingBag className="h-6 w-6 text-gray-400" />
                      </div>
                      <p className="text-gray-500 text-sm">No recent activity</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'purchases' && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">Purchase History</h3>
                  <Link to="/products" className="btn btn-primary">
                    <ShoppingBag className="h-4 w-4 mr-2" />
                    Browse Products
                  </Link>
                </div>
                
                {selectedOrder ? (
                  <div>
                    <button
                      onClick={() => setSelectedOrder(null)}
                      className="mb-4 text-primary-600 hover:text-primary-700 flex items-center"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Back to purchases
                    </button>
                    
                    <div className="border rounded-lg p-6">
                      <div className="grid grid-cols-2 gap-4 mb-6">
                        <div>
                          <p className="text-sm text-gray-600">Order ID</p>
                          <p className="font-semibold">#{selectedOrder.orderId}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Purchase Date</p>
                          <p className="font-semibold">{formatDate(selectedOrder.purchaseDate)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Status</p>
                          <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                            selectedOrder.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                            selectedOrder.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {selectedOrder.status}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Total Amount</p>
                          <p className="font-semibold text-lg">₹{selectedOrder.totalAmount}</p>
                        </div>
                      </div>
                      
                      <h4 className="font-semibold mb-3">Items</h4>
                      <div className="space-y-3">
                        {selectedOrder.items.map((item, index) => (
                          <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                            <div>
                              <p className="font-medium">{item.productName}</p>
                              <p className="text-sm text-gray-600">{item.categoryName}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold">₹{item.price}</p>
                              <button className="text-sm text-primary-600 hover:text-primary-700 flex items-center">
                                <Download className="h-4 w-4 mr-1" />
                                Download
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : purchasesLoading ? (
                  <div className="text-center py-12 text-gray-500">Loading...</div>
                ) : purchases.length > 0 ? (
                  <div>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order ID</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Products</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {purchases.map((purchase) => (
                            <tr key={purchase.orderId} className="hover:bg-gray-50">
                              <td className="px-4 py-4 text-sm font-medium">#{purchase.orderId}</td>
                              <td className="px-4 py-4 text-sm">
                                {purchase.items.map(item => item.productName).join(', ')}
                              </td>
                              <td className="px-4 py-4 text-sm text-gray-600">
                                {formatDate(purchase.purchaseDate)}
                              </td>
                              <td className="px-4 py-4 text-sm font-semibold">₹{purchase.totalAmount}</td>
                              <td className="px-4 py-4 text-sm">
                                <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                                  purchase.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                                  purchase.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-red-100 text-red-800'
                                }`}>
                                  {purchase.status}
                                </span>
                              </td>
                              <td className="px-4 py-4 text-sm">
                                <button
                                  onClick={() => viewOrderDetails(purchase.orderId)}
                                  className="text-primary-600 hover:text-primary-700 flex items-center"
                                >
                                  <Eye className="h-4 w-4 mr-1" />
                                  View
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    
                    {totalPages > 1 && (
                      <div className="flex justify-center items-center space-x-2 mt-6">
                        <button
                          onClick={() => setPurchasesPage(p => Math.max(0, p - 1))}
                          disabled={purchasesPage === 0}
                          className="btn btn-secondary disabled:opacity-50"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <span className="text-sm text-gray-600">
                          Page {purchasesPage + 1} of {totalPages}
                        </span>
                        <button
                          onClick={() => setPurchasesPage(p => Math.min(totalPages - 1, p + 1))}
                          disabled={purchasesPage >= totalPages - 1}
                          className="btn btn-secondary disabled:opacity-50"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <ShoppingBag className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600">No purchases yet</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'downloads' && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">My Downloads</h3>
                
                {downloadsLoading ? (
                  <div className="text-center py-12 text-gray-500">Loading...</div>
                ) : downloads.length > 0 ? (
                  <div className="space-y-4">
                    {downloads.map((download) => {
                      const isExpired = new Date(download.expiresAt) < new Date()
                      const limitReached = download.downloadCount >= download.maxDownloads
                      const canDownload = download.canDownload
                      
                      return (
                        <div key={download.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-900 mb-1">{download.productName}</h4>
                              <p className="text-sm text-gray-600 mb-2">{download.categoryName}</p>
                              
                              <div className="flex flex-wrap gap-4 text-sm">
                                <div className="flex items-center">
                                  <Download className="h-4 w-4 text-gray-400 mr-1" />
                                  <span className="text-gray-600">
                                    {download.downloadCount} / {download.maxDownloads} downloads
                                  </span>
                                </div>
                                
                                <div className="text-gray-600">
                                  Expires: {formatDate(download.expiresAt)}
                                </div>
                                
                                {download.lastDownloadedAt && (
                                  <div className="text-gray-600">
                                    Last: {formatDate(download.lastDownloadedAt)}
                                  </div>
                                )}
                              </div>
                              
                              <div className="mt-2">
                                {canDownload ? (
                                  <span className="inline-flex items-center text-xs px-2 py-1 rounded bg-green-100 text-green-800">
                                    <CheckCircle className="h-3 w-3 mr-1" />
                                    Available
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center text-xs px-2 py-1 rounded bg-red-100 text-red-800">
                                    <AlertCircle className="h-3 w-3 mr-1" />
                                    {limitReached ? 'Limit Reached' : 'Expired'}
                                  </span>
                                )}
                              </div>
                            </div>
                            
                            <button
                              onClick={() => handleDownload(download.productId)}
                              disabled={!canDownload || downloadingId === download.productId}
                              className="btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed ml-4"
                            >
                              {downloadingId === download.productId ? (
                                'Downloading...'
                              ) : (
                                <>
                                  <Download className="h-4 w-4 mr-1" />
                                  Download
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Download className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600">No downloads available</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-6">
                {/* Profile Settings */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <User className="h-5 w-5 mr-2" />
                    Profile Settings
                  </h3>
                  <form onSubmit={handleProfileUpdate} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={profileData.fullName}
                        onChange={(e) => setProfileData({ ...profileData, fullName: e.target.value })}
                        className="input"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={profileData.email}
                        onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                        className="input"
                      />
                    </div>
                    
                    <button type="submit" disabled={saving} className="btn btn-primary">
                      <Save className="h-4 w-4 mr-2" />
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </form>
                </div>

                {/* Security Settings */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <Lock className="h-5 w-5 mr-2" />
                    Security Settings
                  </h3>
                  <form onSubmit={handlePasswordChange} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Current Password
                      </label>
                      <input
                        type="password"
                        value={passwordData.currentPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                        className="input"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        New Password
                      </label>
                      <input
                        type="password"
                        value={passwordData.newPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                        className="input"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        value={passwordData.confirmPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                        className="input"
                        required
                      />
                    </div>
                    
                    <button type="submit" disabled={saving} className="btn btn-primary">
                      <Lock className="h-4 w-4 mr-2" />
                      {saving ? 'Changing...' : 'Change Password'}
                    </button>
                  </form>
                </div>

                {/* Billing History */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <IndianRupee className="h-5 w-5 mr-2" />
                    Billing History
                  </h3>
                  <p className="text-gray-600 text-sm mb-4">
                    View your purchase history in the "My Purchases" tab to download invoices and receipts.
                  </p>
                  <button
                    onClick={() => setActiveTab('purchases')}
                    className="btn btn-secondary"
                  >
                    View Purchase History
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default CustomerDashboard