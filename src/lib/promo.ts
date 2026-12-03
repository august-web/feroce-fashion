import { createAdminClient } from '@/lib/supabase/admin'

export interface PromoCodeRow {
  id: string
  code: string
  discount_type: 'percentage' | 'fixed'
  discount_value: number
  eligible_product_ids: string[] | null
  max_uses_per_product: number | null
  product_uses: Record<string, number> | null
  max_uses: number | null
  uses_count: number
  starts_at: string
  expires_at: string | null
  active: boolean
  members_only?: boolean
  description: string
  created_at: string
}

export interface PromoCartLine {
  productId: string
  name: string
  unitPriceDollars: number
  quantity: number
  preorder?: boolean
}

export interface PromoLineDiscount {
  productId: string
  name: string
  discountedQty: number
  fullPriceQty: number
  unitPriceCents: number
  discountedUnitPriceCents: number
  lineDiscountCents: number
}

export type PromoEvaluation =
  | {
      valid: true
      promo: PromoCodeRow
      totalDiscountCents: number
      chargedDiscountCents: number
      lineDiscounts: Record<string, PromoLineDiscount>
      redeemedQuantities: Record<string, number>
      eligibleProductNames: string[]
      message: string
    }
  | {
      valid: false
      error: string
      requiresAuth?: boolean
    }

/**
 * Evaluates a promo code against authoritative DB-verified cart lines.
 * Applies discounts only to eligible products and respects expiry,
 * signed-up member restriction, and per-product / total redemption limits.
 */
export async function evaluatePromoCode(
  rawCode: string,
  lines: PromoCartLine[],
  options: { isSplitPreorder?: boolean; userId?: string | null } = {},
): Promise<PromoEvaluation> {
  const code = rawCode.trim().toUpperCase()
  if (!code) {
    return { valid: false, error: 'Please enter a promo code.' }
  }

  const supabase = createAdminClient()
  const { data: promo, error } = await supabase
    .from('promo_codes')
    .select('*')
    .eq('code', code)
    .maybeSingle()

  if (error) {
    console.error('Promo code lookup error:', error)
    return { valid: false, error: 'Unable to verify promo code right now.' }
  }

  if (!promo || !promo.active) {
    return { valid: false, error: `Promo code "${code}" is invalid or inactive.` }
  }

  const row = promo as PromoCodeRow

  if (row.members_only !== false && !options.userId) {
    return {
      valid: false,
      requiresAuth: true,
      error: 'Please sign in or create an account to use promo offers.',
    }
  }
  const now = new Date()

  if (row.starts_at && new Date(row.starts_at) > now) {
    return { valid: false, error: `Promo code "${code}" is not active yet.` }
  }

  if (row.expires_at && new Date(row.expires_at) < now) {
    return { valid: false, error: `Promo code "${code}" has expired.` }
  }

  if (row.max_uses !== null && row.uses_count >= row.max_uses) {
    return { valid: false, error: `Promo code "${code}" has reached its redemption limit.` }
  }

  const eligibleSet =
    row.eligible_product_ids && row.eligible_product_ids.length > 0
      ? new Set(row.eligible_product_ids)
      : null

  const matchingLines = lines.filter((line) => !eligibleSet || eligibleSet.has(line.productId))
  if (matchingLines.length === 0) {
    if (eligibleSet) {
      const { data: eligibleProds } = await supabase
        .from('products')
        .select('name')
        .in('id', [...eligibleSet])
      const names = (eligibleProds || []).map((p: { name: string }) => p.name).filter(Boolean)
      const label = names.length > 0 ? names.join(', ') : 'selected products'
      return {
        valid: false,
        error: `Code "${code}" is only valid on: ${label}.`,
      }
    }
    return { valid: false, error: `Code "${code}" does not apply to items in your bag.` }
  }

  const productUses = row.product_uses || {}
  const lineDiscounts: Record<string, PromoLineDiscount> = {}
  const redeemedQuantities: Record<string, number> = {}
  const eligibleProductNames: string[] = []

  let totalDiscountCents = 0
  let chargedDiscountCents = 0
  let hitProductCap = false

  for (const line of matchingLines) {
    const usedForProduct = Number(productUses[line.productId] || 0)
    const remainingForProduct =
      row.max_uses_per_product !== null
        ? Math.max(0, row.max_uses_per_product - usedForProduct)
        : line.quantity

    const discountedQty = Math.min(line.quantity, remainingForProduct)
    if (discountedQty <= 0) {
      hitProductCap = true
      continue
    }

    const unitPriceCents = Math.round(line.unitPriceDollars * 100)
    const discountPerUnitCents =
      row.discount_type === 'percentage'
        ? Math.round(unitPriceCents * (Number(row.discount_value) / 100))
        : Math.min(unitPriceCents, Math.round(Number(row.discount_value) * 100))

    if (discountPerUnitCents <= 0) continue

    const discountedUnitPriceCents = Math.max(0, unitPriceCents - discountPerUnitCents)
    const lineDiscountCents = discountPerUnitCents * discountedQty

    lineDiscounts[line.productId] = {
      productId: line.productId,
      name: line.name,
      discountedQty,
      fullPriceQty: line.quantity - discountedQty,
      unitPriceCents,
      discountedUnitPriceCents,
      lineDiscountCents,
    }
    redeemedQuantities[line.productId] = discountedQty
    eligibleProductNames.push(line.name)
    totalDiscountCents += lineDiscountCents

    if (!options.isSplitPreorder || !line.preorder) {
      chargedDiscountCents += lineDiscountCents
    }
  }

  if (totalDiscountCents <= 0) {
    if (hitProductCap && row.max_uses_per_product !== null) {
      return {
        valid: false,
        error: `Code "${code}" has reached its ${row.max_uses_per_product}-bag limit for the selected item(s).`,
      }
    }
    return { valid: false, error: `Code "${code}" cannot be applied to your current bag.` }
  }

  const discountLabel =
    row.discount_type === 'percentage'
      ? `${Number(row.discount_value)}% off`
      : `$${Number(row.discount_value).toFixed(2)} off`

  const message =
    eligibleSet !== null
      ? `${code} applied (${discountLabel} ${eligibleProductNames.join(', ')})`
      : `${code} applied (${discountLabel})`

  return {
    valid: true,
    promo: row,
    totalDiscountCents,
    chargedDiscountCents,
    lineDiscounts,
    redeemedQuantities,
    eligibleProductNames,
    message,
  }
}
