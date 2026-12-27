'use client'

import Link from 'next/link'
import Image from 'next/image'
import { ShoppingBag, ArrowUpRight, Sparkles } from 'lucide-react'
import { useCartStore } from '@/store/cart'
import { useStoreSettings } from '@/components/StoreSettingsContext'

const FEATURED_HERO_PRODUCTS = [
  {
    id: '00000001-0000-0000-0000-000000000003',
    name: 'Naji - Gold Fur  (XL)',
    price: 443,
    slug: 'naji-gold-fur-xl',
    image: '/images/products/naji-gold-fur-hero.jpg',
    color: 'Gold Fur',
    preorder: false,
  },
  {
    id: 'c16dbae9-9c2c-4cc1-884c-08c793fd392b',
    name: 'Feroce Satchel Bag',
    price: 300,
    slug: 'feroce-satchel-bag',
    image: '/images/products/mens-satchel-hero.jpg',
    color: 'Obsidian Black',
    preorder: true,
  },
  {
    id: '33718fac-9a18-44e6-a73b-32f49e24df78',
    name: 'Feroce Fanny Pack (Black)',
    price: 250,
    slug: 'feroce-fanny-pack-black',
    image: '/images/products/Fanny Pack/Mens -- Fanny Pack 2.jpg',
    color: 'Dallas Midnight',
    preorder: true,
  },
]

const CLIENT_AVATARS = [
  '/images/avatars/avatar-1.jpg',
  '/images/avatars/avatar-2.jpg',
  '/images/avatars/avatar-3.jpg',
]

export function HeroSection() {
  const s = useStoreSettings()
  const addItem = useCartStore((s) => s.addItem)
  const openMiniCart = useCartStore((s) => s.openMiniCart)

  const handleQuickAdd = (p: typeof FEATURED_HERO_PRODUCTS[0], e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    addItem({
      productId: p.id,
      name: p.name,
      price: p.price,
      image: p.image,
      color: p.color,
      slug: p.slug,
      preorder: p.preorder,
    })
    openMiniCart()
  }

  return (
    <section className="bg-white dark:bg-[#0A1128] w-full max-w-full overflow-hidden pt-8 sm:pt-14 pb-16 sm:pb-24 border-b border-transparent dark:border-white/10 transition-colors duration-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        {/* ── TOP SECTION: Asymmetric Editorial Header (Matching Reference Image) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
          {/* Left Column: Bold Modern Sans-serif Headline with Inline CTA Capsule */}
          <div className="lg:col-span-8">
            <h1 className="font-sans text-3xl sm:text-6xl lg:text-[72px] font-bold tracking-tight leading-[1.1] sm:leading-[1.08] text-navy dark:text-[#F4F1EA]">
              <span>{s.hero_headline_line1}</span>
              <br />
              <span>{s.hero_headline_line2}</span>
              <br />
              <span className="inline-flex items-center flex-wrap gap-3 sm:gap-5 mt-2">
                <span>{s.hero_brand_word}</span>
                <Link
                  href={s.hero_cta_href}
                  className="group inline-flex items-center gap-2 bg-[#4A4D52] hover:bg-navy dark:bg-gold dark:hover:bg-[#F4F1EA] text-white dark:text-navy px-4 sm:px-6 py-2 sm:py-3.5 rounded-full text-xs sm:text-sm font-medium tracking-normal transition-all duration-300 shadow-sm"
                >
                  <span>{s.hero_cta_label}</span>
                  <ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </Link>
              </span>
            </h1>
          </div>

          {/* Right Column: Micro Social-Proof Cluster & Editorial Quote */}
          <div className="lg:col-span-4 flex flex-col justify-end lg:pl-6 pb-2">
            <div className="flex items-center gap-3">
              {/* Overlapping Client Avatars */}
              <div className="flex -space-x-2.5 overflow-hidden">
                {CLIENT_AVATARS.map((src, i) => (
                  <img
                    key={i}
                    src={src}
                    alt="Verified Client"
                    className="inline-block h-8 w-8 sm:h-9 sm:w-9 rounded-full ring-2 ring-white dark:ring-[#0A1128] object-cover"
                  />
                ))}
              </div>
              <div>
                <p className="font-sans text-xs sm:text-sm font-bold text-navy dark:text-[#F4F1EA] tracking-tight">
                  {s.hero_reviews_label}
                </p>
              </div>
            </div>

            {/* Subtle Divider Line & Fashion Editorial Statement */}
            <div className="mt-4 pt-3 flex items-start gap-4">
              <div className="w-12 h-px bg-gray-300 dark:bg-gold/40 mt-2 shrink-0" />
              <p className="font-sans text-xs text-navy/60 dark:text-[#F4F1EA]/70 leading-relaxed max-w-xs font-normal">
                {s.hero_statement}
              </p>
            </div>
          </div>
        </div>

        {/* ── BOTTOM SECTION: 3-Column Product Showcase Shelf (Matching Reference Image) ── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 mt-12 sm:mt-16">
          {FEATURED_HERO_PRODUCTS.map((prod) => (
            <Link
              key={prod.id}
              href={`/product/${prod.slug}`}
              className="group relative block aspect-[3/4] sm:aspect-[4/5] rounded-[28px] sm:rounded-[36px] overflow-hidden bg-[#ECECEE] dark:bg-[#111A36] dark:ring-1 dark:ring-white/10 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_32px_rgba(0,0,0,0.08)] dark:shadow-[0_14px_36px_rgba(0,0,0,0.45)] transition-all duration-500"
            >
              {/* On-Figure Fashion Imagery */}
              <img
                src={prod.image}
                alt={prod.name}
                className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                loading="eager"
              />

              {/* Signature Floating Frosted Glass Pill Capsule at the Bottom */}
              <div className="absolute bottom-5 inset-x-5 sm:inset-x-6 backdrop-blur-md bg-white/75 dark:bg-[#0A1128]/80 border border-white/70 dark:border-gold/25 rounded-full px-5 py-3 flex items-center justify-between shadow-[0_8px_30px_rgba(0,0,0,0.06)] transition-all duration-300 group-hover:bg-white/90 dark:group-hover:bg-[#0A1128]/95">
                <span className="font-sans text-sm sm:text-base font-semibold text-navy dark:text-[#F4F1EA] tracking-tight">
                  ${prod.price.toFixed(2)}
                </span>
                <button
                  type="button"
                  onClick={(e) => handleQuickAdd(prod, e)}
                  aria-label={`Add ${prod.name} to bag`}
                  className="w-10 h-10 rounded-full bg-navy dark:bg-gold text-white dark:text-navy hover:bg-gold dark:hover:bg-[#F4F1EA] hover:text-navy flex items-center justify-center transition-all duration-300 shadow-sm shrink-0"
                >
                  <ShoppingBag size={16} strokeWidth={1.8} />
                </button>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
