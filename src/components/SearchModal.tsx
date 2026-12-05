'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { formatPrice } from '@/lib/types'
import { Search, X, ArrowRight, Sparkles, ShoppingBag } from 'lucide-react'

interface SearchProduct {
  id: string
  name: string
  slug: string
  price: number
  image_urls: string[]
  color: string
  collection: string | null
}

const QUICK_SUGGESTIONS = [
  'Naji Gold Fur',
  'Denim De Ville',
  'Satchel',
  'Fanny Pack',
  'Red Fur',
  'Cream & Gold',
]

export function SearchModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchProduct[]>([])
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      const urlQ = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('q') : null
      setQuery(urlQ || '')
      setResults([])
      setTimeout(() => inputRef.current?.focus(), 80)
    }
  }, [open])

  useEffect(() => {
    if (!query.trim()) {
      setResults([])
      setLoading(false)
      return
    }

    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        const supabase = createClient()
        const { data, error } = await supabase
          .from('products')
          .select('id, name, slug, price, image_urls, color, collection')
          .eq('active', true)
          .or(
            'name.ilike.%' +
              query +
              '%,color.ilike.%' +
              query +
              '%,collection.ilike.%' +
              query +
              '%,description.ilike.%' +
              query +
              '%',
          )
          .limit(8)

        if (!error && data) {
          setResults(data as SearchProduct[])
        } else {
          setResults([])
        }
      } catch (err) {
        console.error('Search error:', err)
        setResults([])
      } finally {
        setLoading(false)
      }
    }, 250)

    return () => clearTimeout(timer)
  }, [query])

  useEffect(() => {
    if (!open) return
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center p-4 sm:p-6 md:p-10 pt-16 sm:pt-24 bg-navy/40 dark:bg-black/65 backdrop-blur-md transition-opacity duration-300"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-[#0A1128] rounded-[32px] sm:rounded-[40px] border border-gray-200/80 dark:border-gold/25 shadow-[0_24px_70px_rgba(10,17,40,0.18)] dark:shadow-[0_24px_70px_rgba(0,0,0,0.65)] overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Top Atelier Search Input Bar ── */}
        <div className="p-4 sm:p-5 flex items-center gap-3.5 border-b border-gray-100 dark:border-white/10 bg-white dark:bg-[#0A1128] shrink-0">
          <div className="w-9 h-9 rounded-full bg-[#F6F6F8] dark:bg-[#111A36] border border-gray-200/80 dark:border-white/15 flex items-center justify-center text-navy dark:text-gold shrink-0">
            <Search size={18} strokeWidth={2} />
          </div>

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search silhouettes, materials, collections..."
            className="flex-1 font-sans text-base sm:text-lg font-medium text-navy dark:text-[#F4F1EA] placeholder:text-navy/35 dark:placeholder:text-[#F4F1EA]/40 focus:outline-none bg-transparent"
          />

          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-navy/40 dark:text-[#F4F1EA]/50 hover:text-navy dark:hover:text-[#F4F1EA] transition-colors"
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 bg-[#F6F6F8] hover:bg-gray-200/80 dark:bg-[#111A36] dark:hover:bg-[#172347] border border-gray-200/80 dark:border-white/15 text-[10px] font-semibold uppercase tracking-wider text-navy/60 dark:text-[#F4F1EA]/70 hover:text-navy dark:hover:text-gold transition-colors shrink-0 cursor-pointer"
          >
            <span>ESC</span>
          </button>
        </div>

        {/* ── Scrollable Body Area ── */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1">
          {/* Case 1: Initial state (query is empty) */}
          {!query.trim() && (
            <div className="space-y-6">
              {/* Quick Suggestion Pills */}
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 bg-[#F6F6F8] dark:bg-[#111A36] text-[10px] font-semibold tracking-wider uppercase text-navy/60 dark:text-[#F4F1EA]/70 mb-3">
                  <Sparkles size={11} className="text-gold" />
                  Atelier Suggestions
                </div>
                <div className="flex flex-wrap gap-2">
                  {QUICK_SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => setQuery(suggestion)}
                      className="rounded-full px-4 py-2 bg-[#F6F6F8] hover:bg-navy hover:text-white dark:bg-[#111A36] dark:hover:bg-gold dark:hover:text-navy border border-gray-200/70 dark:border-white/10 text-xs font-medium text-navy/80 dark:text-[#F4F1EA]/85 transition-all duration-200 cursor-pointer"
                    >
                      ✦ {suggestion}
                    </button>
                  ))}
                </div>
              </div>

              {/* Curated Archive Links */}
              <div className="pt-2">
                <p className="text-[10px] uppercase tracking-widest font-semibold text-navy/40 dark:text-[#F4F1EA]/50 mb-3 pl-1">
                  Featured Archives
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <Link
                    href="/shop/womens"
                    onClick={onClose}
                    className="rounded-[22px] bg-[#F6F6F8] hover:bg-gray-100/90 dark:bg-[#111A36] dark:hover:bg-[#172347] border border-gray-200/70 dark:border-white/10 p-4 flex items-center justify-between transition-colors group cursor-pointer"
                  >
                    <div>
                      <p className="font-sans font-bold text-xs uppercase tracking-wider text-navy dark:text-[#F4F1EA]">
                        Women&apos;s Collection
                      </p>
                      <p className="text-[11px] text-navy/55 dark:text-[#F4F1EA]/60 mt-0.5">
                        Statement runway & fur bags
                      </p>
                    </div>
                    <ArrowRight
                      size={14}
                      className="text-navy/40 dark:text-[#F4F1EA]/50 group-hover:text-navy dark:group-hover:text-gold group-hover:translate-x-1 transition-all"
                    />
                  </Link>

                  <Link
                    href="/shop/mens"
                    onClick={onClose}
                    className="rounded-[22px] bg-[#F6F6F8] hover:bg-gray-100/90 dark:bg-[#111A36] dark:hover:bg-[#172347] border border-gray-200/70 dark:border-white/10 p-4 flex items-center justify-between transition-colors group cursor-pointer"
                  >
                    <div>
                      <p className="font-sans font-bold text-xs uppercase tracking-wider text-navy dark:text-[#F4F1EA]">
                        Men&apos;s Archive
                      </p>
                      <p className="text-[11px] text-navy/55 dark:text-[#F4F1EA]/60 mt-0.5">
                        Structured satchels & belt bags
                      </p>
                    </div>
                    <ArrowRight
                      size={14}
                      className="text-navy/40 dark:text-[#F4F1EA]/50 group-hover:text-navy dark:group-hover:text-gold group-hover:translate-x-1 transition-all"
                    />
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Case 2: Loading State */}
          {query.trim() && loading && (
            <div className="space-y-3 py-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-navy/40 dark:text-[#F4F1EA]/50 px-1 mb-2">
                <span className="w-2 h-2 rounded-full bg-gold animate-ping" />
                Searching Atelier Vault…
              </div>
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 p-3 rounded-[22px] bg-[#F6F6F8] dark:bg-[#111A36] animate-pulse"
                >
                  <div className="w-14 h-16 sm:w-16 sm:h-20 rounded-[18px] bg-gray-200 dark:bg-white/10 shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-3/4 rounded-full bg-gray-200 dark:bg-white/10" />
                    <div className="h-3 w-1/3 rounded-full bg-gray-200 dark:bg-white/10" />
                  </div>
                  <div className="h-6 w-16 rounded-full bg-gray-200 dark:bg-white/10 shrink-0" />
                </div>
              ))}
            </div>
          )}

          {/* Case 3: Empty Results */}
          {query.trim() && !loading && results.length === 0 && (
            <div className="rounded-[28px] bg-[#F6F6F8] dark:bg-[#111A36] border border-gray-200/80 dark:border-white/10 p-8 sm:p-10 text-center my-2">
              <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-white dark:bg-[#0A1128] border border-gray-200/80 dark:border-white/15 flex items-center justify-center text-navy/40 dark:text-[#F4F1EA]/50">
                <Search size={20} />
              </div>
              <h3 className="font-sans font-bold text-lg text-navy dark:text-[#F4F1EA] tracking-tight mb-1">
                No Creations Found
              </h3>
              <p className="text-xs sm:text-sm text-navy/60 dark:text-[#F4F1EA]/65 max-w-sm mx-auto mb-6">
                No results matched &ldquo;{query}&rdquo;. Try searching for &ldquo;Naji&rdquo;, &ldquo;Denim&rdquo;, &ldquo;Satchel&rdquo;, or &ldquo;Fur&rdquo;.
              </p>
              <Link
                href="/shop"
                onClick={onClose}
                className="inline-flex items-center gap-2 bg-[#4A4D52] hover:bg-navy dark:bg-gold dark:hover:bg-[#F4F1EA] text-white dark:text-navy rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-wider transition-all duration-300 shadow-sm"
              >
                <span>Browse Full Collection</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          )}

          {/* Case 4: Results List */}
          {query.trim() && !loading && results.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between px-1 mb-2">
                <span className="text-[11px] font-sans font-semibold tracking-wider uppercase text-navy/50 dark:text-[#F4F1EA]/60">
                  ✦ {results.length} {results.length === 1 ? 'Masterpiece' : 'Masterpieces'} Found
                </span>
                <span className="text-[10px] font-sans text-navy/40 dark:text-[#F4F1EA]/45">
                  FÉROCE Fashion Archive
                </span>
              </div>

              <div className="space-y-1.5">
                {results.map((p) => {
                  const imageSrc =
                    p.image_urls && p.image_urls.length > 0
                      ? p.image_urls[0]
                      : '/images/products/Denim De Ville Collection/Blue %26 Gold/Denim De Ville Collection --Blue %26 Gold.jpg'

                  return (
                    <Link
                      key={p.id}
                      href={'/product/' + p.slug}
                      onClick={onClose}
                      className="flex items-center justify-between gap-4 p-2.5 sm:p-3 rounded-[24px] hover:bg-[#F6F6F8] dark:hover:bg-[#111A36] border border-transparent hover:border-gray-200/70 dark:hover:border-white/10 transition-all duration-200 group cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-14 h-16 sm:w-16 sm:h-20 rounded-[18px] overflow-hidden bg-[#ECECEE] dark:bg-[#172347] border border-gray-100 dark:border-white/10 shrink-0">
                          <img
                            src={imageSrc}
                            alt={p.name}
                            className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
                            loading="lazy"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-navy/40 dark:text-[#F4F1EA]/50 truncate">
                            {p.collection || 'Atelier Collection'}
                          </p>
                          <h4 className="font-sans font-bold text-sm sm:text-base text-navy dark:text-[#F4F1EA] group-hover:text-gold transition-colors truncate">
                            {p.name}
                          </h4>
                          <p className="text-xs text-navy/55 dark:text-[#F4F1EA]/60 font-sans truncate mt-0.5">
                            {p.color || 'Dallas Atelier'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-sans font-bold text-xs sm:text-sm text-navy dark:text-[#F4F1EA]">
                          {formatPrice(p.price)}
                        </span>
                        <span className="hidden sm:inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 bg-[#4A4D52] group-hover:bg-navy dark:bg-gold dark:text-navy dark:group-hover:bg-[#F4F1EA] text-white text-[10px] font-semibold uppercase tracking-wider transition-colors shadow-xs">
                          <span>View</span>
                          <ArrowRight size={11} />
                        </span>
                      </div>
                    </Link>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* ── Bottom Modal Footer Bar ── */}
        <div className="px-6 py-3.5 bg-[#F6F6F8] dark:bg-[#070C1B] border-t border-gray-100 dark:border-white/10 flex items-center justify-between text-[11px] text-navy/50 dark:text-[#F4F1EA]/55 font-sans shrink-0">
          <span>FÉROCE Fashion · Dallas, TX</span>
          <span>Press ESC to dismiss</span>
        </div>
      </div>
    </div>
  )
}
