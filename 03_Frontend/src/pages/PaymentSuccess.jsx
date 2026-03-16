import React from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { CheckCircle, Download, Home, ShoppingBag } from 'lucide-react'

function PaymentSuccess() {
  const navigate = useNavigate()
  const location = useLocation()
  const { orderId, amount, items } = location.state || {}

  if (!orderId) {
    navigate('/')
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 py-12">
      <div className="max-w-full mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 2xl:px-20">
        <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-100">
          {/* Success Icon */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
              <CheckCircle className="h-12 w-12 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Payment Successful!</h1>
            <p className="text-gray-600">Thank you for your purchase</p>
          </div>

          {/* Order Details */}
          <div className="border-t border-b border-gray-200 py-6 mb-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-600 mb-1">Order ID</p>
                <p className="text-lg font-semibold text-gray-900">#{orderId}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Amount Paid</p>
                <p className="text-lg font-semibold text-green-600">₹{amount?.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Payment Date</p>
                <p className="text-lg font-semibold text-gray-900">
                  {new Date().toLocaleDateString('en-IN', { 
                    year: 'numeric', 
                    month: 'short', 
                    day: 'numeric' 
                  })}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Payment Status</p>
                <span className="inline-block px-3 py-1 bg-green-100 text-green-800 text-sm font-semibold rounded-full">
                  Completed
                </span>
              </div>
            </div>
          </div>

          {/* Purchased Items */}
          {items && items.length > 0 && (
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Purchased Items</h3>
              <div className="space-y-3">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                        {item.product.imageUrl ? (
                          <img
                            src={item.product.imageUrl}
                            alt={item.product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center">
                            <span className="text-xl">📚</span>
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{item.product.name}</p>
                        <p className="text-sm text-gray-600">{item.product.category?.name}</p>
                      </div>
                    </div>
                    <p className="font-semibold text-gray-900">₹{item.product.price}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Download Notice */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-start">
              <Download className="h-5 w-5 text-blue-600 mr-3 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-semibold text-blue-900 mb-1">Your downloads are ready!</p>
                <p className="text-sm text-blue-800">
                  You can download your purchased products from your dashboard. Downloads are available for 30 days with up to 5 downloads per product.
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link
              to="/dashboard/customer"
              className="btn btn-primary py-3 text-center"
            >
              <Download className="h-5 w-5 mr-2 inline" />
              Go to Downloads
            </Link>
            <Link
              to="/products"
              className="btn btn-outline py-3 text-center"
            >
              <ShoppingBag className="h-5 w-5 mr-2 inline" />
              Continue Shopping
            </Link>
          </div>

          <div className="mt-6 text-center">
            <Link to="/" className="text-primary-600 hover:text-primary-700 text-sm flex items-center justify-center">
              <Home className="h-4 w-4 mr-1" />
              Back to Home
            </Link>
          </div>
        </div>

        {/* Additional Info */}
        <div className="mt-8 text-center text-sm text-gray-600">
          <p>A confirmation email has been sent to your registered email address.</p>
          <p className="mt-2">Need help? Contact our support team.</p>
        </div>
      </div>
    </div>
  )
}

export default PaymentSuccess
