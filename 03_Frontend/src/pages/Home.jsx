import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Download, Users, Shield, Award, BookOpen, Image, Music, Palette } from 'lucide-react'
import { productService } from '../services/productService'
import { categoryService } from '../services/categoryService'

function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [productsResponse, categoriesResponse] = await Promise.all([
        productService.getFeaturedProducts(),
        categoryService.getAllCategories()
      ])
      
      setFeaturedProducts(productsResponse.data || [])
      setCategories(categoriesResponse.data || [])
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setLoading(false)
    }
  }

  const categoryIcons = {
    'E-Books': BookOpen,
    'Images': Image,
    'Audio Files': Music,
    'Graphics': Palette
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 text-white">
        <div className="max-w-full mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 2xl:px-20 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
                Discover Premium
                <span className="block text-yellow-300">Digital Products</span>
              </h1>
              <p className="text-xl mb-8 text-blue-100">
                Your one-stop marketplace for high-quality e-books, images, audio files, 
                and graphics. Created by talented professionals worldwide.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/products" className="btn bg-white text-primary-600 hover:bg-gray-100 px-8 py-3 text-lg">
                  Browse Products
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
                <Link to="/register" className="btn border-2 border-white text-white hover:bg-white hover:text-primary-600 px-8 py-3 text-lg">
                  Become a Seller
                </Link>
              </div>
            </div>
            
            <div className="relative">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 transform rotate-3">
                    <div className="text-4xl mb-2">📚</div>
                    <h3 className="font-semibold">E-Books</h3>
                    <p className="text-sm text-blue-100">Premium guides & tutorials</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 transform -rotate-2">
                    <div className="text-4xl mb-2">🎵</div>
                    <h3 className="font-semibold">Audio Files</h3>
                    <p className="text-sm text-blue-100">Music & sound effects</p>
                  </div>
                </div>
                <div className="space-y-4 mt-8">
                  <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 transform -rotate-1">
                    <div className="text-4xl mb-2">🖼️</div>
                    <h3 className="font-semibold">Images</h3>
                    <p className="text-sm text-blue-100">Stock photos & illustrations</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 transform rotate-2">
                    <div className="text-4xl mb-2">🎨</div>
                    <h3 className="font-semibold">Graphics</h3>
                    <p className="text-sm text-blue-100">Templates & designs</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section id="categories" className="py-16 bg-white">
        <div className="max-w-full mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 2xl:px-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Browse Categories</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.length > 0 ? (
              categories.map((category) => {
                return (
                  <Link
                    key={category.id}
                    to={`/products?category=${category.id}`}
                    className="group bg-gray-50 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300"
                  >
                    <div className="h-32 bg-gray-200">
                      {category.imageUrl ? (
                        <img
                          src={category.imageUrl}
                          alt={category.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center">
                          <span className="text-5xl">
                            {category.name === 'E-Books' ? '📚' :
                             category.name === 'Images' ? '🖼️' :
                             category.name === 'Audio Files' ? '🎵' :
                             category.name === 'Graphics' ? '🎨' : '📁'}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="p-6 text-center">
                      <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-primary-600">
                        {category.name}
                      </h3>
                      <p className="text-gray-600 group-hover:text-primary-700">
                        {category.description}
                      </p>
                    </div>
                  </Link>
                )
              })
            ) : (
              // Fallback categories if API fails
              [
                { id: 1, name: 'E-Books', description: 'Digital books, guides, and PDF publications' },
                { id: 2, name: 'Images', description: 'Stock photos, illustrations, and digital images' },
                { id: 3, name: 'Audio Files', description: 'Music tracks, sound effects, and audio recordings' },
                { id: 4, name: 'Graphics', description: 'Design assets such as icons, banners, and templates' }
              ].map((category) => {
                return (
                  <Link
                    key={category.id}
                    to={`/products?category=${category.id}`}
                    className="group bg-gray-50 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300"
                  >
                    <div className="h-32 bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center">
                      <span className="text-5xl">
                        {category.name === 'E-Books' ? '📚' :
                         category.name === 'Images' ? '🖼️' :
                         category.name === 'Audio Files' ? '🎵' :
                         category.name === 'Graphics' ? '🎨' : '📁'}
                      </span>
                    </div>
                    <div className="p-6 text-center">
                      <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-primary-600">
                        {category.name}
                      </h3>
                      <p className="text-gray-600 group-hover:text-primary-700">
                        {category.description}
                      </p>
                    </div>
                  </Link>
                )
              })
            )}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-full mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 2xl:px-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Featured Products</h2>
          </div>
          
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="card animate-pulse">
                  <div className="h-48 bg-gray-300 rounded-t-lg"></div>
                  <div className="p-4">
                    <div className="h-4 bg-gray-300 rounded mb-2"></div>
                    <div className="h-3 bg-gray-300 rounded mb-4"></div>
                    <div className="h-6 bg-gray-300 rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.slice(0, 4).map((product) => {
                return (
                  <Link
                    key={product.id}
                    to={`/products/${product.id}`}
                    className="card hover:shadow-xl transition-shadow duration-300"
                  >
                    <div className="h-48 bg-gray-200 rounded-t-lg overflow-hidden">
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center">
                          <span className="text-6xl">
                            {product.category?.name === 'E-Books' ? '📚' :
                             product.category?.name === 'Images' ? '🖼️' :
                             product.category?.name === 'Audio Files' ? '🎵' :
                             product.category?.name === 'Graphics' ? '🎨' : '📁'}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                        {product.name}
                      </h3>
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                        {product.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-2xl font-bold text-primary-600">
                          ₹{product.price}
                        </span>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
          
          <div className="text-center mt-8">
            <Link to="/products" className="btn btn-primary px-8 py-3">
              View All Products
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-16 bg-white">
        <div className="max-w-full mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 2xl:px-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Choose DigitalMarket ?</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Secure & Safe</h3>
              <p className="text-gray-600">
                All transactions are protected with industry-standard security measures.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Download className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Instant Download</h3>
              <p className="text-gray-600">
                Get immediate access to your purchased digital products.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Quality Community</h3>
              <p className="text-gray-600">
                Connect with talented creators and discover amazing digital products.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Premium Quality</h3>
              <p className="text-gray-600">
                Curated collection of high-quality digital products from verified sellers.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home