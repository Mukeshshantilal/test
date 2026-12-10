import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export interface CartItem {
  id: number
  name: string
  price: number
  qty: number
}

export interface Product {
  id: number
  name: string
  price: number
}

interface CartState {
  items: CartItem[]
}

type CartRoot = { cart: CartState }

const initialState: CartState = {
  items: [],
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem(state, action: PayloadAction<Product>) {
      const existing = state.items.find((item) => item.id === action.payload.id)
      if (existing) {
        existing.qty += 1
        return
      }
      state.items.push({ ...action.payload, qty: 1 })
    },
    removeItem(state, action: PayloadAction<number>) {
      state.items = state.items.filter((item) => item.id !== action.payload)
    },
    updateQty(state, action: PayloadAction<{ id: number; qty: number }>) {
      const item = state.items.find((entry) => entry.id === action.payload.id)
      if (!item) return

      if (action.payload.qty <= 0) {
        state.items = state.items.filter((entry) => entry.id !== action.payload.id)
        return
      }

      item.qty = action.payload.qty
    },
    clearCart(state) {
      state.items = []
    },
  },
})

export const { addItem, removeItem, updateQty, clearCart } = cartSlice.actions
export default cartSlice.reducer

export const selectCartItems = (state: CartRoot) => state.cart.items

export const selectCartTotal = (state: CartRoot) =>
  state.cart.items.reduce((total, item) => total + item.price * item.qty, 0)

export const selectCartCount = (state: CartRoot) =>
  state.cart.items.reduce((count, item) => count + item.qty, 0)
