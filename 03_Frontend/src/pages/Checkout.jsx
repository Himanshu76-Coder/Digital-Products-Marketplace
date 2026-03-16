import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { ShoppingBag, CreditCard, Wallet } from 'lucide-react'
import { toast } from 'react-hot-toast'

function Checkout() {
  const { items, total } = useCart()
  const navigate = useNavigate()
  const [paymentMethod, setPaymentMethod] = useState('card')

  const handleProceedToPayment = () => {
    if (!paymentMethod) {
      toast.error('Please select a payment method')
      return
    }
    navigate('/payment', { 
      state: { 
        paymentMethod, 
        total, 
        items 
      } 
    })
  }

  if (items.length === 0) {
    navigate('/cart')
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12">
      <div className="max-w-full mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 2xl:px-20">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Checkout</h1>
          <p className="text-gray-600">Complete your purchase securely</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Order Items & Payment */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Items */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                <ShoppingBag className="h-6 w-6 mr-2 text-primary-600" />
                Order Items
              </h2>
              <div className="space-y-4">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between py-4 border-b border-gray-100 last:border-0">
                    <div className="flex items-center gap-4 flex-1">
                      <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                        {item.product.imageUrl ? (
                          <img
                            src={item.product.imageUrl}
                            alt={item.product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center">
                            <span className="text-2xl">📚</span>
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">{item.product.name}</p>
                        <p className="text-sm text-gray-600">{item.product.category?.name}</p>
                      </div>
                    </div>
                    <p className="text-xl font-bold text-primary-600">₹{item.product.price}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                <CreditCard className="h-6 w-6 mr-2 text-primary-600" />
                Payment Method
              </h2>
              <div className="space-y-4">
                {/* Credit/Debit Card */}
                <label className="flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all hover:border-primary-300 ${
                  paymentMethod === 'card' ? 'border-primary-600 bg-primary-50' : 'border-gray-200'
                }">
                  <input
                    type="radio"
                    name="payment"
                    value="card"
                    checked={paymentMethod === 'card'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-5 h-5 text-primary-600"
                  />
                  <div className="ml-4 flex items-center flex-1">
                    <CreditCard className="h-6 w-6 text-gray-600 mr-3" />
                    <div>
                      <p className="font-semibold text-gray-900">Credit / Debit Card</p>
                      <p className="text-sm text-gray-600">Pay securely with your card</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/0/04/Visa.svg" alt="Visa" className="h-6" />
                    <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" alt="Mastercard" className="h-6" />
                  </div>
                </label>

                {/* UPI */}
                <label className="flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all hover:border-primary-300 ${
                  paymentMethod === 'upi' ? 'border-primary-600 bg-primary-50' : 'border-gray-200'
                }">
                  <input
                    type="radio"
                    name="payment"
                    value="upi"
                    checked={paymentMethod === 'upi'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-5 h-5 text-primary-600"
                  />
                  <div className="ml-4 flex items-center flex-1">
                    <Wallet className="h-6 w-6 text-gray-600 mr-3" />
                    <div>
                      <p className="font-semibold text-gray-900">UPI</p>
                      <p className="text-sm text-gray-600">Pay using Google Pay, PhonePe, Paytm</p>
                    </div>
                  </div>
                </label>

                {/* Net Banking */}
                <label className="flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all hover:border-primary-300 ${
                  paymentMethod === 'netbanking' ? 'border-primary-600 bg-primary-50' : 'border-gray-200'
                }">
                  <input
                    type="radio"
                    name="payment"
                    value="netbanking"
                    checked={paymentMethod === 'netbanking'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-5 h-5 text-primary-600"
                  />
                  <div className="ml-4 flex items-center flex-1">
                    <svg className="h-6 w-6 text-gray-600 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                    <div>
                      <p className="font-semibold text-gray-900">Net Banking</p>
                      <p className="text-sm text-gray-600">Pay via your bank account</p>
                    </div>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-8 border border-gray-100">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Order Summary</h2>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-base">
                  <span className="text-gray-600">Subtotal ({items.length} items)</span>
                  <span className="font-semibold text-gray-900">₹{total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-base">
                  <span className="text-gray-600">Processing Fee</span>
                  <span className="font-semibold text-green-600">FREE</span>
                </div>
                <div className="border-t pt-4">
                  <div className="flex justify-between">
                    <span className="text-lg font-semibold text-gray-900">Total</span>
                    <span className="text-2xl font-bold text-primary-600">₹{total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleProceedToPayment}
                disabled={!paymentMethod}
                className="w-full btn btn-primary py-4 text-lg font-semibold disabled:opacity-50 shadow-lg hover:shadow-xl transition-all"
              >
                <ShoppingBag className="h-5 w-5 mr-2" />
                Proceed to Payment
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Checkout
