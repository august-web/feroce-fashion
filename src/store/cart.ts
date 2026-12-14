'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CartItem } from '@/lib/types'

interface CartState {
  items: CartItem[]
  promoCode: string | null
  isMiniCartOpen: boolean
  openMiniCart: () => void
  closeMiniCart: () => void
  setPromoCode: (code: string | null) => void
  replaceItems: (items: CartItem[]) => void
  addItem: (item: Omit<CartItem, 'quantity'>) => void
  removeItem: (productId: string, color?: string) => void
  updateQuantity: (productId: string, quantity: number, color?: string) => void
  clearCart: () => void
  totalCount: () => number
  subtotal: () => number
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      promoCode: null,
      isMiniCartOpen: false,

      openMiniCart: () => set({ isMiniCartOpen: true }),
      closeMiniCart: () => set({ isMiniCartOpen: false }),
      setPromoCode: (code) => set({ promoCode: code ? code.trim().toUpperCase() : null }),
      replaceItems: (items) => set({ items }),

      addItem: (item) => {
        set((state) => {
          const existing = state.items.find(
            (i) => i.productId === item.productId && i.color === item.color,
          )
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.productId === item.productId && i.color === item.color
                  ? { ...i, quantity: i.quantity + 1 }
                  : i,
              ),
              isMiniCartOpen: true,
            }
          }
          return {
            items: [...state.items, { ...item, quantity: 1 }],
            isMiniCartOpen: true,
          }
        })
      },

      removeItem: (productId, color) => {
        set((state) => ({
          items: state.items.filter(
            (i) => i.productId !== productId || (color !== undefined && i.color !== color),
          ),
        }))
      },

      updateQuantity: (productId, quantity, color) => {
        if (quantity < 1) return get().removeItem(productId, color)
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId && (color === undefined || i.color === color)
              ? { ...i, quantity }
              : i,
          ),
        }))
      },

      clearCart: () => set({ items: [], promoCode: null }),

      totalCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

      subtotal: () =>
        get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    }),
    // v1: prices moved from cents to dollars — old persisted carts are
    // wiped once rather than rendering 100x prices.
    {
      name: 'feroce-cart',
      version: 1,
      migrate: () => ({ items: [], promoCode: null, isMiniCartOpen: false }),
      partialize: (state) => ({ items: state.items, promoCode: state.promoCode }),
    },
  ),
)
