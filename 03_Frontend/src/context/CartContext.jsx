import React, { createContext, useContext, useReducer, useEffect } from 'react'
import { cartService } from '../services/cartService'
import { useAuth } from './AuthContext'

const CartContext = createContext()

const initialState = {
  items: [],
  loading: false,
  total: 0
}

function cartReducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload }
    case 'SET_CART_ITEMS':
      const items = action.payload || []
      return {
        ...state,
        items: items,
        total: parseFloat(items.reduce((sum, item) => sum + (item.product?.price || 0), 0).toFixed(2)),
        loading: false
      }
    case 'ADD_ITEM':
      const newItems = [...state.items, action.payload]
      return {
        ...state,
        items: newItems,
        total: parseFloat(newItems.reduce((sum, item) => sum + item.product.price, 0).toFixed(2))
      }
    case 'REMOVE_ITEM':
      const filteredItems = state.items.filter(item => item.product.id !== action.payload)
      return {
        ...state,
        items: filteredItems,
        total: parseFloat(filteredItems.reduce((sum, item) => sum + item.product.price, 0).toFixed(2))
      }
    case 'CLEAR_CART':
      return { ...state, items: [], total: 0 }
    default:
      return state
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialState)
  const { isAuthenticated } = useAuth()

  useEffect(() => {
    if (isAuthenticated) {
      loadCart()
    }
  }, [isAuthenticated])

  const loadCart = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true })
      const response = await cartService.getCartItems()
      const cartData = response?.data || []
      dispatch({ type: 'SET_CART_ITEMS', payload: cartData })
    } catch (error) {
      console.error('Failed to load cart:', error)
      dispatch({ type: 'SET_CART_ITEMS', payload: [] })
    }
  }

  const addToCart = async (productId) => {
    try {
      await cartService.addToCart(productId)
      await loadCart()
    } catch (error) {
      throw error
    }
  }

  const removeFromCart = async (productId) => {
    try {
      await cartService.removeFromCart(productId)
      dispatch({ type: 'REMOVE_ITEM', payload: productId })
    } catch (error) {
      throw error
    }
  }

  const clearCart = async () => {
    try {
      await cartService.clearCart()
      dispatch({ type: 'CLEAR_CART' })
    } catch (error) {
      throw error
    }
  }

  const value = {
    ...state,
    addToCart,
    removeFromCart,
    clearCart,
    loadCart
  }

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}