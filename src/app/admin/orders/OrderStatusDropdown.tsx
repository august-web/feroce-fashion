'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronDown, Loader2 } from 'lucide-react'

const STATUSES = ['pending', 'paid', 'shipped', 'cancelled'] as const

interface OrderStatusDropdownProps {
  orderId: string
  currentStatus: string
}

export function OrderStatusDropdown({ orderId, currentStatus }: OrderStatusDropdownProps) {
  const [status, setStatus] = useState(currentStatus)
  const [saving, setSaving] = useState(false)
  const router = useRouter()

  const handleChange = async (newStatus: string) => {
    setStatus(newStatus)
    setSaving(true)

    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      if (res.ok) {
        router.refresh()
      }
    } catch {
      // Silently fail
    } finally {
      setSaving(false)
    }
  }

  const statusStyles: Record<string, string> = {
    paid: 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-400/30',
    shipped: 'bg-blue-50 text-blue-700 border-blue-200/80 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-400/30',
    cancelled: 'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-400/30',
    pending: 'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-400/30',
  }

  const currentStyle =
    statusStyles[status] ||
    'bg-gray-50 text-gray-700 border-gray-200 dark:bg-white/10 dark:text-[#F4F1EA]/80 dark:border-white/15'

  return (
    <div className="relative inline-flex items-center">
      <select
        value={status}
        onChange={(e) => handleChange(e.target.value)}
        disabled={saving}
        aria-label="Order status"
        className={`appearance-none rounded-full border px-3 py-1.5 pr-7 text-[10px] font-mono uppercase tracking-[0.15em] font-semibold cursor-pointer focus:outline-none focus:ring-2 focus:ring-gold/30 disabled:opacity-60 transition-all ${currentStyle}`}
      >
        {STATUSES.map((s) => (
          <option key={s} value={s} className="bg-white dark:bg-[#0A1128] text-navy dark:text-[#F4F1EA] font-normal">
            {s.toUpperCase()}
          </option>
        ))}
      </select>
      <div className="pointer-events-none absolute right-2.5 flex items-center">
        {saving ? (
          <Loader2 className="w-3 h-3 animate-spin text-navy/40 dark:text-[#F4F1EA]/45" />
        ) : (
          <ChevronDown className="w-3 h-3 opacity-60" />
        )}
      </div>
    </div>
  )
}
