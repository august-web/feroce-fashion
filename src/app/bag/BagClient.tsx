'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useCartStore } from '@/store/cart'
import { BagItem } from '@/components/bag/BagItem'
import { OrderSummary } from '@/components/bag/OrderSummary'
import { EmptyBag } from '@/components/bag/EmptyBag'
import { ProductCard } from '@/components/home/ProductCard'
import type { Product, CartItem } from '@/lib/types'
import { ArrowLeft, Sparkles, ArrowRight } from 'lucide-react'

const FREE_SHIPPING_THRESHOLD = 200

const DEMO_ITEMS: CartItem[] = [
  {
    productId: '00000001-0000-0000-0000-000000000003',
    name: 'Naji - Gold Fur  (XL)',
    slug: 'naji-gold-fur-xl',
    price: 443.0,
    image: '/images/products/Naji Collection/Gold Fur Bag/Naji Collection -- Golden Fur.jpg',
    color: 'Gold Fur',
    quantity: 1,
    preorder: false,
  },
  {
    productId: 'c16dbae9-9c2c-4cc1-884c-08c793fd392b',
    name: 'Feroce Satchel Bag',
    slug: 'feroce-satchel-bag',
    price: 300.0,
    image: '/images/products/Satchel/Mens -- Satchel bag.jpg',
    color: 'Classic Monogram',
    quantity: 1,
    preorder: true,
  },
]

const RELATED: Product[] = [
  {
    id: '00000001-0000-0000-0000-000000000003',
    category_id: 'cat-womens',
    name: 'Naji - Gold Fur  (XL)',
    slug: 'naji-gold-fur-xl',
    description: 'Statement gold fur luxury bag.',
    price: 443,
    image_urls: ['/images/products/Naji Collection/Gold Fur Bag/Naji Collection -- Golden Fur.jpg'],
    color: 'Gold Fur',
    stock: 20,
    active: true,
    is_new: true,
    preorder: false,
    created_at: new Date().toISOString(),
  },
  {
    id: 'c16dbae9-9c2c-4cc1-884c-08c793fd392b',
    category_id: 'cat-mens',
    name: 'Feroce Satchel Bag',
    slug: 'feroce-satchel-bag',
    description: 'Classic monogram leather satchel.',
    price: 300,
    image_urls: ['/images/products/Satchel/Mens -- Satchel bag.jpg'],
    color: 'Classic Monogram',
    stock: 50,
    active: true,
    is_new: false,
    preorder: true,
    created_at: new Date().toISOString(),
  },
  {
    id: '00000001-0000-0000-0000-000000000002',
    category_id: 'cat-womens',
    name: 'Denim De Ville - Cream & Gold',
    slug: 'denim-de-ville-cream-gold',
    description: 'Signature cream and gold denim edition.',
    price: 350,
    image_urls: ['/images/products/Denim De Ville Collection/Cream %26 Gold/Preview 1.jpg'],
    color: 'Cream & Gold',
    stock: 50,
    active: true,
    is_new: true,
    preorder: false,
    created_at: new Date().toISOString(),
  },
  {
    id: '33718fac-9a18-44e6-a73b-32f49e24df78',
    category_id: 'cat-mens',
    name: 'Feroce Fanny Pack (Black)',
    slug: 'feroce-fanny-pack-black',
    description: 'High-utility urban luxury leather belt bag.',
    price: 250,
    image_urls: ['/images/products/Fanny Pack/Mens -- Fanny Pack bag.jpg'],
    color: 'Obsidian Black',
    stock: 50,
    active: true,
    is_new: false,
    preorder: true,
    created_at: new Date().toISOString(),
  },
]

