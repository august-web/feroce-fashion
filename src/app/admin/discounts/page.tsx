import type { Metadata } from 'next'
import { createAdminClient } from '@/lib/supabase/admin'
import type { PromoCodeRow } from '@/lib/promo'
import { DiscountsClient } from './DiscountsClient'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Discounts & Promo Codes — FÉROCE Fashion Admin',
  description: 'Create and manage FÉROCE Fashion promotional discount codes.',
}

export default async function AdminDiscountsPage() {
  const supabase = createAdminClient()

  const [{ data: promoCodes }, { data: products }] = await Promise.all([
    supabase.from('promo_codes').select('*').order('created_at', { ascending: false }),
    supabase.from('products').select('id, name, price, stock, active').order('name'),
  ])

  return (
    <div className="p-5 sm:p-8 lg:p-12 space-y-10 max-w-[1440px] mx-auto font-sans">
      <div className="pb-8 sm:pb-10 border-b border-gray-100 dark:border-white/10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 bg-[#F6F6F8] dark:bg-[#111A36] border border-gray-200/80 dark:border-white/15 text-[11px] font-semibold tracking-wider uppercase text-navy/70 dark:text-[#F4F1EA]/75 mb-4 sm:mb-5 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-gold inline-block" />
            Promotions &amp; Offers · Dallas, TX
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-sans font-bold text-navy dark:text-[#F4F1EA] tracking-[-0.035em] leading-[1.05]">
            Discounts &amp; Promo Codes
          </h1>

          <p className="mt-4 text-sm sm:text-base text-navy/60 dark:text-[#F4F1EA]/65 max-w-2xl leading-relaxed font-normal">
            Configure product-specific or storewide promo codes, expiration dates, and bag allocation caps synced with Stripe Checkout.
          </p>
        </div>
      </div>

      <DiscountsClient
        initialPromoCodes={(promoCodes || []) as PromoCodeRow[]}
        products={(products || []) as Array<{ id: string; name: string; price: number; stock: number; active: boolean }>}
      />
    </div>
  )
}
