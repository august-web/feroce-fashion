'use client'

import { logoutAction } from '@/lib/auth-actions'

export function AccountActions() {
  return (
    <div className="flex flex-wrap gap-3">
      <button
        onClick={() => logoutAction()}
        className="px-6 py-3 text-[11px] font-sans uppercase tracking-luxury text-navy dark:text-[#F4F1EA] border border-line dark:border-white/15 hover:bg-navy hover:text-white dark:hover:bg-gold dark:hover:text-navy dark:hover:border-gold transition-all min-h-[44px] w-full"
      >
        Sign Out
      </button>
    </div>
  )
}
