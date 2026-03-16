import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { categoryService } from '../services/categoryService'

function Categories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadCategories()
  }, [])

  const loadCategories = async () => {
    try {
      const response = await categoryService.getAllCategories()
      setCategories(response.data || [])
    } catch (error) {
      console.error('Failed to load categories:', error)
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

  const fallbackCategories = [
    { id: 1, name: 'E-Books', description: 'Digital books, guides, and PDF publications' },
    { id: 2, name: 'Images', description: 'Stock photos, illustrations, and digital images' },
    { id: 3, name: 'Audio Files', description: 'Music tracks, sound effects, and audio recordings' },
    { id: 4, name: 'Graphics', description: 'Design assets such as icons, banners, and templates' }
  ]

  const displayCategories = categories.length > 0 ? categories : fallbackCategories

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-full mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 2xl:px-20">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Browse Categories</h1>
          <p className="text-lg text-gray-600">Explore our wide range of digital product categories</p>
        </div>
        
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl p-8 shadow-md animate-pulse">
                <div className="w-16 h-16 bg-gray-300 rounded-full mx-auto mb-4"></div>
                <div className="h-6 bg-gray-300 rounded mb-2"></div>
                <div className="h-4 bg-gray-300 rounded"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayCategories.map((category) => (
              <Link
                key={category.id}
                to={`/products?category=${category.id}`}
                className="group bg-white rounded-xl p-8 text-center hover:bg-primary-50 hover:shadow-xl transition-all duration-300 shadow-md"
              >
                <div className="text-6xl mb-4">
                  {categoryIcons[category.name] || '📁'}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3 group-hover:text-primary-600">
                  {category.name}
                </h3>
                <p className="text-gray-600 group-hover:text-primary-700">
                  {category.description}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Categories