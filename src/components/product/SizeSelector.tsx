'use client'

interface Size {
  label: string
  available: boolean
}

interface SizeSelectorProps {
  sizes: Size[]
  activeSize: string
  onSelect: (size: string) => void
}

export function SizeSelector({ sizes, activeSize, onSelect }: SizeSelectorProps) {
  if (sizes.length <= 1 && sizes[0]?.label === 'One Size') return null

  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-wider text-navy/60 dark:text-[#F4F1EA]/65 mb-2.5">
        Silhouette Size — <span className="text-navy dark:text-[#F4F1EA] font-semibold">{activeSize}</span>
      </p>
      <div className="flex flex-wrap gap-2">
        {sizes.map((s) => (
          <button
            key={s.label}
            onClick={() => s.available && onSelect(s.label)}
            disabled={!s.available}
            className={`rounded-full px-5 py-2.5 text-xs font-semibold tracking-wider uppercase transition-all duration-300 ${
              activeSize === s.label
                ? 'bg-navy text-white dark:bg-gold dark:text-navy shadow-sm'
                : s.available
                  ? 'bg-[#F6F6F8] dark:bg-[#111A36] text-navy/70 dark:text-[#F4F1EA]/75 border border-gray-200/60 dark:border-white/15 hover:border-gray-300 dark:hover:border-white/25 hover:text-navy dark:hover:text-[#F4F1EA]'
                  : 'bg-gray-100 dark:bg-[#111A36]/50 text-gray-400 dark:text-[#F4F1EA]/30 cursor-not-allowed line-through'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  )
}
