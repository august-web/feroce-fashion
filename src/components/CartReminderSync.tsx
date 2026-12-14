'use client'

import { useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useCartStore } from '@/store/cart'
import type { CartItem } from '@/lib/types'

interface CartSyncResponse {
  items: CartItem[]
}

async function readCart(): Promise<CartSyncResponse> {
  const response = await fetch('/api/cart/sync')
  if (!response.ok) throw new Error(`Cart lookup failed (${response.status}).`)
  return response.json()
}

async function saveCart(items: CartItem[]) {
  const response = await fetch('/api/cart/sync', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      items: items.map(({ productId, quantity, color }) => ({ productId, quantity, color })),
    }),
  })
  if (!response.ok) throw new Error(`Cart sync failed (${response.status}).`)
}

export function CartReminderSync() {
  useEffect(() => {
    const supabase = createClient()
    let active = true
    let userId: string | null = null
    let syncReady = false
    let syncTimer: ReturnType<typeof setTimeout> | undefined

    const waitForHydration = () =>
      new Promise<void>((resolve) => {
        if (useCartStore.persist.hasHydrated()) {
          resolve()
        } else {
          useCartStore.persist.onFinishHydration(() => resolve())
        }
      })

    const syncSession = async (nextUserId: string) => {
      userId = nextUserId
      syncReady = false

      try {
        await waitForHydration()
        if (!active || userId !== nextUserId) return

        const savedCart = await readCart()
        if (!active || userId !== nextUserId) return

        const localItems = useCartStore.getState().items
        if (localItems.length) {
          await saveCart(localItems)
        } else if (savedCart.items.length) {
          useCartStore.getState().replaceItems(savedCart.items)
        }
      } catch (error) {
        console.error('Unable to synchronize the signed-in customer cart:', error)
      } finally {
        if (active && userId === nextUserId) syncReady = true
      }
    }

    const unsubscribeStore = useCartStore.subscribe((state, previousState) => {
      if (!syncReady || !userId || state.items === previousState.items) return

      if (syncTimer) clearTimeout(syncTimer)
      syncTimer = setTimeout(() => {
        const items = useCartStore.getState().items
        void saveCart(items).catch((error) => {
          console.error('Unable to save the signed-in customer cart:', error)
        })
      }, 500)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        queueMicrotask(() => void syncSession(session.user.id))
      } else if (event === 'SIGNED_OUT') {
        userId = null
        syncReady = false
        if (syncTimer) clearTimeout(syncTimer)
      }
    })

    return () => {
      active = false
      if (syncTimer) clearTimeout(syncTimer)
      unsubscribeStore()
      subscription.unsubscribe()
    }
  }, [])

  return null
}
