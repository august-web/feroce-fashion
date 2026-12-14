import { NextRequest, NextResponse } from 'next/server'
import type { CartItem } from '@/lib/types'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient as createServerClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

interface RequestedItem {
  productId: string
  quantity: number
  color: string
}

function isRequestedItem(value: unknown): value is RequestedItem {
  if (!value || typeof value !== 'object') return false
  const item = value as Record<string, unknown>
  return (
    typeof item.productId === 'string' &&
    item.productId.length > 0 &&
    item.productId.length <= 100 &&
    Number.isInteger(item.quantity) &&
    (item.quantity as number) >= 1 &&
    (item.quantity as number) <= 99 &&
    typeof item.color === 'string' &&
    item.color.length <= 80
  )
}

async function getAuthenticatedUser() {
  const supabase = await createServerClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error) console.error('Cart sync auth lookup failed:', error.message)
  return user
}

export async function GET() {
  const user = await getAuthenticatedUser()
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })

  const admin = createAdminClient()
  const { data, error } = await admin
    .from('abandoned_carts')
    .select('items')
    .eq('user_id', user.id)
    .maybeSingle()

  if (error) {
    console.error('Cart sync lookup failed:', error.message)
    return NextResponse.json({ error: 'Unable to load your saved bag.' }, { status: 500 })
  }

  return NextResponse.json(
    { items: Array.isArray(data?.items) ? data.items : [] },
    { headers: { 'Cache-Control': 'private, no-store' } },
  )
}

export async function PUT(request: NextRequest) {
  const user = await getAuthenticatedUser()
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  if (!user.email) {
    return NextResponse.json({ error: 'Your account needs an email address to save your bag.' }, { status: 400 })
  }

  let body: { items?: unknown }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid cart data.' }, { status: 400 })
  }

  if (!Array.isArray(body.items) || body.items.length > 50 || !body.items.every(isRequestedItem)) {
    return NextResponse.json({ error: 'Invalid cart items.' }, { status: 400 })
  }

  const quantityByVariant = new Map<string, RequestedItem>()
  for (const item of body.items) {
    const key = `${item.productId}\u0000${item.color}`
    const previous = quantityByVariant.get(key)
    const quantity = (previous?.quantity ?? 0) + item.quantity
    if (quantity > 99) {
      return NextResponse.json({ error: 'Item quantity exceeds the limit.' }, { status: 400 })
    }
    quantityByVariant.set(key, { ...item, quantity })
  }

  const admin = createAdminClient()
  const requested = [...quantityByVariant.values()]
  let cartItems: CartItem[] = []

  if (requested.length) {
    const productIds = [...new Set(requested.map((item) => item.productId))]
    const { data: products, error: productsError } = await admin
      .from('products')
      .select('id, name, slug, price, image_urls, color, preorder, active')
      .in('id', productIds)

    if (productsError) {
      console.error('Cart sync product lookup failed:', productsError.message)
      return NextResponse.json({ error: 'Unable to verify your bag.' }, { status: 500 })
    }

    const productsById = new Map((products ?? []).map((product) => [product.id, product]))
    if (requested.some((item) => !productsById.get(item.productId)?.active)) {
      return NextResponse.json(
        { error: 'A piece in your bag is no longer available.' },
        { status: 400 },
      )
    }

    cartItems = requested.map((item) => {
      const product = productsById.get(item.productId)!
      return {
        productId: product.id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        image: product.image_urls?.[0] ?? '',
        color: item.color || product.color,
        quantity: item.quantity,
        preorder: product.preorder ?? false,
      }
    })
  }

  const { error: saveError } = await admin
    .from('abandoned_carts')
    .upsert(
      {
        user_id: user.id,
        email: user.email,
        customer_name:
          (typeof user.user_metadata?.full_name === 'string' && user.user_metadata.full_name) ||
          (typeof user.user_metadata?.name === 'string' && user.user_metadata.name) ||
          '',
        items: cartItems,
        updated_at: new Date().toISOString(),
        reminder_sent_at: null,
        reminder_claimed_at: null,
      },
      { onConflict: 'user_id' },
    )

  if (saveError) {
    console.error('Cart sync save failed:', saveError.message)
    return NextResponse.json({ error: 'Unable to save your bag.' }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
