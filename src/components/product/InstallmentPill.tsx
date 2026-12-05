'use client'

interface InstallmentPillProps {
  price: number
}

export function InstallmentPill({ price }: InstallmentPillProps) {
  if (!price || price < 40) return null

  const installmentAmount = (price / 4).toFixed(2)

  return (
    <div className="inline-flex flex-wrap items-center gap-2 rounded-full bg-[#F6F6F8] dark:bg-[#111A36] border border-gray-200/80 dark:border-white/15 px-4 py-2 text-xs text-navy/70 dark:text-[#F4F1EA]/75 mt-3">
      <span>or 4 interest-free payments of</span>
      <span className="font-bold text-navy dark:text-[#F4F1EA] font-sans">${installmentAmount}</span>
      <span>with</span>
      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#FFB3C7]/20 dark:bg-[#FFB3C7]/15 text-[#A01D53] dark:text-[#FFB3C7] border border-[#FFB3C7]/60 dark:border-[#FFB3C7]/40 text-[10px] font-bold tracking-tight">
        Klarna
      </span>
      <span>or</span>
      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#B2FCE4]/40 dark:bg-[#B2FCE4]/15 text-[#006E52] dark:text-[#B2FCE4] border border-[#B2FCE4] dark:border-[#B2FCE4]/40 text-[10px] font-bold tracking-tight">
        Afterpay
      </span>
    </div>
  )
}
