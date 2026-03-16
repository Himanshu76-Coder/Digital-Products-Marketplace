import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users, Package, Settings, Shield, TrendingUp, Check, X, Eye, LogOut, IndianRupee } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { adminService } from '../../services/adminService'
import { toast } from 'react-hot-toast'

function AdminDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('overview')
  const [stats, setStats] = useState({})
  const [users, setUsers] = useState([])
  const [recentUsers, setRecentUsers] = useState([])
  const [pendingSellers, setPendingSellers] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const [userFilters, setUserFilters] = useState({ role: '', status: '', search: '' })
  const [userPage, setUserPage] = useState(0)
  const [totalUserPages, setTotalUserPages] = useState(0)
  const [productFilters, setProductFilters] = useState({ status: '', search: '' })
  const [productPage, setProductPage] = useState(0)
  const [totalProductPages, setTotalProductPages] = useState(0)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [deleteConfirmProduct, setDeleteConfirmProduct] = useState(null)
  const [blockConfirmProduct, setBlockConfirmProduct] = useState(null)
  const [analytics, setAnalytics] = useState({})
  const [categories, setCategories] = useState([])
  const [editingCategory, setEditingCategory] = useState(null)
  const [newCategory, setNewCategory] = useState({ name: '', description: '' })

  useEffect(() => {
    if (activeTab === 'overview') {
      loadStats()
      loadRecentUsers()
      loadPendingSellers()
    } else if (activeTab === 'users') {
      loadUsers()
    } else if (activeTab === 'products') {
      loadProducts()
    } else if (activeTab === 'analytics') {
      loadAnalytics()
    } else if (activeTab === 'settings') {
      loadCategories()
    }
  }, [activeTab, userPage, userFilters, productPage, productFilters])

  const loadStats = async () => {
    try {
      const response = await adminService.getStats()
      setStats(response.data || {})
    } catch (error) {
      console.error('Failed to load stats:', error)
    }
  }

  const loadUsers = async () => {
    if (activeTab !== 'users') return
    setLoading(true)
    try {
      const params = { page: userPage, size: 10 }
      if (userFilters.role) params.role = userFilters.role
      if (userFilters.status) params.status = userFilters.status
      if (userFilters.search) params.search = userFilters.search

      const response = await adminService.getAllUsers(params)
      setUsers(response.data?.content || [])
      setTotalUserPages(response.data?.totalPages || 0)
    } catch (error) {
      toast.error('Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  const loadRecentUsers = async () => {
    try {
      const response = await adminService.getRecentUsers({ size: 3 })
      setRecentUsers(response.data?.content || [])
    } catch (error) {
      console.error('Failed to load recent users:', error)
    }
  }

  const loadPendingSellers = async () => {
    try {
      const response = await adminService.getPendingSellers()
      setPendingSellers(response.data?.content || [])
    } catch (error) {
      console.error('Failed to load pending sellers:', error)
    }
  }

  const loadAnalytics = async () => {
    try {
      const response = await adminService.getAnalytics()
      setAnalytics(response.data || {})
    } catch (error) {
      console.error('Failed to load analytics:', error)
    }
  }

  const loadCategories = async () => {
    try {
      const response = await adminService.getAllCategories()
      setCategories(response.data || [])
    } catch (error) {
      console.error('Failed to load categories:', error)
    }
  }

  const loadProducts = async () => {
    if (activeTab !== 'products') return
    setLoading(true)
    try {
      const params = { page: productPage, size: 10 }
      if (productFilters.status) params.status = productFilters.status
      if (productFilters.search) params.search = productFilters.search

      const response = await adminService.getAllProducts(params)
      setProducts(response.data?.content || response.data || [])
      setTotalProductPages(response.data?.totalPages || 0)
    } catch (error) {
      console.error('Failed to load products:', error)
      toast.error('Failed to load products')
    } finally {
      setLoading(false)
    }
  }

  const handleApproveProduct = async (productId) => {
    try {
      await adminService.approveProduct(productId)
      toast.success('Product approved successfully')
      loadProducts()
      loadStats()
    } catch (error) {
      toast.error('Failed to approve product')
    }
  }

  const handleBlockProduct = async (productId) => {
    try {
      await adminService.blockProduct(productId)
      toast.success('Product blocked successfully')
      loadProducts()
      loadStats()
      setSelectedProduct(null)
      setBlockConfirmProduct(null)
    } catch (error) {
      toast.error('Failed to block product')
    }
  }

  const handleDeleteProduct = async (productId) => {
    try {
      await adminService.deleteProduct(productId)
      toast.success('Product deleted successfully')
      loadProducts()
      loadStats()
      setSelectedProduct(null)
      setDeleteConfirmProduct(null)
    } catch (error) {
      toast.error('Failed to delete product')
    }
  }

  const handleApproveSeller = async (userId) => {
    try {
      await adminService.approveSeller(userId)
      toast.success('Seller approved successfully')
      loadPendingSellers()
      loadStats()
    } catch (error) {
      toast.error('Failed to approve seller')
    }
  }

  const handleRejectSeller = async (userId) => {
    if (!confirm('Are you sure you want to reject this seller?')) return
    try {
      await adminService.rejectSeller(userId)
      toast.success('Seller rejected successfully')
      loadPendingSellers()
      loadStats()
    } catch (error) {
      toast.error('Failed to reject seller')
    }
  }

  const handleBlockUser = async (userId) => {
    if (!confirm('Are you sure you want to block this user?')) return
    try {
      await adminService.blockUser(userId)
      toast.success('User blocked successfully')
      loadUsers()
      loadStats()
    } catch (error) {
      toast.error('Failed to block user')
    }
  }

  const handleActivateUser = async (userId) => {
    try {
      await adminService.activateUser(userId)
      toast.success('User activated successfully')
      loadUsers()
      loadStats()
    } catch (error) {
      toast.error('Failed to activate user')
    }
  }

  const handleCreateCategory = async () => {
    if (!newCategory.name) {
      toast.error('Category name is required')
      return
    }
    try {
      await adminService.createCategory(newCategory)
      toast.success('Category created successfully')
      setNewCategory({ name: '', description: '' })
      loadCategories()
    } catch (error) {
      toast.error('Failed to create category')
    }
  }

  const handleUpdateCategory = async () => {
    if (!editingCategory.name) {
      toast.error('Category name is required')
      return
    }
    try {
      await adminService.updateCategory(editingCategory.id, editingCategory)
      toast.success('Category updated successfully')
      setEditingCategory(null)
      loadCategories()
    } catch (error) {
      toast.error('Failed to update category')
    }
  }

  const handleDeleteCategory = async (categoryId) => {
    if (!confirm('Are you sure you want to delete this category?')) return
    try {
      await adminService.deleteCategory(categoryId)
      toast.success('Category deleted successfully')
      loadCategories()
    } catch (error) {
      toast.error('Failed to delete category')
    }
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'analytics', label: 'Analytics', icon: IndianRupee },
    { id: 'settings', label: 'Settings', icon: Settings }
  ]

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-full mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 2xl:px-20">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage your marketplace platform</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                  <Shield className="h-6 w-6 text-red-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{user?.fullName}</h3>
                  <p className="text-sm text-gray-600">Administrator</p>
                </div>
              </div>

              <nav className="space-y-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors ${activeTab === tab.id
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
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Users className="h-6 w-6 text-blue-600" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm text-gray-600 mb-1">Total Users</p>
                        <p className="text-3xl font-bold text-gray-900">{stats.totalUsers || 0}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                        <Package className="h-6 w-6 text-green-600" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm text-gray-600 mb-1">Total Products</p>
                        <p className="text-3xl font-bold text-gray-900">{stats.totalProducts || 0}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                        <Package className="h-6 w-6 text-yellow-600" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm text-gray-600 mb-1">Pending Products</p>
                        <p className="text-3xl font-bold text-gray-900">{stats.pendingProducts || 0}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                        <Users className="h-6 w-6 text-purple-600" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm text-gray-600 mb-1">Pending Sellers</p>
                        <p className="text-3xl font-bold text-gray-900">{stats.pendingSellers || 0}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                        <TrendingUp className="h-6 w-6 text-orange-600" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm text-gray-600 mb-1">Active Sellers</p>
                        <p className="text-3xl font-bold text-gray-900">{stats.activeSellers || 0}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Users</h3>
                    <div className="space-y-3">
                      {recentUsers.length > 0 ? (
                        recentUsers.slice(0, 3).map((user) => (
                          <div key={user.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${user.role === 'SELLER' ? 'bg-green-100' : 'bg-blue-100'
                              }`}>
                              <Users className={`h-5 w-5 ${user.role === 'SELLER' ? 'text-green-600' : 'text-blue-600'
                                }`} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-gray-900 truncate">{user.fullName}</p>
                              <p className="text-sm text-gray-600">{user.role} • {new Date(user.createdAt).toLocaleDateString()}</p>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-8">
                          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                            <Users className="h-6 w-6 text-gray-400" />
                          </div>
                          <p className="text-gray-500 text-sm">No recent users</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="bg-white rounded-lg shadow-md p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Pending Sellers</h3>
                    <div className="space-y-3">
                      {pendingSellers.length > 0 ? (
                        pendingSellers.slice(0, 3).map((seller) => (
                          <div key={seller.id} className="p-3 bg-yellow-50 rounded-lg">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center space-x-3 flex-1 min-w-0">
                                <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0">
                                  <Users className="h-4 w-4 text-yellow-600" />
                                </div>
                                <div className="min-w-0">
                                  <p className="font-medium text-gray-900 truncate">{seller.fullName}</p>
                                  <p className="text-xs text-gray-600">{new Date(seller.createdAt).toLocaleDateString()}</p>
                                </div>
                              </div>
                              <span className="text-xs px-2 py-1 bg-yellow-200 text-yellow-800 rounded-full flex-shrink-0">Pending</span>
                            </div>
                            <div className="flex space-x-2 mt-2">
                              <button
                                onClick={() => handleApproveSeller(seller.id)}
                                className="flex-1 text-xs px-3 py-1.5 bg-green-600 text-white rounded hover:bg-green-700 transition-colors flex items-center justify-center"
                              >
                                <Check className="h-3 w-3 mr-1" />Approve
                              </button>
                              <button
                                onClick={() => handleRejectSeller(seller.id)}
                                className="flex-1 text-xs px-3 py-1.5 bg-red-600 text-white rounded hover:bg-red-700 transition-colors flex items-center justify-center"
                              >
                                <X className="h-3 w-3 mr-1" />Reject
                              </button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-8">
                          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                            <Users className="h-6 w-6 text-gray-400" />
                          </div>
                          <p className="text-gray-500 text-sm">No pending sellers</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'users' && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">User Management</h3>
                </div>

                {/* Filters */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <input
                    type="text"
                    placeholder="Search by name or email..."
                    value={userFilters.search}
                    onChange={(e) => {
                      setUserFilters({ ...userFilters, search: e.target.value })
                      setUserPage(0)
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                  <select
                    value={userFilters.role}
                    onChange={(e) => {
                      setUserFilters({ ...userFilters, role: e.target.value })
                      setUserPage(0)
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="">All Roles</option>
                    <option value="ADMIN">Admin</option>
                    <option value="SELLER">Seller</option>
                    <option value="CUSTOMER">Customer</option>
                  </select>
                  <select
                    value={userFilters.status}
                    onChange={(e) => {
                      setUserFilters({ ...userFilters, status: e.target.value })
                      setUserPage(0)
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="">All Status</option>
                    <option value="ACTIVE">Active</option>
                    <option value="PENDING">Pending</option>
                    <option value="BLOCKED">Blocked</option>
                  </select>
                  <button
                    onClick={() => { setUserFilters({ role: '', status: '', search: '' }); setUserPage(0); }}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    Clear Filters
                  </button>
                </div>

                {loading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="animate-pulse flex items-center space-x-4 p-4 border rounded-lg">
                        <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
                        <div className="flex-1">
                          <div className="h-4 bg-gray-300 rounded mb-2"></div>
                          <div className="h-3 bg-gray-300 rounded w-3/4"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : users.length > 0 ? (
                  <>
                    <div className="space-y-4">
                      {users.map((user) => (
                        <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                          <div className="flex items-center space-x-4">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${user.role === 'ADMIN' ? 'bg-red-100' :
                                user.role === 'SELLER' ? 'bg-green-100' : 'bg-blue-100'
                              }`}>
                              <Users className={`h-6 w-6 ${user.role === 'ADMIN' ? 'text-red-600' :
                                  user.role === 'SELLER' ? 'text-green-600' : 'text-blue-600'
                                }`} />
                            </div>
                            <div>
                              <h4 className="font-semibold text-gray-900">{user.fullName}</h4>
                              <p className="text-sm text-gray-600">{user.email}</p>
                              <div className="flex items-center space-x-2 mt-1">
                                <span className={`text-xs px-2 py-1 rounded-full ${user.role === 'ADMIN' ? 'bg-red-100 text-red-800' :
                                    user.role === 'SELLER' ? 'bg-green-100 text-green-800' :
                                      'bg-blue-100 text-blue-800'
                                  }`}>
                                  {user.role}
                                </span>
                                <span className={`text-xs px-2 py-1 rounded-full ${user.status === 'ACTIVE' ? 'bg-green-100 text-green-800' :
                                    user.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                                      'bg-red-100 text-red-800'
                                  }`}>
                                  {user.status}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            {user.role === 'SELLER' && user.status === 'PENDING' && (
                              <button
                                onClick={() => handleApproveSeller(user.id)}
                                className="px-3 py-1 text-sm bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
                              >
                                Approve
                              </button>
                            )}
                            {user.status === 'BLOCKED' && user.role !== 'ADMIN' && (
                              <button
                                onClick={() => handleActivateUser(user.id)}
                                className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                              >
                                Activate
                              </button>
                            )}
                            {user.status !== 'BLOCKED' && user.role !== 'ADMIN' && (
                              <button
                                onClick={() => handleBlockUser(user.id)}
                                className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                              >
                                Block
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Pagination */}
                    {totalUserPages > 1 && (
                      <div className="flex items-center justify-center space-x-2 mt-6">
                        <button
                          onClick={() => setUserPage(Math.max(0, userPage - 1))}
                          disabled={userPage === 0}
                          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Previous
                        </button>
                        <span className="text-sm text-gray-600">
                          Page {userPage + 1} of {totalUserPages}
                        </span>
                        <button
                          onClick={() => setUserPage(Math.min(totalUserPages - 1, userPage + 1))}
                          disabled={userPage >= totalUserPages - 1}
                          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Next
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-12">
                    <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600">No users found</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'products' && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">Product Management</h3>
                </div>

                {/* Filters */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={productFilters.search}
                    onChange={(e) => {
                      setProductFilters({ ...productFilters, search: e.target.value })
                      setProductPage(0)
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                  <select
                    value={productFilters.status}
                    onChange={(e) => {
                      setProductFilters({ ...productFilters, status: e.target.value })
                      setProductPage(0)
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="">All Status</option>
                    <option value="APPROVED">Approved</option>
                    <option value="PENDING">Pending</option>
                    <option value="BLOCKED">Rejected</option>
                  </select>
                  <button
                    onClick={() => { setProductFilters({ status: '', search: '' }); setProductPage(0); }}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    Clear Filters
                  </button>
                </div>

                {loading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="animate-pulse p-4 border rounded-lg">
                        <div className="h-4 bg-gray-300 rounded mb-2"></div>
                        <div className="h-3 bg-gray-300 rounded w-3/4"></div>
                      </div>
                    ))}
                  </div>
                ) : products.length > 0 ? (
                  <>
                    <div className="space-y-4">
                      {products.map((product) => (
                        <div key={product.id} className="p-4 border rounded-lg hover:bg-gray-50">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-900">{product.name}</h4>
                              <p className="text-sm text-gray-600 line-clamp-2 mt-1">{product.description}</p>
                              <div className="flex items-center space-x-3 mt-2">
                                <span className="text-sm font-medium text-primary-600">₹{product.price}</span>
                                <span className="text-xs text-gray-500">• {product.category?.name}</span>
                                <span className="text-xs text-gray-500">• By {product.seller?.fullName}</span>
                                <span className={`text-xs px-2 py-1 rounded-full ${product.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                                    product.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                                      'bg-red-100 text-red-800'
                                  }`}>
                                  {product.status === 'BLOCKED' ? 'REJECTED' : product.status}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2 ml-4">
                              <button
                                onClick={() => setSelectedProduct(product)}
                                className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors flex items-center"
                              >
                                <Eye className="h-4 w-4 mr-1" />
                                View
                              </button>
                              {product.status === 'PENDING' && (
                                <button
                                  onClick={() => handleApproveProduct(product.id)}
                                  className="px-3 py-1 text-sm bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors flex items-center"
                                >
                                  <Check className="h-4 w-4 mr-1" />
                                  Approve
                                </button>
                              )}
                              {product.status !== 'BLOCKED' && (
                                <button
                                  onClick={() => setBlockConfirmProduct(product)}
                                  className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors flex items-center"
                                >
                                  <X className="h-4 w-4 mr-1" />
                                  Reject
                                </button>
                              )}
                              <button
                                onClick={() => setDeleteConfirmProduct(product)}
                                className="px-3 py-1 text-sm bg-gray-700 text-white rounded-lg hover:bg-gray-800 transition-colors"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Pagination */}
                    {totalProductPages > 1 && (
                      <div className="flex items-center justify-center space-x-2 mt-6">
                        <button
                          onClick={() => setProductPage(Math.max(0, productPage - 1))}
                          disabled={productPage === 0}
                          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Previous
                        </button>
                        <span className="text-sm text-gray-600">
                          Page {productPage + 1} of {totalProductPages}
                        </span>
                        <button
                          onClick={() => setProductPage(Math.min(totalProductPages - 1, productPage + 1))}
                          disabled={productPage >= totalProductPages - 1}
                          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Next
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-12">
                    <Package className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600">No products found</p>
                  </div>
                )}
              </div>
            )}

            {/* Product Details Modal */}
            {selectedProduct && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-semibold text-gray-900">Product Details</h3>
                      <button
                        onClick={() => setSelectedProduct(null)}
                        className="text-gray-500 hover:text-gray-700"
                      >
                        <X className="h-6 w-6" />
                      </button>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium text-gray-700">Product Name</label>
                        <p className="text-gray-900">{selectedProduct.name}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Description</label>
                        <p className="text-gray-900">{selectedProduct.description}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium text-gray-700">Price</label>
                          <p className="text-gray-900">₹{selectedProduct.price}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-700">Category</label>
                          <p className="text-gray-900">{selectedProduct.category?.name}</p>
                        </div>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Status</label>
                        <p className={`inline-block px-2 py-1 rounded-full text-sm ${selectedProduct.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                            selectedProduct.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-red-100 text-red-800'
                          }`}>
                          {selectedProduct.status === 'BLOCKED' ? 'REJECTED' : selectedProduct.status}
                        </p>
                      </div>
                      <div className="border-t pt-4">
                        <label className="text-sm font-medium text-gray-700 mb-2 block">Seller Information</label>
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <p className="text-gray-900 font-medium">{selectedProduct.seller?.fullName}</p>
                          <p className="text-sm text-gray-600">{selectedProduct.seller?.email}</p>
                          <p className="text-sm text-gray-600">Username: {selectedProduct.seller?.username}</p>
                        </div>
                      </div>
                      <div className="flex space-x-2 pt-4">
                        {selectedProduct.status === 'PENDING' && (
                          <button
                            onClick={() => handleApproveProduct(selectedProduct.id)}
                            className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                          >
                            Approve Product
                          </button>
                        )}
                        {selectedProduct.status !== 'BLOCKED' && (
                          <button
                            onClick={() => setBlockConfirmProduct(selectedProduct)}
                            className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                          >
                            Reject Product
                          </button>
                        )}
                        <button
                          onClick={() => setDeleteConfirmProduct(selectedProduct)}
                          className="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-800 transition-colors"
                        >
                          Delete Product
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'analytics' && (
              <div className="space-y-6">
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-6">Platform Analytics</h3>

                  {/* Key Metrics */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm text-blue-600 font-medium">Total Sales</p>
                        <IndianRupee className="h-5 w-5 text-blue-600" />
                      </div>
                      <p className="text-3xl font-bold text-blue-900">₹{analytics.totalSales || 0}</p>
                      <p className="text-xs text-blue-600 mt-1">Coming soon</p>
                    </div>

                    <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm text-green-600 font-medium">Total Orders</p>
                        <Package className="h-5 w-5 text-green-600" />
                      </div>
                      <p className="text-3xl font-bold text-green-900">{analytics.totalOrders || 0}</p>
                      <p className="text-xs text-green-600 mt-1">Coming soon</p>
                    </div>

                    <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-6">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm text-purple-600 font-medium">Total Products</p>
                        <Package className="h-5 w-5 text-purple-600" />
                      </div>
                      <p className="text-3xl font-bold text-purple-900">{analytics.totalProducts || 0}</p>
                      <p className="text-xs text-purple-600 mt-1">{analytics.approvedProducts || 0} approved</p>
                    </div>

                    <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-6">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm text-orange-600 font-medium">Total Users</p>
                        <Users className="h-5 w-5 text-orange-600" />
                      </div>
                      <p className="text-3xl font-bold text-orange-900">{analytics.totalUsers || 0}</p>
                      <p className="text-xs text-orange-600 mt-1">{analytics.totalCustomers || 0} customers</p>
                    </div>
                  </div>

                  {/* Product Uploads Over Time */}
                  <div className="mb-8">
                    <h4 className="text-md font-semibold text-gray-900 mb-4">Product Uploads</h4>
                    <div className="bg-gray-50 rounded-lg p-6">
                      <div className="grid grid-cols-3 gap-4">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-gray-900">{analytics.totalProducts || 0}</p>
                          <p className="text-sm text-gray-600">Total Products</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-green-600">{analytics.approvedProducts || 0}</p>
                          <p className="text-sm text-gray-600">Approved</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-yellow-600">{analytics.pendingProducts || 0}</p>
                          <p className="text-sm text-gray-600">Pending</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Seller Performance */}
                  <div className="mb-8">
                    <h4 className="text-md font-semibold text-gray-900 mb-4">Seller Performance</h4>
                    <div className="bg-gray-50 rounded-lg p-6">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-gray-900">{analytics.totalSellers || 0}</p>
                          <p className="text-sm text-gray-600">Total Sellers</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-green-600">{analytics.activeSellers || 0}</p>
                          <p className="text-sm text-gray-600">Active Sellers</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* User Growth Trends */}
                  <div>
                    <h4 className="text-md font-semibold text-gray-900 mb-4">User Growth</h4>
                    <div className="bg-gray-50 rounded-lg p-6">
                      <div className="grid grid-cols-3 gap-4">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-gray-900">{analytics.totalUsers || 0}</p>
                          <p className="text-sm text-gray-600">Total Users</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-blue-600">{analytics.totalCustomers || 0}</p>
                          <p className="text-sm text-gray-600">Customers</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-green-600">{analytics.totalSellers || 0}</p>
                          <p className="text-sm text-gray-600">Sellers</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-6">
                {/* Category Management */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-6">Category Management</h3>

                  {/* Add New Category */}
                  <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                    <h4 className="text-md font-medium text-gray-900 mb-4">Add New Category</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <input
                        type="text"
                        placeholder="Category Name"
                        value={newCategory.name}
                        onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                      <input
                        type="text"
                        placeholder="Description"
                        value={newCategory.description}
                        onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                      <button
                        onClick={handleCreateCategory}
                        className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                      >
                        Add Category
                      </button>
                    </div>
                  </div>

                  {/* Categories List */}
                  <div className="space-y-3">
                    {categories.map((category) => (
                      <div key={category.id} className="p-4 border rounded-lg hover:bg-gray-50">
                        {editingCategory?.id === category.id ? (
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <input
                              type="text"
                              value={editingCategory.name}
                              onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            />
                            <input
                              type="text"
                              value={editingCategory.description}
                              onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value })}
                              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            />
                            <div className="flex space-x-2">
                              <button
                                onClick={handleUpdateCategory}
                                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                              >
                                Save
                              </button>
                              <button
                                onClick={() => setEditingCategory(null)}
                                className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="font-semibold text-gray-900">{category.name}</h4>
                              <p className="text-sm text-gray-600">{category.description}</p>
                            </div>
                            <div className="flex space-x-2">
                              <button
                                onClick={() => setEditingCategory(category)}
                                className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteCategory(category.id)}
                                className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Platform Settings */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-6">Platform Settings</h3>
                  <div className="space-y-4">
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Commission Percentage</label>
                      <input
                        type="number"
                        placeholder="0"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        disabled
                      />
                      <p className="text-xs text-gray-500 mt-1">Coming soon</p>
                    </div>
                  </div>
                </div>

                {/* Security Settings */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-6">Security Settings</h3>
                  <div className="space-y-4">
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-600">Security settings and role management features coming soon</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Block Confirmation Modal */}
        {blockConfirmProduct && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <div className="flex items-center justify-center w-12 h-12 bg-red-100 rounded-full mx-auto mb-4">
                <X className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 text-center mb-2">Reject Product</h3>
              <p className="text-gray-600 text-center mb-6">
                Are you sure you want to reject "{blockConfirmProduct.name}"? This will block the product from being visible to customers.
              </p>
              <div className="flex space-x-3">
                <button
                  onClick={() => setBlockConfirmProduct(null)}
                  className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleBlockProduct(blockConfirmProduct.id)}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Reject
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deleteConfirmProduct && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <div className="flex items-center justify-center w-12 h-12 bg-red-100 rounded-full mx-auto mb-4">
                <Package className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 text-center mb-2">Delete Product</h3>
              <p className="text-gray-600 text-center mb-6">
                Are you sure you want to permanently delete "{deleteConfirmProduct.name}"? This action cannot be undone.
              </p>
              <div className="flex space-x-3">
                <button
                  onClick={() => setDeleteConfirmProduct(null)}
                  className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDeleteProduct(deleteConfirmProduct.id)}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminDashboard