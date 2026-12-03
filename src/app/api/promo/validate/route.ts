import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient as createServerSupabase } from '@/lib/supabase/server'
import { evaluatePromoCode } from '@/lib/promo'

interface ValidateRequestItem {
  productId: string
  quantity: number
}

export async function POST(request: NextRequest) {
  try {
    const authClient = await createServerSupabase()
    const { data: { user } } = await authClient.auth.getUser()
    if (!user) {
      return NextResponse.json(
        {
          valid: false,
          requiresAuth: true,
          error: 'Please sign in or create an account to use promo offers.',
        },
        { status: 401 },
      )
    }

    const { code, items }: { code?: string; items?: ValidateRequestItem[] } = await request.json()

    if (!code || !code.trim()) {
      return NextResponse.json({ valid: false, error: 'Please enter a promo code.' }, { status: 400 })
    }

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ valid: false, error: 'Your bag is empty.' }, { status: 400 })
    }

    const quantities = new Map<string, number>()
    for (const item of items) {
      const qty = Number(item?.quantity)
      if (!item?.productId || !Number.isInteger(qty) || qty < 1 || qty > 99) {
        return NextResponse.json({ valid: false, error: 'Invalid item in bag.' }, { status: 400 })
      }
      quantities.set(item.productId, (quantities.get(item.productId) || 0) + qty)
    }

    const supabase = createAdminClient()
    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('id, name, price, active, preorder')
      .in('id', [...quantities.keys()])

    if (productsError || !products) {
      return NextResponse.json({ valid: false, error: 'Could not verify items in bag.' }, { status: 500 })
    }

    const productMap = new Map(products.map((p) => [p.id, p]))
    const lines = [...quantities.entries()]
      .map(([productId, quantity]) => {
        const product = productMap.get(productId)
        if (!product || !product.active) return null
        return {
          productId,
          name: product.name as string,
          unitPriceDollars: Number(product.price),
          quantity,
          preorder: Boolean(product.preorder),
        }
      })
      .filter((l): l is NonNullable<typeof l> => l !== null)

    if (lines.length === 0) {
      return NextResponse.json({ valid: false, error: 'No eligible active items found in bag.' }, { status: 400 })
    }

    const result = await evaluatePromoCode(code, lines, { userId: user.id })
    if (!result.valid) {
      return NextResponse.json(
        { valid: false, error: result.error, requiresAuth: result.requiresAuth },
        { status: result.requiresAuth ? 401 : 400 },
      )
    }

    return NextResponse.json({
      valid: true,
      code: result.promo.code,
      discountType: result.promo.discount_type,
      discountValue: Number(result.promo.discount_value),
      discountCents: result.totalDiscountCents,
      eligibleProductNames: result.eligibleProductNames,
      message: result.message,
    })
  } catch (err) {
    console.error('Promo validate error:', err)
    return NextResponse.json({ valid: false, error: 'Failed to validate promo code.' }, { status: 500 })
  }
}
