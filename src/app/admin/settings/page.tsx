import type { Metadata } from 'next'
import { ChangePasswordForm } from './ChangePasswordForm'

export const metadata: Metadata = {
  title: 'Settings & Security — FÉROCE Fashion Admin',
  description: 'Manage FÉROCE Fashion administrative credentials.',
}

export default function AdminSettingsPage() {
  return (
    <div className="p-5 sm:p-8 lg:p-12 space-y-10 max-w-[1440px] mx-auto font-sans">
      {/* ── Page Header ── */}
      <div className="pb-8 sm:pb-10 border-b border-gray-100 dark:border-white/10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-3xl">
          {/* Pill Badge */}
          <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 bg-[#F6F6F8] dark:bg-[#111A36] border border-gray-200/80 dark:border-white/15 text-[11px] font-semibold tracking-wider uppercase text-navy/70 dark:text-[#F4F1EA]/75 mb-4 sm:mb-5 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-gold inline-block" />
            Admin Security · Dallas, TX
          </div>

          {/* Large display heading */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-sans font-bold text-navy dark:text-[#F4F1EA] tracking-[-0.035em] leading-[1.05]">
            Féroce Fashion Security & Key Access
          </h1>

          <p className="mt-4 text-sm sm:text-base text-navy/60 dark:text-[#F4F1EA]/65 max-w-2xl leading-relaxed font-normal">
            Maintain Féroce Fashion headquarters authentication security and admin account credentials.
          </p>
        </div>

        {/* Right side stats pill */}
        <div className="flex items-center lg:flex-col lg:items-end gap-3 pt-2 lg:pt-0">
          <div className="backdrop-blur-md bg-[#F6F6F8] dark:bg-[#111A36] border border-gray-200/80 dark:border-white/15 rounded-full px-5 py-2.5 shadow-xs inline-flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-bold text-navy dark:text-[#F4F1EA] tracking-tight">
              Master Passkey Protection
            </span>
          </div>
        </div>
      </div>

      <ChangePasswordForm />
    </div>
  )
}
