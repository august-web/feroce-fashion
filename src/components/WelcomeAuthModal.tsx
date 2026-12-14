'use client'

import { useEffect, useId, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowRight, Sparkles, Tag, Truck, X } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

const DISMISS_KEY = 'feroce_auth_modal_dismissed'
const SUPPRESSED_PREFIXES = ['/login', '/register', '/forgot-password', '/auth', '/checkout', '/admin']

/**
 * Prompts unauthenticated visitors once per session to sign in or create an
 * account so they can unlock member-only promo offers and order tracking.
 */
export function WelcomeAuthModal() {
  const pathname = usePathname()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const headingId = useId()

  const isSuppressedRoute = SUPPRESSED_PREFIXES.some((prefix) => pathname.startsWith(prefix))

  const markDismissed = () => {
    try {
      sessionStorage.setItem(DISMISS_KEY, '1')
    } catch {
      // Ignore storage failures in restricted browsing modes
    }
  }

  const handleClose = () => {
    markDismissed()
    if (dialogRef.current?.open) {
      dialogRef.current.close()
    }
  }

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const onClose = () => markDismissed()
    dialog.addEventListener('close', onClose)

    // Light-dismiss fallback for browsers without native closedby="any" (e.g. Safari)
    let cleanups: Array<() => void> = []
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect()
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
      }
      let pressedOutside = false
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = outside(e)
      }
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && outside(e) && dialog.open) {
          dialog.close()
        }
        pressedOutside = false
      }
      dialog.addEventListener('pointerdown', onPointerDown)
      dialog.addEventListener('pointerup', onPointerUp)
      cleanups = [
        () => dialog.removeEventListener('pointerdown', onPointerDown),
        () => dialog.removeEventListener('pointerup', onPointerUp),
      ]
    }

    return () => {
      dialog.removeEventListener('close', onClose)
      cleanups.forEach((fn) => fn())
    }
  }, [])

  useEffect(() => {
    if (isSuppressedRoute) {
      if (dialogRef.current?.open) dialogRef.current.close()
      return
    }

    try {
      if (sessionStorage.getItem(DISMISS_KEY) === '1') return
    } catch {
      // Continue if sessionStorage is unavailable
    }

    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | null = null
    const supabase = createClient()

    supabase.auth.getUser().then(({ data: { user } }) => {
      if (cancelled || user) return
      timer = setTimeout(() => {
        if (cancelled || !dialogRef.current || dialogRef.current.open) return
        try {
          if (sessionStorage.getItem(DISMISS_KEY) === '1') return
        } catch {
          // Ignore storage errors
        }
        dialogRef.current.showModal()
      }, 1200)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user && dialogRef.current?.open) {
        dialogRef.current.close()
      }
    })

    return () => {
      cancelled = true
      if (timer) clearTimeout(timer)
      subscription.unsubscribe()
    }
  }, [isSuppressedRoute])

  const nextQuery = pathname && pathname !== '/' ? `?next=${encodeURIComponent(pathname)}` : ''

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={headingId}
      {...({ closedby: 'any' } as Record<string, unknown>)}
      className="welcome-auth-dialog m-auto w-[calc(100%-2rem)] max-w-md rounded-[32px] sm:rounded-[40px] border border-gray-200/80 dark:border-gold/25 bg-white dark:bg-[#0A1128] p-0 text-navy dark:text-[#F4F1EA] shadow-2xl"
    >
      <div className="relative p-7 sm:p-9 text-center font-sans">
        {/* Close Button */}
        <form method="dialog">
          <button
            type="submit"
            onClick={markDismissed}
            aria-label="Close sign in prompt"
            className="absolute top-5 right-5 w-9 h-9 rounded-full bg-[#F6F6F8] hover:bg-gray-200 dark:bg-[#111A36] dark:hover:bg-[#172347] dark:border dark:border-white/10 text-navy/60 dark:text-[#F4F1EA]/70 hover:text-navy dark:hover:text-gold flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </form>

        {/* Brand Emblem */}
        <div className="w-14 h-14 rounded-full bg-[#F6F6F8] dark:bg-[#111A36] border border-gray-200/80 dark:border-gold/30 flex items-center justify-center p-2.5 mx-auto mb-4 shadow-2xs">
          <img
            src="/images/feroce-emblem.png"
            alt="FÉROCE Fashion Emblem"
            className="w-full h-full object-contain"
          />
        </div>

        {/* Badge Pill */}
        <div className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 bg-[#F6F6F8] dark:bg-[#111A36] border border-gray-200/80 dark:border-white/10 text-[10px] font-semibold tracking-wider uppercase text-navy/70 dark:text-[#F4F1EA]/75 mb-3">
          <Sparkles size={11} className="text-gold" />
          <span>FÉROCE Fashion · Dallas, TX</span>
        </div>

        {/* Main Dialog Heading (h1 per dialog accessibility rules) */}
        <h1
          id={headingId}
          className="font-sans font-bold text-2xl sm:text-3xl text-navy dark:text-[#F4F1EA] tracking-[-0.035em] leading-tight"
        >
          Welcome to FÉROCE Fashion
        </h1>

        <p className="mt-3 text-xs sm:text-sm text-navy/65 dark:text-[#F4F1EA]/70 leading-relaxed max-w-sm mx-auto">
          Sign in or create an account to unlock member-only promo offers, save your favorite bags, and track orders.
        </p>

        {/* Highlight Promo Callout */}
        <div className="mt-5 rounded-2xl bg-[#F6F6F8] dark:bg-[#111A36] border border-gray-200/80 dark:border-gold/25 px-4 py-3 flex items-center justify-center gap-2 text-xs text-navy dark:text-[#F4F1EA]">
          <Tag size={14} className="text-gold shrink-0" />
          <span>
            Signed-in members unlock <strong className="font-bold">10% off</strong> Naji Fur Bags with{' '}
            <strong className="font-mono text-gold">HANDMADE</strong>
          </span>
        </div>

        <div className="mt-3 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-400/25 px-4 py-3 flex items-center justify-center gap-2 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
          <Truck size={15} className="shrink-0" />
          <span>Free US standard shipping on every bag</span>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 space-y-2.5">
          <Link
            href={`/register${nextQuery}`}
            onClick={handleClose}
            autoFocus
            className="w-full bg-navy hover:bg-gold dark:bg-gold dark:hover:bg-[#F4F1EA] text-white dark:text-navy hover:text-navy rounded-full py-3.5 px-6 text-xs font-semibold uppercase tracking-wider transition-all duration-300 shadow-sm inline-flex items-center justify-center gap-2"
          >
            <span>Create Account</span>
            <ArrowRight size={14} />
          </Link>

          <Link
            href={`/login${nextQuery}`}
            onClick={handleClose}
            className="w-full bg-[#F6F6F8] hover:bg-gray-200/80 dark:bg-[#111A36] dark:hover:bg-[#172347] border border-gray-200/80 dark:border-white/15 text-navy dark:text-[#F4F1EA] rounded-full py-3.5 px-6 text-xs font-semibold uppercase tracking-wider transition-colors inline-flex items-center justify-center"
          >
            Sign In
          </Link>
        </div>

        <form method="dialog" className="mt-4">
          <button
            type="submit"
            onClick={markDismissed}
            className="text-[11px] font-medium text-navy/50 dark:text-[#F4F1EA]/55 hover:text-navy dark:hover:text-[#F4F1EA] underline underline-offset-4 transition-colors cursor-pointer"
          >
            Continue browsing as guest
          </button>
        </form>
      </div>
    </dialog>
  )
}
