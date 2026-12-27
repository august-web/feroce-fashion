'use client'

import { useState } from 'react'
import { ShoppingBag, ArrowUpRight, Heart, ShieldCheck, Clock, Award } from 'lucide-react'
import type { ShopProduct } from '@/lib/shop-data'
import { formatPrice } from '@/lib/types'
import { useCartStore } from '@/store/cart'
import { useWishlistStore } from '@/store/wishlist'
import { useToastStore } from '@/components/Toast'
import { ColorSwatches } from '@/components/product/ColorSwatches'
import { SizeSelector } from '@/components/product/SizeSelector'
import { QuantitySelector } from '@/components/product/QuantitySelector'
import { Accordions } from '@/components/product/Accordions'
import { ShareButton } from '@/components/product/ShareButton'
import { WhatFitsAccordion } from '@/components/product/WhatFitsAccordion'
import { StickyATC } from '@/components/product/StickyATC'
import { useStoreSettings } from '@/components/StoreSettingsContext'

interface ProductDetailsClientProps {
  product: ShopProduct
  selectedColor: string
  onColorChange: (color: string) => void
  onOpenMiniCart: () => void
}

export function ProductDetailsClient({
  product,
  selectedColor,
  onColorChange,
  onOpenMiniCart,
}: ProductDetailsClientProps) {
  const s = useStoreSettings()
  const [selectedSize, setSelectedSize] = useState(product.sizes[0]?.label || 'One Size')
  const [quantity, setQuantity] = useState(1)
  const addItem = useCartStore((s) => s.addItem)
  const toast = useToastStore((s) => s.add)
  const { toggleItem, isInWishlist } = useWishlistStore()
  const inWishlist = isInWishlist(product.id)

  const activeVariant =
    product.variants.find((v) => v.color === selectedColor) || product.variants[0]

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addItem({
        productId: product.id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        image: product.image_urls[0] || '',
        color: selectedColor,
        preorder: Boolean(product.preorder),
        stripe_checkout_url: activeVariant?.stripe_checkout_url,
      })
    }
    toast(product.name + (product.preorder ? ' added to preorder' : ' added to bag'))
    onOpenMiniCart()
  }

  const subtotal = product.price * quantity

  const accordionItems = [
    { title: 'Materials & Handcrafted Artistry', content: product.materials },
    { title: 'Care & Preservation Instructions', content: product.careInstructions },
    {
      title: 'Complimentary Shipping & Return Policy',
      content: product.preorder
        ? `Made to order in Dallas atelier — ships within 4–8 weeks with tracked delivery. Complimentary standard delivery on every US bag order. ${s.policy_notice_body} ${s.policy_damage_note}`
        : `Handcrafted precision. Complimentary standard delivery on every US bag order. ${s.policy_notice_body} ${s.policy_damage_note}`,
    },
  ]

  return (
    <div className="space-y-6 pt-2">
      {/* 1. Color Swatches */}
      {product.variants.length > 0 && (
        <ColorSwatches
          variants={product.variants}
          activeColor={selectedColor}
          onSelect={onColorChange}
        />
      )}

      {/* 2. Size Selector */}
      {product.sizes.length > 0 && (
        <SizeSelector
          sizes={product.sizes}
          activeSize={selectedSize}
          onSelect={setSelectedSize}
        />
      )}

      {/* 3. Quantity & Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-end gap-4 pt-1">
        <QuantitySelector quantity={quantity} onChange={setQuantity} />

        <div className="flex-1">
          <button
            id="primary-buy-button"
            onClick={handleAddToCart}
            className="w-full bg-[#4A4D52] hover:bg-navy text-white dark:bg-gold dark:text-navy dark:hover:bg-[#F4F1EA] text-xs sm:text-sm font-semibold rounded-full py-4 px-8 tracking-wider uppercase shadow-md transition-all duration-300 inline-flex items-center justify-center gap-3 min-h-[52px] group"
          >
            <ShoppingBag className="w-4 h-4 text-gold dark:text-navy transition-transform group-hover:scale-110" />
            <span>
              {product.preorder ? 'Pre-Order Allocation' : 'Add to Bag'} — {formatPrice(subtotal)}
            </span>
            <ArrowUpRight className="w-4 h-4 text-white/80 dark:text-navy/80 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>

      {/* 4. Dallas Atelier Trust Pillars */}
      <div className="rounded-[24px] bg-[#F6F6F8] dark:bg-[#111A36] p-5 sm:p-6 border border-gray-100 dark:border-white/10 space-y-3">
        {product.preorder && (
          <div className="flex items-start gap-3">
            <Clock className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
            <p className="text-xs text-navy/80 dark:text-[#F4F1EA]/80 font-medium leading-relaxed">
              <strong>Limited Atelier Batch:</strong> Handcrafted in Dallas, TX. Priority production allocation reserved instantly (Ships in 4–8 weeks).
            </p>
          </div>
        )}
        <div className="flex items-start gap-3">
          <Award className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
          <p className="text-xs text-navy/70 dark:text-[#F4F1EA]/75 leading-relaxed">
            Authenticity and 24K gold-plated monogram hardware craftsmanship guaranteed by FÉROCE Dallas.
          </p>
        </div>
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
          <p className="text-xs text-navy/70 dark:text-[#F4F1EA]/75 leading-relaxed">
            Complimentary standard delivery on every US bag order.{' '}
            {s.policy_banner_enabled && (
              <strong className="text-navy dark:text-gold font-semibold">
                {s.policy_short_badge}.
              </strong>
            )}
          </p>
        </div>
      </div>

      {/* 5. Wishlist & Share Pills */}
      <div className="flex items-center gap-3 pt-1">
        <button
          onClick={() =>
            toggleItem({
              productId: product.id,
              name: product.name,
              slug: product.slug,
              price: product.price,
              image: product.image_urls[0] || '',
              color: selectedColor,
              preorder: Boolean(product.preorder),
            })
          }
          className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold border transition-all duration-200 ${
            inWishlist
              ? 'border-red-200 dark:border-red-400/30 bg-red-50 dark:bg-red-500/15 text-red-600 dark:text-red-300'
              : 'border-gray-200 dark:border-white/15 bg-white dark:bg-[#111A36] text-navy/70 dark:text-[#F4F1EA]/75 hover:text-navy dark:hover:text-[#F4F1EA] hover:border-gray-300 dark:hover:border-white/25'
          }`}
        >
          <Heart size={14} fill={inWishlist ? 'currentColor' : 'none'} />
          <span>{inWishlist ? 'Saved in Wishlist' : 'Add to Wishlist'}</span>
        </button>

        <ShareButton name={product.name} slug={product.slug} />
      </div>

      {/* 6. What Fits Inside & Accordions */}
      <WhatFitsAccordion />
      <Accordions items={accordionItems} />

      {/* 7. Mobile Sticky Buy Rail */}
      <StickyATC
        product={product}
        selectedColor={selectedColor}
        targetTriggerId="primary-buy-button"
        onAddToCart={handleAddToCart}
      />
    </div>
  )
}
