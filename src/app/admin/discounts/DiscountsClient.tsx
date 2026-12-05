'use client'

import { useState } from 'react'
import { Tag, Plus, Trash2, CheckCircle2, PauseCircle, Sparkles, Calendar, Package, Lock } from 'lucide-react'
import type { PromoCodeRow } from '@/lib/promo'
import { formatPrice } from '@/lib/types'

interface SimpleProduct {
  id: string
  name: string
  price: number
  stock: number
  active: boolean
}

interface DiscountsClientProps {
  initialPromoCodes: PromoCodeRow[]
  products: SimpleProduct[]
}

export function DiscountsClient({ initialPromoCodes, products }: DiscountsClientProps) {
  const [promoCodes, setPromoCodes] = useState<PromoCodeRow[]>(initialPromoCodes)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [code, setCode] = useState('')
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage')
  const [discountValue, setDiscountValue] = useState('10')
  const [selectedProducts, setSelectedProducts] = useState<string[]>([])
  const [maxUsesPerProduct, setMaxUsesPerProduct] = useState('')
  const [maxUses, setMaxUses] = useState('')
  const [expiresAt, setExpiresAt] = useState('')
  const [description, setDescription] = useState('')
  const [membersOnly, setMembersOnly] = useState(true)

  const productNameMap = new Map(products.map((p) => [p.id, p.name]))

  const toggleProduct = (id: string) => {
    setSelectedProducts((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)

    try {
      const res = await fetch('/api/admin/discounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          discount_type: discountType,
          discount_value: Number(discountValue),
          eligible_product_ids: selectedProducts.length > 0 ? selectedProducts : null,
          max_uses_per_product: maxUsesPerProduct ? Number(maxUsesPerProduct) : null,
          max_uses: maxUses ? Number(maxUses) : null,
          expires_at: expiresAt ? new Date(`${expiresAt}T23:59:59-06:00`).toISOString() : null,
          description,
          members_only: membersOnly,
          active: true,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Failed to create promo code.')
      } else {
        setPromoCodes((prev) => [data.promoCode, ...prev])
        setCode('')
        setDiscountValue('10')
        setSelectedProducts([])
        setMaxUsesPerProduct('')
        setMaxUses('')
        setExpiresAt('')
        setDescription('')
        setMembersOnly(true)
        setShowForm(false)
      }
    } catch {
      setError('Network error while creating promo code.')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = async (promo: PromoCodeRow) => {
    const nextActive = !promo.active
    const res = await fetch(`/api/admin/discounts/${promo.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: nextActive }),
    })
    if (res.ok) {
      const data = await res.json()
      setPromoCodes((prev) => prev.map((p) => (p.id === promo.id ? data.promoCode : p)))
    }
  }

  const handleDelete = async (id: string, promoCode: string) => {
    if (!confirm(`Delete promo code "${promoCode}"?`)) return
    const res = await fetch(`/api/admin/discounts/${id}`, { method: 'DELETE' })
    if (res.ok) {
      setPromoCodes((prev) => prev.filter((p) => p.id !== id))
    }
  }

  const activeCount = promoCodes.filter((p) => p.active).length
  const totalRedemptions = promoCodes.reduce((sum, p) => sum + (p.uses_count || 0), 0)

  const inputClass =
    'w-full rounded-2xl border border-gray-200/90 dark:border-white/15 bg-white dark:bg-[#0A1128] px-4 py-3 text-sm text-navy dark:text-[#F4F1EA] placeholder:text-gray-400 dark:placeholder:text-[#F4F1EA]/40 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all font-sans'
  const labelClass =
    'block text-[11px] font-sans uppercase tracking-[0.14em] text-navy/60 dark:text-[#F4F1EA]/65 font-semibold mb-2'

  return (
    <div className="space-y-8">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 flex-1 max-w-2xl">
          <div className="rounded-[24px] bg-[#F6F6F8] dark:bg-[#111A36] border border-gray-200/80 dark:border-white/10 p-5 shadow-xs">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-navy/50 dark:text-[#F4F1EA]/55">Total Codes</div>
            <div className="text-2xl sm:text-3xl font-bold text-navy dark:text-[#F4F1EA] mt-1">{promoCodes.length}</div>
          </div>
          <div className="rounded-[24px] bg-emerald-50/70 dark:bg-emerald-500/15 border border-emerald-200/80 dark:border-emerald-400/30 p-5 shadow-xs">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">Active</div>
            <div className="text-2xl sm:text-3xl font-bold text-emerald-950 dark:text-emerald-200 mt-1">{activeCount}</div>
          </div>
          <div className="rounded-[24px] bg-[#F6F6F8] dark:bg-[#111A36] border border-gray-200/80 dark:border-white/10 p-5 shadow-xs col-span-2 sm:col-span-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-navy/50 dark:text-[#F4F1EA]/55">Redemptions</div>
            <div className="text-2xl sm:text-3xl font-bold text-navy dark:text-[#F4F1EA] mt-1">{totalRedemptions}</div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 bg-[#4A4D52] hover:bg-navy dark:bg-gold dark:text-navy dark:hover:bg-[#F4F1EA] text-white text-xs font-semibold uppercase tracking-wider rounded-full px-6 py-3 transition-all shadow-sm cursor-pointer"
        >
          <Plus size={14} className="text-gold dark:text-navy" />
          <span>{showForm ? 'Close Form' : 'Create Promo Code'}</span>
        </button>
      </div>

      {/* Create Form */}
      {showForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-[32px] bg-[#F6F6F8] dark:bg-[#111A36] border border-gray-200/80 dark:border-white/15 p-6 sm:p-8 space-y-6 shadow-xs"
        >
          <div className="flex items-center gap-2.5 border-b border-gray-200/70 dark:border-white/10 pb-4">
            <Tag size={16} className="text-gold-dark dark:text-gold" />
            <h2 className="font-sans font-bold text-lg text-navy dark:text-[#F4F1EA]">New Promotional Discount</h2>
          </div>

          {error && (
            <div className="rounded-2xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-400/30 px-4 py-3 text-xs font-semibold text-rose-800 dark:text-rose-300">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Promo Code</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="e.g. HANDMADE"
                className={`${inputClass} font-mono uppercase`}
                required
              />
            </div>
            <div>
              <label className={labelClass}>Discount Type</label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value === 'fixed' ? 'fixed' : 'percentage')}
                className={inputClass}
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount ($)</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>
                {discountType === 'percentage' ? 'Percent Off (%)' : 'Amount Off ($)'}
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                max={discountType === 'percentage' ? '100' : undefined}
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                className={inputClass}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Expiration Date (Optional)</label>
              <input
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Limit Per Bag Style (Optional)</label>
              <input
                type="number"
                min="1"
                value={maxUsesPerProduct}
                onChange={(e) => setMaxUsesPerProduct(e.target.value)}
                placeholder="e.g. 15"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Total Checkout Cap (Optional)</label>
              <input
                type="number"
                min="1"
                value={maxUses}
                onChange={(e) => setMaxUses(e.target.value)}
                placeholder="Unlimited"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>
              Eligible Products (Leave all unchecked to apply storewide)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {products.map((product) => {
                const checked = selectedProducts.includes(product.id)
                return (
                  <label
                    key={product.id}
                    className={`flex items-center justify-between gap-2 p-3.5 rounded-2xl border cursor-pointer transition-all ${
                      checked
                        ? 'bg-white dark:bg-[#0A1128] border-gold ring-2 ring-gold/20'
                        : 'bg-white/70 dark:bg-[#0A1128]/70 border-gray-200/80 dark:border-white/10 hover:border-navy/30 dark:hover:border-gold/40'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleProduct(product.id)}
                        className="accent-[#D4AF37] rounded cursor-pointer"
                      />
                      <span className="text-xs font-semibold text-navy dark:text-[#F4F1EA] truncate">{product.name}</span>
                    </div>
                    <span className="text-[11px] font-mono text-navy/50 dark:text-[#F4F1EA]/55 shrink-0">
                      {formatPrice(product.price)}
                    </span>
                  </label>
                )
              })}
            </div>
          </div>

          <div>
            <label className={labelClass}>Internal Description / Note</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. 10% off Naji Fur Bags — ends January 2nd"
              className={inputClass}
            />
          </div>

          <label className="flex items-center gap-3 p-4 rounded-2xl bg-white dark:bg-[#0A1128] border border-gray-200/80 dark:border-white/15 cursor-pointer">
            <input
              type="checkbox"
              checked={membersOnly}
              onChange={(e) => setMembersOnly(e.target.checked)}
              className="accent-[#D4AF37] rounded cursor-pointer"
            />
            <div>
              <div className="text-xs font-bold text-navy dark:text-[#F4F1EA] uppercase tracking-wider">
                Restrict to Signed-Up Customers Only
              </div>
              <div className="text-[11px] text-navy/55 dark:text-[#F4F1EA]/60">
                Customers must sign in or create an account to apply this promo code.
              </div>
            </div>
          </label>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-6 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider text-navy/60 dark:text-[#F4F1EA]/65 hover:text-navy dark:hover:text-[#F4F1EA] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-navy hover:bg-gold hover:text-navy dark:bg-gold dark:text-navy dark:hover:bg-[#F4F1EA] text-white text-xs font-semibold uppercase tracking-wider px-8 py-3 rounded-full transition-all cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Promo Code'}
            </button>
          </div>
        </form>
      )}

      {/* Promo Codes List */}
      <div className="rounded-[32px] sm:rounded-[40px] bg-white dark:bg-[#0A1128] border border-gray-200/80 dark:border-white/10 p-6 sm:p-8 shadow-[0_8px_32px_rgba(0,0,0,0.02)] space-y-5">
        <div className="border-b border-gray-100 dark:border-white/10 pb-4">
          <h2 className="font-sans font-bold text-xl text-navy dark:text-[#F4F1EA] tracking-tight">Configured Promo Codes</h2>
          <p className="text-xs text-navy/50 dark:text-[#F4F1EA]/55 mt-0.5">
            Validated server-side and automatically applied to Stripe Checkout line items.
          </p>
        </div>

        {promoCodes.length === 0 ? (
          <div className="py-12 text-center text-xs text-navy/45 dark:text-[#F4F1EA]/50">
            No promo codes configured yet.
          </div>
        ) : (
          <div className="space-y-4">
            {promoCodes.map((promo) => {
              const isExpired = Boolean(promo.expires_at && new Date(promo.expires_at) < new Date())
              const eligibleNames = (promo.eligible_product_ids || [])
                .map((id) => productNameMap.get(id) || id)
              const productUses = promo.product_uses || {}

              return (
                <div
                  key={promo.id}
                  className="rounded-[24px] bg-[#F6F6F8] dark:bg-[#111A36] border border-gray-200/80 dark:border-white/10 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                >
                  <div className="space-y-2.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-navy dark:bg-[#0A1128] text-white dark:text-[#F4F1EA] border border-transparent dark:border-gold/30 font-mono text-xs font-bold tracking-wider">
                        <Tag size={12} className="text-gold" />
                        {promo.code}
                      </span>
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gold/15 border border-gold/30 text-navy dark:text-gold text-xs font-bold">
                        <Sparkles size={11} className="text-gold-dark dark:text-gold" />
                        {promo.discount_type === 'percentage'
                          ? `${Number(promo.discount_value)}% Off`
                          : `${formatPrice(Number(promo.discount_value))} Off`}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          !promo.active || isExpired
                            ? 'bg-gray-200 dark:bg-white/10 text-navy/60 dark:text-[#F4F1EA]/65'
                            : 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-400/30'
                        }`}
                      >
                        {isExpired ? 'Expired' : promo.active ? 'Active' : 'Paused'}
                      </span>
                      {promo.members_only !== false && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white dark:bg-[#0A1128] border border-gray-200/80 dark:border-white/15 text-[10px] font-semibold uppercase tracking-wider text-navy/70 dark:text-[#F4F1EA]/75">
                          <Lock size={10} className="text-gold-dark dark:text-gold" />
                          Signed-Up Members Only
                        </span>
                      )}
                    </div>

                    {promo.description && (
                      <p className="text-xs text-navy/70 dark:text-[#F4F1EA]/75">{promo.description}</p>
                    )}

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-navy/60 dark:text-[#F4F1EA]/65">
                      <span className="inline-flex items-center gap-1.5">
                        <Package size={12} className="text-navy/45 dark:text-[#F4F1EA]/50" />
                        Applies to:{' '}
                        <strong className="text-navy dark:text-[#F4F1EA]">
                          {eligibleNames.length > 0 ? eligibleNames.join(', ') : 'All Products'}
                        </strong>
                      </span>

                      {promo.expires_at && (
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar size={12} className="text-navy/45 dark:text-[#F4F1EA]/50" />
                          Ends{' '}
                          <strong className="text-navy dark:text-[#F4F1EA]">
                            {new Date(promo.expires_at).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                              timeZone: 'America/Chicago',
                            })}
                          </strong>
                        </span>
                      )}

                      {promo.max_uses_per_product !== null && (
                        <span>
                          Per-bag limit:{' '}
                          <strong className="text-navy dark:text-[#F4F1EA]">{promo.max_uses_per_product}</strong>
                        </span>
                      )}
                    </div>

                    {promo.max_uses_per_product !== null && (promo.eligible_product_ids || []).length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {(promo.eligible_product_ids || []).map((pid) => {
                          const used = Number(productUses[pid] || 0)
                          const remaining = Math.max(0, promo.max_uses_per_product! - used)
                          return (
                            <span
                              key={pid}
                              className="text-[10px] font-medium px-2.5 py-1 rounded-full bg-white dark:bg-[#0A1128] border border-gray-200/80 dark:border-white/15 text-navy/70 dark:text-[#F4F1EA]/75"
                            >
                              {productNameMap.get(pid) || pid}: <strong>{remaining}</strong> / {promo.max_uses_per_product} left
                            </span>
                          )
                        })}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(promo)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white dark:bg-[#0A1128] hover:bg-gray-100 dark:hover:bg-[#172347] border border-gray-200 dark:border-white/15 text-xs font-semibold text-navy dark:text-[#F4F1EA] cursor-pointer transition-colors"
                    >
                      {promo.active ? <PauseCircle size={14} /> : <CheckCircle2 size={14} className="text-emerald-600 dark:text-emerald-400" />}
                      <span>{promo.active ? 'Pause' : 'Activate'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(promo.id, promo.code)}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-rose-50 dark:bg-rose-500/15 hover:bg-rose-600 dark:hover:bg-rose-600 text-rose-600 dark:text-rose-300 hover:text-white text-xs font-semibold cursor-pointer transition-colors"
                    >
                      <Trash2 size={13} />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
