'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { formatPrice } from '@/lib/types'
import { useCartStore } from '@/store/cart'
import { createClient } from '@/lib/supabase/client'
import { ArrowRight, ShieldCheck, Check, Sparkles, Lock, X, ShieldAlert } from 'lucide-react'
import { US_STANDARD_SHIPPING_DOLLARS } from '@/lib/shipping'
import { useStoreSettings } from '@/components/StoreSettingsContext'

import type { CartItem } from '@/lib/types'

export function OrderSummary({ items: propItems }: { items?: CartItem[] } = {}) {
  const s = useStoreSettings()
  const { items: storeItems, subtotal, promoCode: storedPromoCode, setPromoCode: setStoredPromoCode } = useCartStore()
  const items = propItems || storeItems
  const [promoInput, setPromoInput] = useState(storedPromoCode || '')
  const [promoMessage, setPromoMessage] = useState<string | null>(null)
  const [promoError, setPromoError] = useState<string | null>(null)
  const [discountCents, setDiscountCents] = useState(0)
  const [applyingPromo, setApplyingPromo] = useState(false)
  const [checkingOut, setCheckingOut] = useState(false)
  const [isSignedIn, setIsSignedIn] = useState<boolean | null>(null)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => {
      setIsSignedIn(Boolean(user))
    })
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsSignedIn(Boolean(session?.user))
    })
    return () => subscription.unsubscribe()
  }, [])

  const hasPreorders = items.some((i) => i.preorder)
  const allPreorders = items.length > 0 && items.every((i) => i.preorder)

  const inStockSubtotal = items
    .filter((i) => !i.preorder)
    .reduce((sum, i) => sum + i.price * i.quantity, 0)
  const preorderSubtotal = items
    .filter((i) => i.preorder)
    .reduce((sum, i) => sum + i.price * i.quantity, 0)

  // All amounts in DOLLARS.
  const subtotalDollars = propItems
    ? propItems.reduce((acc, i) => acc + i.price * i.quantity, 0)
    : subtotal()
  const discountedSubtotalDollars = Math.max(0, subtotalDollars - discountCents / 100)
  const shippingDollars = US_STANDARD_SHIPPING_DOLLARS
  const totalBeforeTaxDollars = discountedSubtotalDollars + shippingDollars

  const validatePromo = async (codeToCheck: string) => {
    const trimmed = codeToCheck.trim().toUpperCase()
    if (!trimmed || !items.length) return
    setApplyingPromo(true)
    setPromoError(null)
    try {
      const res = await fetch('/api/promo/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: trimmed,
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.valid) {
        setDiscountCents(0)
        setPromoMessage(null)
        setPromoError(data.error || 'Invalid promo code.')
        setStoredPromoCode(null)
        if (data.requiresAuth) setIsSignedIn(false)
      } else {
        setDiscountCents(Number(data.discountCents) || 0)
        setPromoMessage(data.message || `${data.code} applied`)
        setPromoError(null)
        setPromoInput(data.code)
        setStoredPromoCode(data.code)
      }
    } catch {
      setPromoError('Could not verify promo code. Please try again.')
    } finally {
      setApplyingPromo(false)
    }
  }

  useEffect(() => {
    if (isSignedIn && storedPromoCode && items.length > 0) {
      validatePromo(storedPromoCode)
    } else if (isSignedIn === false || !storedPromoCode) {
      setDiscountCents(0)
      setPromoMessage(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSignedIn, items.length, subtotalDollars])

  const handleApplyPromo = () => {
    validatePromo(promoInput)
  }

  const handleRemovePromo = () => {
    setPromoInput('')
    setPromoMessage(null)
    setPromoError(null)
    setDiscountCents(0)
    setStoredPromoCode(null)
  }

  const handleCheckout = async () => {
    if (!items.length || checkingOut) return
    setCheckingOut(true)

    try {
      const res = await fetch('/api/checkout/stripe/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.productId,
            name: item.name,
            slug: item.slug,
            price: item.price,
            image: item.image,
            color: item.color,
            quantity: item.quantity,
          })),
          promoCode: storedPromoCode || undefined,
        }),
      })

      const data = await res.json()

      if (data.url) {
        window.open(data.url, '_self')
      } else {
        alert(data.error || 'Failed to start checkout. Please try again.')
      }
    } catch {
      alert('Network error. Please try again.')
    } finally {
      setCheckingOut(false)
    }
  }

  return (
    <div className="rounded-[32px] sm:rounded-[40px] bg-[#F6F6F8] dark:bg-[#111A36] border border-gray-200/80 dark:border-white/10 p-6 sm:p-8 shadow-[0_8px_32px_rgba(0,0,0,0.03)] space-y-6">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 bg-white dark:bg-[#0A1128] border border-gray-200/80 dark:border-white/15 text-[10px] font-semibold tracking-wider uppercase text-navy/70 dark:text-[#F4F1EA]/75 mb-2 shadow-2xs">
          <Sparkles size={11} className="text-gold" />
          Dallas Atelier
        </div>
        <h2 className="font-sans font-bold text-xl sm:text-2xl text-navy dark:text-[#F4F1EA] tracking-tight">
          Order Summary
        </h2>
      </div>

      {/* Pre-Order Atelier Allocation Banner */}
      {hasPreorders && (
        <div className="rounded-[24px] bg-amber-50/90 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-400/25 p-4 space-y-2">
          <div className="flex items-center gap-2">
            <Sparkles size={14} className="text-amber-600 dark:text-amber-400 shrink-0" />
            <p className="text-xs font-bold text-amber-900 dark:text-amber-300 font-sans uppercase tracking-wider">
              Dallas Atelier Pre-Order Included
            </p>
          </div>
          <p className="text-[11px] text-amber-900/80 dark:text-amber-200/80 leading-relaxed font-sans">
            Pre-order pieces are custom handcrafted in our Dallas atelier. At checkout, you can choose to <strong>reserve your allocation today with $0 down</strong>, billed only when your piece completes bench crafting.
          </p>
        </div>
      )}

      {/* Breakdown */}
      <div className="space-y-3.5 text-sm font-sans">
        {hasPreorders && !allPreorders ? (
          <>
            <div className="flex justify-between items-center text-navy/70 dark:text-[#F4F1EA]/75">
              <span>Ready to Ship ({items.filter((i) => !i.preorder).length} pieces)</span>
              <span className="font-bold text-navy dark:text-[#F4F1EA]">{formatPrice(inStockSubtotal)}</span>
            </div>
            <div className="flex justify-between items-center text-amber-800 dark:text-amber-300">
              <span className="flex items-center gap-1.5">
                <Sparkles size={12} className="text-amber-600 dark:text-amber-400" />
                Pre-Order Allocation ({items.filter((i) => i.preorder).length} pieces)
              </span>
              <span className="font-bold">{formatPrice(preorderSubtotal)}</span>
            </div>
          </>
        ) : (
          <div className="flex justify-between items-center text-navy/70 dark:text-[#F4F1EA]/75">
            <span>Subtotal ({items.length} {items.length === 1 ? 'piece' : 'pieces'})</span>
            <span className="font-bold text-navy dark:text-[#F4F1EA]">{formatPrice(subtotalDollars)}</span>
          </div>
        )}

        <div className="flex justify-between items-center text-navy/70 dark:text-[#F4F1EA]/75">
          <span>US Standard Shipping</span>
          <span className="font-bold">
            {shippingDollars === 0 ? (
              <span className="text-emerald-700 dark:text-emerald-300 font-semibold flex items-center gap-1">
                <Check size={13} strokeWidth={2.5} />
                Complimentary
              </span>
            ) : (
              formatPrice(shippingDollars)
            )}
          </span>
        </div>

        {discountCents > 0 && (
          <div className="flex justify-between items-center text-emerald-700 dark:text-emerald-300">
            <span>Promo ({storedPromoCode})</span>
            <span className="font-bold">-{formatPrice(discountCents / 100)}</span>
          </div>
        )}

        <div className="pt-2 border-t border-gray-200/80 dark:border-white/10">
          <div className="flex justify-between items-baseline">
            <span className="font-sans font-bold text-base text-navy dark:text-[#F4F1EA]">Total before tax</span>
            <span className="font-sans font-bold text-2xl text-navy dark:text-[#F4F1EA] tracking-tight">
              {formatPrice(totalBeforeTaxDollars)}
            </span>
          </div>
          <p className="text-[10px] text-navy/55 dark:text-[#F4F1EA]/60 font-sans mt-1">
            Any applicable tax is calculated at checkout.
          </p>
          {hasPreorders && (
            <p className="text-[10px] text-amber-800/80 dark:text-amber-300/85 font-medium font-sans mt-1">
              * Pre-order items can be reserved with $0 due today at checkout.
            </p>
          )}
        </div>
      </div>

      {/* Promo Code Input (Registered Members Only) */}
      <div>
        {isSignedIn === false ? (
          <div className="rounded-[24px] bg-white dark:bg-[#0A1128] border border-gray-200/90 dark:border-white/15 p-4 space-y-2.5 shadow-2xs">
            <div className="flex items-center gap-2 text-xs font-bold text-navy dark:text-[#F4F1EA] uppercase tracking-wider">
              <Lock size={13} className="text-gold" />
              <span>Member-Only Promo Offers</span>
            </div>
            <p className="text-[11px] text-navy/65 dark:text-[#F4F1EA]/65 leading-relaxed">
              Sign in or create an account to unlock promo codes on eligible bags.
            </p>
            <div className="flex items-center gap-2 pt-0.5">
              <Link
                href="/login?next=/bag"
                className="flex-1 text-center rounded-full bg-navy hover:bg-gold hover:text-navy dark:bg-gold dark:text-navy dark:hover:bg-[#F4F1EA] text-white text-[10px] font-semibold uppercase tracking-wider py-2 px-3 transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/register?next=/bag"
                className="flex-1 text-center rounded-full bg-[#F6F6F8] dark:bg-[#172347] hover:bg-gray-200 dark:hover:bg-white/10 border border-gray-200/80 dark:border-white/15 text-navy dark:text-[#F4F1EA] text-[10px] font-semibold uppercase tracking-wider py-2 px-3 transition-colors"
              >
                Create Account
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="relative flex items-center">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleApplyPromo()
                  }
                }}
                placeholder="Enter promo code (e.g. HANDMADE)"
                className="w-full rounded-full bg-white dark:bg-[#0A1128] border border-gray-200/90 dark:border-white/15 pl-5 pr-24 py-3.5 text-xs font-sans text-navy dark:text-[#F4F1EA] placeholder:text-navy/35 dark:placeholder:text-[#F4F1EA]/40 focus:outline-none focus:border-navy dark:focus:border-gold focus:ring-1 focus:ring-navy dark:focus:ring-gold/40 shadow-xs transition-all duration-200 min-h-[46px] uppercase"
              />
              <button
                type="button"
                onClick={handleApplyPromo}
                disabled={applyingPromo || isSignedIn === null}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-[#4A4D52] hover:bg-navy dark:bg-gold dark:text-navy dark:hover:bg-[#F4F1EA] text-white rounded-full px-4 py-2 text-[10px] font-semibold uppercase tracking-wider transition-all duration-200 cursor-pointer shadow-xs disabled:opacity-50"
              >
                {applyingPromo ? '...' : 'Apply'}
              </button>
            </div>
            {promoMessage && (
              <div className="mt-2 flex items-center justify-between text-[11px] text-emerald-700 dark:text-emerald-300 font-medium font-sans pl-2 pr-1">
                <span className="flex items-center gap-1">
                  <Check size={12} strokeWidth={2.5} />
                  {promoMessage}
                </span>
                <button
                  type="button"
                  onClick={handleRemovePromo}
                  className="text-navy/45 dark:text-[#F4F1EA]/50 hover:text-navy dark:hover:text-[#F4F1EA] inline-flex items-center gap-0.5 cursor-pointer"
                  aria-label="Remove promo code"
                >
                  <X size={12} />
                </button>
              </div>
            )}
            {promoError && (
              <p className="mt-2 text-[11px] text-rose-600 dark:text-rose-400 font-medium font-sans pl-2">
                {promoError}
              </p>
            )}
          </>
        )}
      </div>

      {/* Checkout Primary Capsule CTA */}
      <div>
        <Link
          href="/checkout"
          className="w-full bg-[#4A4D52] hover:bg-navy dark:bg-gold dark:text-navy dark:hover:bg-[#F4F1EA] text-white rounded-full py-4 text-xs font-semibold uppercase tracking-wider transition-all duration-300 shadow-[0_4px_16px_rgba(0,0,0,0.08)] flex items-center justify-center gap-2 min-h-[50px] cursor-pointer"
        >
          <Lock size={13} />
          <span>
            {allPreorders
              ? 'Reserve Pre-Order Allocation'
              : hasPreorders
              ? 'Proceed to Pre-Order Checkout'
              : 'Proceed to Checkout'}
          </span>
          <ArrowRight size={14} />
        </Link>
      </div>

      {/* Guest Checkout Notice */}
      <p className="text-center text-[11px] text-navy/55 dark:text-[#F4F1EA]/60 font-sans leading-relaxed">
        Guest checkout available.{' '}
        <Link href="/register" className="font-semibold text-navy dark:text-[#F4F1EA] hover:underline underline-offset-2">
          Create an account
        </Link>{' '}
        or{' '}
        <Link href="/login" className="font-semibold text-navy dark:text-[#F4F1EA] hover:underline underline-offset-2">
          sign in
        </Link>{' '}
        for order tracking.
      </p>

      {/* Trust & Guarantee */}
      <div className="pt-4 border-t border-gray-200/80 dark:border-white/10 space-y-2.5">
        {s.policy_banner_enabled && (
          <Link
            href="/shipping"
            className="flex items-center gap-2 text-navy/80 dark:text-gold text-[11px] font-semibold font-sans hover:underline"
          >
            <ShieldAlert size={14} className="text-gold shrink-0" />
            <span>{s.policy_short_badge}</span>
          </Link>
        )}
        <div className="flex items-center gap-2 text-navy/60 dark:text-[#F4F1EA]/65 text-[11px] font-sans">
          <ShieldCheck size={14} className="text-gold shrink-0" />
          <span>256-Bit Encrypted Atelier Checkout</span>
        </div>
        <div className="flex items-center gap-2 text-navy/60 dark:text-[#F4F1EA]/65 text-[11px] font-sans">
          <Sparkles size={14} className="text-gold shrink-0" />
          <span>Complimentary Dallas Dust Bag & Box Included</span>
        </div>
      </div>
    </div>
  )
}
