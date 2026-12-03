import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { isAdminRequest } from '@/lib/admin-auth'

export const dynamic = 'force-dynamic'

export async function GET() {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createAdminClient()
  const [{ data: promoCodes, error }, { data: products }] = await Promise.all([
    supabase.from('promo_codes').select('*').order('created_at', { ascending: false }),
    supabase.from('products').select('id, name, price, stock, active').order('name'),
  ])

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ promoCodes: promoCodes || [], products: products || [] })
}

export async function POST(request: NextRequest) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const code = String(body.code || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '')
    const discountType = body.discount_type === 'fixed' ? 'fixed' : 'percentage'
    const discountValue = Number(body.discount_value)
    const eligibleProductIds =
      Array.isArray(body.eligible_product_ids) && body.eligible_product_ids.length > 0
        ? body.eligible_product_ids.map(String)
        : null
    const maxUsesPerProduct =
      body.max_uses_per_product !== '' && body.max_uses_per_product != null
        ? Number(body.max_uses_per_product)
        : null
    const maxUses =
      body.max_uses !== '' && body.max_uses != null ? Number(body.max_uses) : null
    const expiresAt = body.expires_at ? new Date(String(body.expires_at)).toISOString() : null
    const description = String(body.description || '').trim()

    if (!code || code.length < 2) {
      return NextResponse.json({ error: 'Promo code must be at least 2 characters.' }, { status: 400 })
    }
    if (!Number.isFinite(discountValue) || discountValue <= 0) {
      return NextResponse.json({ error: 'Discount value must be greater than 0.' }, { status: 400 })
    }
    if (discountType === 'percentage' && discountValue > 100) {
      return NextResponse.json({ error: 'Percentage discount cannot exceed 100%.' }, { status: 400 })
    }

    const supabase = createAdminClient()
    const { data, error } = await supabase
      .from('promo_codes')
      .insert({
        code,
        discount_type: discountType,
        discount_value: discountValue,
        eligible_product_ids: eligibleProductIds,
        max_uses_per_product:
          maxUsesPerProduct && Number.isInteger(maxUsesPerProduct) && maxUsesPerProduct > 0
            ? maxUsesPerProduct
            : null,
        max_uses: maxUses && Number.isInteger(maxUses) && maxUses > 0 ? maxUses : null,
        expires_at: expiresAt,
        description,
        members_only: body.members_only !== false,
        active: body.active !== false,
      })
      .select()
      .single()

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json({ error: `Promo code "${code}" already exists.` }, { status: 409 })
      }
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ promoCode: data }, { status: 201 })
  } catch (err) {
    console.error('Create promo code error:', err)
    return NextResponse.json({ error: 'Failed to create promo code.' }, { status: 500 })
  }
}
