'use client'

import { formatPrice } from '@/lib/types'
import { useCartStore } from '@/store/cart'
import { US_STANDARD_SHIPPING_DOLLARS } from '@/lib/shipping'

export function CheckoutSummary() {
  const { items, subtotal } = useCartStore()

  const subtotalDollars = subtotal()
  const shippingDollars = US_STANDARD_SHIPPING_DOLLARS
  const taxDollars = Math.round(subtotalDollars * 0.0825 * 100) / 100
  const totalDollars = subtotalDollars + shippingDollars + taxDollars

  return (
    <div className="bg-cream dark:bg-[#111A36] border border-line dark:border-white/10 p-6 sm:p-7">
      <h2 className="label mb-6">Order Summary</h2>

      {/* Item list */}
      <div className="space-y-4 mb-6">
        {items.map((item) => (
          <div key={`${item.productId}-${item.color}`} className="flex gap-3">
            {/* Thumbnail */}
            <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden border border-line dark:border-white/15 bg-white dark:bg-[#0A1128]">
              <img
                src={item.image}
                alt={item.name}
                className="h-full w-full object-cover"
              />
              <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center bg-navy dark:bg-gold text-[8px] font-bold text-white dark:text-navy">
                {item.quantity}
              </span>
            </div>
            {/* Details */}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-navy dark:text-[#F4F1EA] truncate">{item.name}</p>
              <p className="text-[10px] text-navy/50 dark:text-[#F4F1EA]/55 mt-0.5">{item.color}</p>
            </div>
            {/* Price */}
            <p className="text-xs font-medium text-navy dark:text-[#F4F1EA] whitespace-nowrap">
              {formatPrice(item.price * item.quantity)}
            </p>
          </div>
        ))}
      </div>

      <div className="h-px bg-line dark:bg-white/10" />

      {/* Pricing breakdown */}
      <div className="space-y-3 text-sm mt-4">
        <div className="flex justify-between">
          <span className="text-navy/60 dark:text-[#F4F1EA]/65">Subtotal ({items.length} {items.length === 1 ? 'item' : 'items'})</span>
          <span className="font-medium text-navy dark:text-[#F4F1EA]">{formatPrice(subtotalDollars)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-navy/60 dark:text-[#F4F1EA]/65">US Standard Shipping</span>
          <span className="font-medium text-navy dark:text-[#F4F1EA]">
            {shippingDollars === 0 ? (
              <span className="text-gold">Free</span>
            ) : (
              formatPrice(shippingDollars)
            )}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-navy/60 dark:text-[#F4F1EA]/65">Estimated Tax</span>
          <span className="font-medium text-navy dark:text-[#F4F1EA]">{formatPrice(taxDollars)}</span>
        </div>
        <div className="h-px bg-line dark:bg-white/10" />
        <div className="flex justify-between">
          <span className="font-serif text-base font-semibold text-navy dark:text-[#F4F1EA]">Total</span>
          <span className="font-serif text-base font-semibold text-navy dark:text-[#F4F1EA]">{formatPrice(totalDollars)}</span>
        </div>
      </div>

      {/* Trust signals */}
      <div className="mt-6 space-y-2.5">
        <div className="flex items-center gap-2.5">
          <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 text-gold flex-shrink-0">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
          <span className="text-[10px] text-navy/50 dark:text-[#F4F1EA]/55">All sales are final — no refunds, returns, or exchanges</span>
        </div>
        <div className="flex items-center gap-2.5">
          <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 text-gold flex-shrink-0">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
          <span className="text-[10px] text-navy/50 dark:text-[#F4F1EA]/55">Secure checkout, encrypted end to end</span>
        </div>
      </div>
    </div>
  )
}
