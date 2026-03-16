import React, { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { CreditCard, Wallet, Lock, ArrowLeft } from 'lucide-react'
import { orderService } from '../services/orderService'
import { useCart } from '../context/CartContext'
import { toast } from 'react-hot-toast'

function Payment() {
  const navigate = useNavigate()
  const location = useLocation()
  const { paymentMethod, total, items } = location.state || {}
  const { loadCart } = useCart()
  const [processing, setProcessing] = useState(false)
  const [formData, setFormData] = useState({
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: '',
    upiId: ''
  })

  if (!paymentMethod || !total) {
    navigate('/checkout')
    return null
  }

  const handleInputChange = (e) => {
    let { name, value } = e.target
    
    if (name === 'cardNumber') {
      value = value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim()
      if (value.length > 19) return
    }
    
    if (name === 'expiryDate') {
      value = value.replace(/\D/g, '')
      if (value.length >= 2) {
        value = value.slice(0, 2) + '/' + value.slice(2, 4)
      }
      if (value.length > 5) return
    }
    
    if (name === 'cvv' && value.length > 3) return
    
    setFormData({ ...formData, [name]: value })
  }

  const handlePayment = async (e) => {
    e.preventDefault()
    setProcessing(true)
    
    // Simulate payment processing
    setTimeout(async () => {
      try {
        await orderService.placeOrder()
        await loadCart()
        navigate('/payment-success', { 
          state: { 
            orderId: Math.floor(100000 + Math.random() * 900000),
            amount: total,
            items: items
          } 
        })
      } catch (error) {
        toast.error(error.response?.data?.message || 'Payment failed')
        setProcessing(false)
      }
    }, 2000)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12">
      <div className="max-w-full mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 2xl:px-20">
        <button
          onClick={() => navigate('/checkout')}
          className="mb-6 text-primary-600 hover:text-primary-700 flex items-center"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          Back to Checkout
        </button>

        <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-100">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Payment Details</h1>
              <p className="text-gray-600">Complete your secure payment</p>
            </div>
            <div className="flex items-center text-green-600">
              <Lock className="h-5 w-5 mr-2" />
              <span className="text-sm font-medium">Secure Payment</span>
            </div>
          </div>

          {/* Payment Method Display */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                {paymentMethod === 'card' && <CreditCard className="h-6 w-6 text-gray-600 mr-3" />}
                {paymentMethod === 'upi' && <Wallet className="h-6 w-6 text-gray-600 mr-3" />}
                <div>
                  <p className="font-semibold text-gray-900">
                    {paymentMethod === 'card' && 'Credit / Debit Card'}
                    {paymentMethod === 'upi' && 'UPI Payment'}
                    {paymentMethod === 'netbanking' && 'Net Banking'}
                  </p>
                  <p className="text-sm text-gray-600">Selected payment method</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-primary-600">₹{total.toFixed(2)}</p>
            </div>
          </div>

          <form onSubmit={handlePayment}>
            {paymentMethod === 'card' && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Card Number
                  </label>
                  <input
                    type="text"
                    name="cardNumber"
                    value={formData.cardNumber}
                    onChange={handleInputChange}
                    placeholder="1234 5678 9012 3456"
                    className="input"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cardholder Name
                  </label>
                  <input
                    type="text"
                    name="cardName"
                    value={formData.cardName}
                    onChange={handleInputChange}
                    placeholder="John Doe"
                    className="input"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Expiry Date
                    </label>
                    <input
                      type="text"
                      name="expiryDate"
                      value={formData.expiryDate}
                      onChange={handleInputChange}
                      placeholder="MM/YY"
                      className="input"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      CVV
                    </label>
                    <input
                      type="password"
                      name="cvv"
                      value={formData.cvv}
                      onChange={handleInputChange}
                      placeholder="123"
                      maxLength="3"
                      className="input"
                      required
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'upi' && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    UPI ID
                  </label>
                  <input
                    type="text"
                    name="upiId"
                    value={formData.upiId}
                    onChange={handleInputChange}
                    placeholder="yourname@upi"
                    className="input"
                    required
                  />
                </div>
                <div className="flex items-center justify-center space-x-4 py-6">
                  <img src="https://www.logo.wine/a/logo/Google_Pay/Google_Pay-Logo.wine.svg" alt="Google Pay" className="h-12" />
                  <img src="https://www.logo.wine/a/logo/PhonePe/PhonePe-Logo.wine.svg" alt="PhonePe" className="h-12" />
                  <img src="https://www.logo.wine/a/logo/Paytm/Paytm-Logo.wine.svg" alt="Paytm" className="h-12" />
                </div>
              </div>
            )}

            {paymentMethod === 'netbanking' && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Your Bank
                  </label>
                  <select className="input" required>
                    <option value="">Choose your bank</option>
                    <option value="sbi">State Bank of India</option>
                    <option value="hdfc">HDFC Bank</option>
                    <option value="icici">ICICI Bank</option>
                    <option value="axis">Axis Bank</option>
                    <option value="kotak">Kotak Mahindra Bank</option>
                  </select>
                </div>
              </div>
            )}

            <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                <Lock className="h-4 w-4 inline mr-2" />
                This is a demo payment system. No real payment will be processed.
              </p>
            </div>

            <button
              type="submit"
              disabled={processing}
              className="w-full mt-8 btn btn-primary py-4 text-lg font-semibold disabled:opacity-50"
            >
              {processing ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                  Processing Payment...
                </div>
              ) : (
                `Pay ₹${total.toFixed(2)}`
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Payment
