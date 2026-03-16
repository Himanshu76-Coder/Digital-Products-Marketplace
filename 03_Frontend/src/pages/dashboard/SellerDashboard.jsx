import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Package, TrendingUp, Edit, Trash2, Upload, X, BarChart3, Settings, LogOut, IndianRupee } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { productService } from '../../services/productService'
import { categoryService } from '../../services/categoryService'
import { sellerService } from '../../services/sellerService'
import { toast } from 'react-hot-toast'
import { useForm } from 'react-hook-form'

function SellerDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('overview')
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [stats, setStats] = useState({})
  const [loading, setLoading] = useState(false)
  const [productFile, setProductFile] = useState(null)
  const [productImage, setProductImage] = useState(null)
  const [productFilter, setProductFilter] = useState('')
  const [productPage, setProductPage] = useState(0)
  const [totalProductPages, setTotalProductPages] = useState(0)
  const [viewProduct, setViewProduct] = useState(null)
  const [editProduct, setEditProduct] = useState(null)
  const [deleteProductId, setDeleteProductId] = useState(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm()

  const tabs = [
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'products', label: 'My Products', icon: Package },
    { id: 'add-product', label: 'Add Product', icon: Plus },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings }
  ]

  useEffect(() => {
    if (activeTab === 'overview') {
      loadStats()
      loadProducts()
    } else if (activeTab === 'products') {
      loadProducts()
    } else if (activeTab === 'add-product') {
      loadCategories()
    }
    if (editProduct && categories.length === 0) {
      loadCategories()
    }
  }, [activeTab, productFilter, productPage, editProduct])

  const loadStats = async () => {
    try {
      const response = await sellerService.getStats()
      setStats(response.data || {})
    } catch (error) {
      console.error('Failed to load stats:', error)
      if (error.response?.data?.message?.includes('pending')) {
        toast.error('Your seller account is pending admin approval')
      }
    }
  }

  const loadProducts = async () => {
    setLoading(true)
    try {
      const params = { page: productPage, size: 10 }
      if (productFilter) params.status = productFilter
      
      const response = await sellerService.getProducts(params)
      setProducts(response.data?.content || [])
      setTotalProductPages(response.data?.totalPages || 0)
    } catch (error) {
      console.error('Failed to load products:', error)
      if (error.response?.data?.message?.includes('pending')) {
        toast.error('Your seller account is pending admin approval')
      } else {
        toast.error('Failed to load products')
      }
    } finally {
      setLoading(false)
    }
  }

  const loadCategories = async () => {
    try {
      const response = await categoryService.getAllCategories()
      console.log('Categories response:', response)
      if (response && response.data) {
        setCategories(response.data)
      } else if (response && Array.isArray(response)) {
        setCategories(response)
      } else {
        console.warn('Unexpected categories response format:', response)
        setCategories([])
      }
    } catch (error) {
      console.error('Failed to load categories:', error)
      // Don't show error toast, just use default categories
      setCategories([])
    }
  }

  const handleDeleteProduct = async () => {
    if (!deleteProductId) return
    
    try {
      await productService.deleteProduct(deleteProductId)
      toast.success('Product deleted successfully')
      setDeleteProductId(null)
      loadProducts()
      loadStats()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete product')
    }
  }

  const handleUpdateProduct = async (data) => {
    setLoading(true)
    try {
      await productService.updateProduct(editProduct.id, data)
      toast.success('Product updated successfully')
      setEditProduct(null)
      loadProducts()
      loadStats()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update product')
    } finally {
      setLoading(false)
    }
  }

  const handleAddProduct = async (data) => {
    if (!productFile) {
      toast.error('Please select a product file')
      return
    }

    const allowedTypes = ['pdf', 'zip', 'rar', 'doc', 'docx', 'txt']
    const fileExtension = productFile.name.split('.').pop().toLowerCase()
    if (!allowedTypes.includes(fileExtension)) {
      toast.error('Invalid file type. Please upload PDF, ZIP, RAR, DOC, DOCX, or TXT files only.')
      return
    }

    if (productFile.size > 100 * 1024 * 1024) {
      toast.error('File size must be less than 100MB')
      return
    }

    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('name', data.name)
      formData.append('description', data.description || '')
      formData.append('price', data.price)
      formData.append('categoryId', data.categoryId)
      formData.append('file', productFile)
      if (productImage) {
        formData.append('image', productImage)
      }

      await productService.createProduct(formData)
      
      toast.success('Product added successfully! Pending admin approval.')
      reset()
      setProductFile(null)
      setProductImage(null)
      setActiveTab('products')
    } catch (error) {
      console.error('Product creation error:', error)
      const errorMessage = error.response?.data?.message || 
                          error.message ||
                          'Failed to add product. Please try again.'
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const categoryIcons = {
    'E-Books': '📚',
    'Images': '🖼️',
    'Audio Files': '🎵',
    'Graphics': '🎨'
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-full mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 2xl:px-20">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Seller Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage your digital products and sales</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                  <Package className="h-6 w-6 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{user?.fullName}</h3>
                  <p className="text-sm text-gray-600">Seller</p>
                </div>
              </div>
              <div className="mb-6">
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                  user?.status === 'ACTIVE' ? 'bg-green-100 text-green-800' :
                  user?.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {user?.status || 'PENDING'}
                </span>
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
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Package className="h-6 w-6 text-blue-600" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm text-gray-600">Total Products</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.totalProducts || 0}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                        <IndianRupee className="h-6 w-6 text-green-600" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm text-gray-600">Total Downloads</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.totalDownloads || 0}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                        <TrendingUp className="h-6 w-6 text-purple-600" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm text-gray-600">Approved Products</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.approvedProducts || 0}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                        <span className="text-orange-600 font-bold text-lg">⭐</span>
                      </div>
                      <div className="ml-4">
                        <p className="text-sm text-gray-600">Pending Products</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.pendingProducts || 0}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recent Sales */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
                  <div className="space-y-3">
                    {products.length > 0 ? (
                      products.slice(0, 3).map((product) => (
                        <div key={product.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                          <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                            <span className="text-xl">{categoryIcons[product.category?.name] || '📁'}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-900 truncate">{product.name}</p>
                            <p className="text-sm text-gray-600">
                              <span className={`inline-block px-2 py-0.5 rounded text-xs ${
                                product.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                                product.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                                {product.status === 'BLOCKED' ? 'REJECTED' : product.status}
                              </span>
                              <span className="ml-2 text-gray-500">• ₹{product.price}</span>
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8">
                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                          <Package className="h-6 w-6 text-gray-400" />
                        </div>
                        <p className="text-gray-500 text-sm">No products yet</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'products' && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">My Products</h3>
                  <button
                    onClick={() => setActiveTab('add-product')}
                    className="btn btn-primary"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Product
                  </button>
                </div>

                {/* Filter */}
                <div className="mb-6">
                  <select
                    value={productFilter}
                    onChange={(e) => {
                      setProductFilter(e.target.value)
                      setProductPage(0)
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="">All Products</option>
                    <option value="APPROVED">Approved</option>
                    <option value="PENDING">Pending</option>
                    <option value="BLOCKED">Rejected</option>
                  </select>
                </div>

                {loading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="animate-pulse flex items-center space-x-4 p-4 border rounded-lg">
                        <div className="w-16 h-16 bg-gray-300 rounded"></div>
                        <div className="flex-1">
                          <div className="h-4 bg-gray-300 rounded mb-2"></div>
                          <div className="h-3 bg-gray-300 rounded w-3/4"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : products.length === 0 ? (
                  <div className="text-center py-12">
                    <Package className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4">
                      {productFilter ? 'No products found with this filter' : "You haven't added any products yet"}
                    </p>
                    {!productFilter && (
                      <button
                        onClick={() => setActiveTab('add-product')}
                        className="btn btn-primary"
                      >
                        Add Your First Product
                      </button>
                    )}
                  </div>
                ) : (
                  <>
                    <div className="space-y-4">
                      {products.map((product) => (
                        <div key={product.id} className="flex items-center space-x-4 p-4 border rounded-lg hover:bg-gray-50">
                          <div className="w-16 h-16 bg-gradient-to-br from-primary-100 to-primary-200 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">
                              {categoryIcons[product.category?.name] || '📁'}
                            </span>
                          </div>
                          
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900">{product.name}</h4>
                            <p className="text-sm text-gray-600 line-clamp-1">{product.description}</p>
                            <div className="flex items-center space-x-4 mt-1">
                              <span className="text-sm font-medium text-primary-600">₹{product.price}</span>
                              <span className="text-xs text-gray-500">• {product.category?.name}</span>
                              <span className={`text-xs px-2 py-1 rounded-full ${
                                product.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                                product.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                                {product.status === 'BLOCKED' ? 'REJECTED' : product.status}
                              </span>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <button 
                              onClick={() => setViewProduct(product)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" 
                              title="View"
                            >
                              <Package className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => setEditProduct(product)}
                              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors" 
                              title="Edit"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => setDeleteProductId(product.id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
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
                )}
              </div>
            )}

            {activeTab === 'add-product' && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Add New Product</h3>
                
                {user?.status === 'PENDING' ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-yellow-600 text-2xl">⏳</span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Account Pending Approval</h3>
                    <p className="text-gray-600 mb-4">
                      Your seller account is awaiting admin approval. You'll be able to add products once approved.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit(handleAddProduct)} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Product Name *
                      </label>
                      <input
                        {...register('name', { required: 'Product name is required' })}
                        type="text"
                        className="input"
                        placeholder="Enter product name"
                      />
                      {errors.name && (
                        <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Category *
                      </label>
                      <select
                        {...register('categoryId', { required: 'Category is required' })}
                        className="input"
                      >
                        <option value="">Select category</option>
                        {categories.length > 0 ? (
                          categories.map((category) => (
                            <option key={category.id} value={category.id}>
                              {category.name}
                            </option>
                          ))
                        ) : (
                          <>
                            <option value="1">E-Books</option>
                            <option value="2">Images</option>
                            <option value="3">Audio Files</option>
                            <option value="4">Graphics</option>
                          </>
                        )}
                      </select>
                      {errors.categoryId && (
                        <p className="mt-1 text-sm text-red-600">{errors.categoryId.message}</p>
                      )}
                      {categories.length === 0 && (
                        <p className="mt-1 text-xs text-gray-500">Using default categories</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <textarea
                      {...register('description')}
                      rows={4}
                      className="input"
                      placeholder="Describe your product..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Price (₹) *
                    </label>
                    <input
                      {...register('price', {
                        required: 'Price is required',
                        min: { value: 0.01, message: 'Price must be greater than 0' }
                      })}
                      type="number"
                      step="0.01"
                      className="input"
                      placeholder="0.00"
                    />
                    {errors.price && (
                      <p className="mt-1 text-sm text-red-600">{errors.price.message}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Product File *
                      </label>
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary-400 transition-colors">
                        <input
                          type="file"
                          onChange={(e) => setProductFile(e.target.files[0])}
                          className="hidden"
                          id="product-file"
                          accept=".pdf,.zip,.rar,.doc,.docx,.txt"
                          key={productFile ? 'file-selected' : 'file-empty'}
                        />
                        <label htmlFor="product-file" className="cursor-pointer">
                          <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                          <p className="text-sm text-gray-600">
                            {productFile ? productFile.name : 'Click to upload product file'}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            PDF, ZIP, RAR, DOC, TXT files
                          </p>
                        </label>
                        {productFile && (
                          <button
                            type="button"
                            onClick={() => {
                              setProductFile(null)
                              document.getElementById('product-file').value = ''
                            }}
                            className="mt-2 text-red-600 hover:text-red-800"
                          >
                            <X className="h-4 w-4 inline" /> Remove
                          </button>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Product Image (Optional)
                      </label>
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary-400 transition-colors">
                        <input
                          type="file"
                          onChange={(e) => setProductImage(e.target.files[0])}
                          className="hidden"
                          id="product-image"
                          accept="image/*"
                          key={productImage ? 'image-selected' : 'image-empty'}
                        />
                        <label htmlFor="product-image" className="cursor-pointer">
                          <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                          <p className="text-sm text-gray-600">
                            {productImage ? productImage.name : 'Click to upload image'}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            JPG, PNG, GIF files
                          </p>
                        </label>
                        {productImage && (
                          <button
                            type="button"
                            onClick={() => {
                              setProductImage(null)
                              document.getElementById('product-image').value = ''
                            }}
                            className="mt-2 text-red-600 hover:text-red-800"
                          >
                            <X className="h-4 w-4 inline" /> Remove
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end space-x-4 pt-6 border-t">
                    <button
                      type="button"
                      onClick={() => setActiveTab('products')}
                      className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? 'Adding Product...' : 'Add Product'}
                    </button>
                  </div>
                </form>
                )}
              </div>
            )}

            {activeTab === 'analytics' && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Sales Analytics</h3>
                {user?.status === 'PENDING' ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-yellow-600 text-2xl">⏳</span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Account Pending Approval</h3>
                    <p className="text-gray-600">Analytics will be available once your seller account is approved.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Key Metrics */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                      <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-sm text-green-600 font-medium">Total Earnings</p>
                          <IndianRupee className="h-5 w-5 text-green-600" />
                        </div>
                        <p className="text-3xl font-bold text-green-900">₹0</p>
                        <p className="text-xs text-green-600 mt-1">Coming soon</p>
                      </div>
                      
                      <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-sm text-blue-600 font-medium">Total Products</p>
                          <Package className="h-5 w-5 text-blue-600" />
                        </div>
                        <p className="text-3xl font-bold text-blue-900">{stats.totalProducts || 0}</p>
                        <p className="text-xs text-blue-600 mt-1">{stats.approvedProducts || 0} approved</p>
                      </div>
                      
                      <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-6">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-sm text-purple-600 font-medium">Total Downloads</p>
                          <TrendingUp className="h-5 w-5 text-purple-600" />
                        </div>
                        <p className="text-3xl font-bold text-purple-900">{stats.totalDownloads || 0}</p>
                        <p className="text-xs text-purple-600 mt-1">All time</p>
                      </div>
                      
                      <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-6">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-sm text-orange-600 font-medium">Approval Rate</p>
                          <span className="text-orange-600 text-xl">✓</span>
                        </div>
                        <p className="text-3xl font-bold text-orange-900">
                          {stats.totalProducts > 0 ? Math.round((stats.approvedProducts / stats.totalProducts) * 100) : 0}%
                        </p>
                        <p className="text-xs text-orange-600 mt-1">Product approval</p>
                      </div>
                    </div>

                    {/* Downloads per Product */}
                    <div className="bg-white border rounded-lg p-6">
                      <h4 className="text-md font-semibold text-gray-900 mb-4">Downloads per Product</h4>
                      {products.length > 0 ? (
                        <div className="space-y-3">
                          {products.slice(0, 5).map((product) => (
                            <div key={product.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                              <div className="flex items-center space-x-3">
                                <span className="text-2xl">{categoryIcons[product.category?.name] || '📁'}</span>
                                <div>
                                  <p className="font-medium text-gray-900">{product.name}</p>
                                  <p className="text-xs text-gray-500">{product.category?.name}</p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-lg font-bold text-primary-600">{product.downloadCount || 0}</p>
                                <p className="text-xs text-gray-500">downloads</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-center text-gray-500 py-8">No products yet</p>
                      )}
                    </div>

                    {/* Sales Over Time */}
                    <div className="bg-white border rounded-lg p-6">
                      <h4 className="text-md font-semibold text-gray-900 mb-4">Sales Over Time</h4>
                      <div className="text-center py-8 text-gray-500">
                        <TrendingUp className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                        <p>Sales tracking coming soon</p>
                      </div>
                    </div>

                    {/* Best Selling Products */}
                    <div className="bg-white border rounded-lg p-6">
                      <h4 className="text-md font-semibold text-gray-900 mb-4">Best Selling Products</h4>
                      <div className="text-center py-8 text-gray-500">
                        <Package className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                        <p>Sales data coming soon</p>
                      </div>
                    </div>

                    {/* Product Status Breakdown */}
                    <div className="bg-gray-50 rounded-lg p-6">
                      <h4 className="font-semibold text-gray-900 mb-4">Product Status Breakdown</h4>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-green-600">{stats.approvedProducts || 0}</p>
                          <p className="text-sm text-gray-600">Approved</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-yellow-600">{stats.pendingProducts || 0}</p>
                          <p className="text-sm text-gray-600">Pending</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-gray-900">{stats.totalProducts || 0}</p>
                          <p className="text-sm text-gray-600">Total</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-6">
                {/* Account Information */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-6">Account Information</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                      <input
                        type="text"
                        value={user?.fullName || ''}
                        disabled
                        className="input bg-gray-50"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                      <input
                        type="email"
                        value={user?.email || ''}
                        disabled
                        className="input bg-gray-50"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
                      <input
                        type="text"
                        value={user?.username || ''}
                        disabled
                        className="input bg-gray-50"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Account Status</label>
                      <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                        user?.status === 'ACTIVE' ? 'bg-green-100 text-green-800' :
                        user?.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {user?.status || 'PENDING'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Security Settings */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-6">Security Settings</h3>
                  <div className="space-y-4">
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-600">Password change and security features coming soon</p>
                    </div>
                  </div>
                </div>

                {/* Platform Preferences */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-6">Platform Preferences</h3>
                  <div className="space-y-4">
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-600">Notification and preference settings coming soon</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* View Product Modal */}
        {viewProduct && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold text-gray-900">Product Details</h3>
                  <button onClick={() => setViewProduct(null)} className="text-gray-500 hover:text-gray-700">
                    <X className="h-6 w-6" />
                  </button>
                </div>
                <div className="space-y-4">
                  {viewProduct.imageUrl && (
                    <div className="w-full h-48 bg-gray-100 rounded-lg overflow-hidden">
                      <img src={viewProduct.imageUrl} alt={viewProduct.name} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div>
                    <label className="text-sm font-medium text-gray-700">Product Name</label>
                    <p className="text-gray-900 mt-1">{viewProduct.name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Description</label>
                    <p className="text-gray-900 mt-1">{viewProduct.description}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700">Price</label>
                      <p className="text-gray-900 mt-1">₹{viewProduct.price}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Category</label>
                      <p className="text-gray-900 mt-1">{viewProduct.category?.name}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700">File Type</label>
                      <p className="text-gray-900 mt-1 uppercase">{viewProduct.fileType}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Downloads</label>
                      <p className="text-gray-900 mt-1">{viewProduct.downloadCount || 0}</p>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Status</label>
                    <p className="mt-1">
                      <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                        viewProduct.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                        viewProduct.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {viewProduct.status === 'BLOCKED' ? 'REJECTED' : viewProduct.status}
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Edit Product Modal */}
        {editProduct && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold text-gray-900">Edit Product</h3>
                  <button onClick={() => setEditProduct(null)} className="text-gray-500 hover:text-gray-700">
                    <X className="h-6 w-6" />
                  </button>
                </div>
                <form onSubmit={(e) => {
                  e.preventDefault()
                  const formData = new FormData(e.target)
                  handleUpdateProduct({
                    name: formData.get('name'),
                    description: formData.get('description'),
                    price: formData.get('price'),
                    categoryId: formData.get('categoryId')
                  })
                }} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Product Name *</label>
                    <input
                      type="text"
                      name="name"
                      defaultValue={editProduct.name}
                      className="input"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                    <textarea
                      name="description"
                      defaultValue={editProduct.description}
                      rows={4}
                      className="input"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Price (₹) *</label>
                      <input
                        type="number"
                        name="price"
                        step="0.01"
                        defaultValue={editProduct.price}
                        className="input"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
                      <select
                        name="categoryId"
                        defaultValue={editProduct.category?.id}
                        className="input"
                        required
                      >
                        {categories.length > 0 ? (
                          categories.map((category) => (
                            <option key={category.id} value={category.id}>
                              {category.name}
                            </option>
                          ))
                        ) : (
                          <>
                            <option value="1">E-Books</option>
                            <option value="2">Images</option>
                            <option value="3">Audio Files</option>
                            <option value="4">Graphics</option>
                          </>
                        )}
                      </select>
                    </div>
                  </div>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-sm text-blue-800">Note: File cannot be changed after upload</p>
                  </div>
                  <div className="flex items-center justify-end space-x-3 pt-4 border-t">
                    <button
                      type="button"
                      onClick={() => setEditProduct(null)}
                      className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50"
                    >
                      {loading ? 'Updating...' : 'Update Product'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deleteProductId && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <div className="flex items-center justify-center w-12 h-12 bg-red-100 rounded-full mx-auto mb-4">
                <Trash2 className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 text-center mb-2">Delete Product</h3>
              <p className="text-gray-600 text-center mb-6">
                Are you sure you want to delete this product? This action cannot be undone.
              </p>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setDeleteProductId(null)}
                  className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteProduct}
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

export default SellerDashboard