export default function BagClient() {
  const searchParams = useSearchParams()
  const isDemo = searchParams.get('demo') === '1'

  const { items, totalCount, subtotal } = useCartStore()
  const displayItems = items.length > 0 ? items : (isDemo ? DEMO_ITEMS : [])

  const count = displayItems.reduce((acc, i) => acc + i.quantity, 0)
  const currentSubtotal = displayItems.reduce((acc, i) => acc + i.price * i.quantity, 0)
  const freeShippingDelta = FREE_SHIPPING_THRESHOLD - currentSubtotal
  const shippingProgress = Math.min(100, Math.max(0, (currentSubtotal / FREE_SHIPPING_THRESHOLD) * 100))
  const hasPreorders = displayItems.some((i) => i.preorder)
  const hasInStock = displayItems.some((i) => !i.preorder)

  return (
    <div className="bg-white dark:bg-[#070C1B] min-h-screen text-navy dark:text-[#F4F1EA] antialiased">
      {/* ── Top Atelier Subheader / Breadcrumb ── */}
      <section className="pt-28 pb-8 sm:pt-32 sm:pb-10 border-b border-gray-100 dark:border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 bg-[#F6F6F8] dark:bg-[#111A36] border border-gray-200/80 dark:border-white/10 text-[11px] font-semibold tracking-wider uppercase text-navy/70 dark:text-[#F4F1EA]/75 mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-gold" />
                Atelier Allocation · Dallas, TX
              </div>
              <h1 className="font-sans font-bold text-navy dark:text-[#F4F1EA] text-3xl sm:text-5xl md:text-6xl tracking-[-0.035em] leading-[1.05]">
                Your Curated Bag
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-full px-4 py-2 bg-[#F6F6F8] dark:bg-[#111A36] border border-gray-200/80 dark:border-white/10 text-xs font-semibold tracking-wide text-navy dark:text-[#F4F1EA]">
                ✦ {count} {count === 1 ? 'Piece' : 'Pieces'} Selected
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Main Content Section ── */}
      <section className="py-12 sm:py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {displayItems.length === 0 ? (
            <EmptyBag />
          ) : (
            <>
              {/* Two-column layout */}
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 items-start">
                {/* Left — Free Shipping Bar + Item Cards */}
                <div className="lg:col-span-7 xl:col-span-8 space-y-6">
                  {/* Free Shipping Progress Pill Card */}
                  <div className="rounded-[28px] sm:rounded-[32px] bg-[#F6F6F8] dark:bg-[#111A36] border border-gray-200/80 dark:border-white/10 p-5 sm:p-6 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
                    <div className="flex items-center justify-between text-xs sm:text-sm font-sans font-semibold mb-2.5">
                      {freeShippingDelta <= 0 ? (
                        <span className="text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5 font-bold">
                          <Sparkles size={14} className="text-gold" />
                          Complimentary US Express Shipping Unlocked
                        </span>
                      ) : (
                        <span className="text-navy/70 dark:text-[#F4F1EA]/75">
                          Add <strong className="text-navy dark:text-[#F4F1EA] font-bold">${freeShippingDelta.toFixed(2)}</strong> more for Complimentary Express Shipping
                        </span>
                      )}
                      <span className="text-xs text-navy/40 dark:text-[#F4F1EA]/45 font-mono">
                        {Math.round(shippingProgress)}%
                      </span>
                    </div>
                    <div className="h-2 w-full bg-gray-200/90 dark:bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gold transition-all duration-500 ease-out rounded-full"
                        style={{ width: `${shippingProgress}%` }}
                      />
                    </div>
                  </div>

                  {/* Split Shipment Notice if Bag contains both Pre-Order & In-Stock */}
                  {hasPreorders && hasInStock && (
                    <div className="rounded-[28px] bg-amber-50/80 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-400/25 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-500/20 flex items-center justify-center shrink-0 mt-0.5">
                          <Sparkles size={16} className="text-amber-700 dark:text-amber-300" />
                        </div>
                        <div>
                          <h4 className="font-sans font-bold text-xs sm:text-sm text-amber-950 dark:text-amber-200 uppercase tracking-wider">
                            Split Shipment & Pre-Order Allocation
                          </h4>
                          <p className="text-[11px] text-amber-900/80 dark:text-amber-200/80 font-sans mt-0.5 leading-relaxed">
                            Your bag contains ready-to-ship inventory and made-to-order Dallas atelier pre-orders. At checkout, you can reserve pre-orders with <strong>$0 down today</strong>, or complete payment for all items together.
                          </p>
                        </div>
                      </div>
                      <Link
                        href="/checkout"
                        className="shrink-0 bg-navy hover:bg-[#4A4D52] dark:bg-gold dark:text-navy dark:hover:bg-[#F4F1EA] text-white text-[10px] font-semibold uppercase tracking-wider px-4 py-2.5 rounded-full transition-all duration-200 shadow-2xs"
                      >
                        Checkout Options →
                      </Link>
                    </div>
                  )}

                  {/* List of Cart Items */}
                  <div className="space-y-4">
                    {displayItems.map((item) => (
                      <BagItem key={`${item.productId}-${item.color}`} item={item} />
                    ))}
                  </div>

                  {/* Continue Shopping Link */}
                  <div className="pt-2">
                    <Link
                      href="/shop"
                      className="inline-flex items-center gap-2 rounded-full px-6 py-3 bg-[#F6F6F8] dark:bg-[#111A36] hover:bg-gray-200/80 dark:hover:bg-[#172347] border border-gray-200/80 dark:border-white/10 text-xs font-semibold uppercase tracking-wider text-navy dark:text-[#F4F1EA] transition-all duration-200 shadow-xs"
                    >
                      <ArrowLeft size={14} />
                      <span>Continue Exploring Collection</span>
                    </Link>
                  </div>
                </div>

                {/* Right — Order summary */}
                <div className="lg:col-span-5 xl:col-span-4">
                  <div className="lg:sticky lg:top-28">
                    <OrderSummary items={displayItems} />
                  </div>
                </div>
              </div>

              {/* ── Complete the Look / Recommended Pairings ── */}
              <div className="mt-20 sm:mt-28 border-t border-gray-100 dark:border-white/10 pt-16 sm:pt-20">
                <div className="text-center mb-10 sm:mb-14">
                  <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 bg-[#F6F6F8] dark:bg-[#111A36] border border-gray-200/80 dark:border-white/10 text-[11px] font-semibold tracking-wider uppercase text-navy/70 dark:text-[#F4F1EA]/75 mb-3 shadow-2xs">
                    <Sparkles size={12} className="text-gold" />
                    Atelier Pairings
                  </div>
                  <h2 className="font-sans font-bold text-2xl sm:text-4xl text-navy dark:text-[#F4F1EA] tracking-[-0.035em]">
                    Complete The Ensemble
                  </h2>
                  <p className="text-xs sm:text-sm text-navy/60 dark:text-[#F4F1EA]/65 font-sans mt-2 max-w-md mx-auto">
                    Curated accessories and companion silhouettes designed to complement your selection.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
                  {RELATED.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              </div>

              {/* ── Bottom Bespoke Concierge Card ── */}
              <div className="mt-16 sm:mt-24 rounded-[32px] sm:rounded-[40px] bg-[#F6F6F8] dark:bg-[#111A36] border border-gray-200/80 dark:border-white/10 p-8 sm:p-14 text-center">
                <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 bg-white dark:bg-[#0A1128] border border-gray-200/80 dark:border-white/10 text-[11px] font-semibold tracking-wider uppercase text-navy/70 dark:text-[#F4F1EA]/75 mb-3 shadow-xs">
                  <Sparkles size={13} className="text-gold" />
                  Dallas Atelier Concierge
                </div>
                <h3 className="font-sans font-bold text-2xl sm:text-3xl text-navy dark:text-[#F4F1EA] tracking-[-0.03em] mb-2">
                  Bespoke Handbag Commissions & Private Allocations
                </h3>
                <p className="text-sm text-navy/60 dark:text-[#F4F1EA]/65 max-w-xl mx-auto mb-6 leading-relaxed">
                  Have questions about leather grain, custom monogram hardware, or international delivery? Connect directly with our Dallas atelier concierge.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 bg-[#4A4D52] hover:bg-navy dark:bg-gold dark:text-navy dark:hover:bg-[#F4F1EA] text-white rounded-full px-8 py-3.5 text-xs font-semibold uppercase tracking-wider transition-all duration-300 shadow-sm"
                  >
                    Contact Concierge
                    <ArrowRight size={14} />
                  </Link>
                  <Link
                    href="/shop"
                    className="rounded-full px-8 py-3.5 text-xs font-semibold uppercase tracking-wider text-navy dark:text-[#F4F1EA] bg-white dark:bg-[#0A1128] border border-gray-200 dark:border-white/15 hover:border-navy dark:hover:border-gold/50 transition-all duration-300"
                  >
                    Return to Boutique
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  )
}
