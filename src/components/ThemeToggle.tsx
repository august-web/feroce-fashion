'use client'

import { useEffect, useState } from 'react'
import { Monitor, Moon, Sun } from 'lucide-react'

type ThemePreference = 'light dark' | 'light' | 'dark'

const STORAGE_KEY = 'color-scheme'

function readStoredPreference(): ThemePreference {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    if (v === 'light' || v === 'dark') return v
  } catch {
    // Storage unavailable (private mode / blocked site data)
  }
  return 'light dark'
}

function getSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function applyColorScheme(pref: ThemePreference) {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')
  if (meta) {
    meta.content = pref
  }
}

interface ThemeToggleProps {
  variant?: 'icon' | 'segmented'
  className?: string
}

/**
 * Accessible dark/light theme control synchronized with `<meta name="color-scheme">`
 * and `localStorage`, defaulting to system preference when unset.
 */
export function ThemeToggle({ variant = 'icon', className = '' }: ThemeToggleProps) {
  const [preference, setPreference] = useState<ThemePreference>('light dark')
  const [systemTheme, setSystemTheme] = useState<'light' | 'dark'>('light')

  useEffect(() => {
    const syncFromEnv = () => {
      const stored = readStoredPreference()
      setPreference(stored)
      applyColorScheme(stored)
      setSystemTheme(getSystemTheme())
    }

    syncFromEnv()

    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onSystemChange = () => setSystemTheme(mq.matches ? 'dark' : 'light')
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY || e.key === null) syncFromEnv()
    }

    mq.addEventListener('change', onSystemChange)
    window.addEventListener('storage', onStorage)
    return () => {
      mq.removeEventListener('change', onSystemChange)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  const selectPreference = (next: ThemePreference) => {
    try {
      if (next === 'light dark') {
        localStorage.removeItem(STORAGE_KEY)
      } else {
        localStorage.setItem(STORAGE_KEY, next)
      }
    } catch {
      // Non-persistent fallback still updates the live DOM
    }
    setPreference(next)
    applyColorScheme(next)
  }

  const handleBinaryToggle = () => {
    const rendered = preference === 'light dark' ? getSystemTheme() : preference
    const target: 'light' | 'dark' = rendered === 'dark' ? 'light' : 'dark'
    const currentSystem = getSystemTheme()
    if (target === currentSystem) {
      selectPreference('light dark')
    } else {
      selectPreference(target)
    }
  }

  if (variant === 'segmented') {
    const options: { value: ThemePreference; label: string; icon: typeof Sun }[] = [
      { value: 'light', label: 'Light', icon: Sun },
      { value: 'light dark', label: `Auto (${systemTheme === 'dark' ? 'Dark' : 'Light'})`, icon: Monitor },
      { value: 'dark', label: 'Dark', icon: Moon },
    ]

    return (
      <div
        role="group"
        aria-label="Color theme"
        className={`grid grid-cols-3 gap-1 rounded-full bg-[#F6F6F8] dark:bg-[#111A36] border border-gray-200/80 dark:border-white/10 p-1 shadow-2xs ${className}`}
      >
        {options.map(({ value, label, icon: Icon }) => {
          const active = preference === value
          return (
            <button
              key={value}
              type="button"
              onClick={() => selectPreference(value)}
              aria-pressed={active}
              className={`inline-flex items-center justify-center gap-1.5 rounded-full px-2.5 py-1.5 text-[10px] font-semibold tracking-wider uppercase transition-all cursor-pointer ${
                active
                  ? 'bg-navy text-white dark:bg-gold dark:text-navy shadow-xs'
                  : 'text-navy/65 dark:text-[#F4F1EA]/70 hover:text-navy dark:hover:text-[#F4F1EA]'
              }`}
            >
              <Icon size={12} strokeWidth={1.85} />
              <span>{label.startsWith('Auto') ? 'Auto' : label}</span>
            </button>
          )
        })}
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={handleBinaryToggle}
      aria-label="Toggle color theme"
      title="Switch light or dark theme"
      className={`relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-[#F6F6F8] hover:bg-gray-200/70 dark:bg-[#111A36] dark:hover:bg-[#172347] border border-gray-200/80 dark:border-white/15 text-navy dark:text-gold transition-all shadow-2xs cursor-pointer shrink-0 ${className}`}
    >
      {/* Rendered in light mode: switch to dark */}
      <span className="theme-show-light items-center justify-center">
        <Moon size={16} strokeWidth={1.75} />
        <span className="sr-only">Switch to dark theme</span>
      </span>
      {/* Rendered in dark mode: switch to light */}
      <span className="theme-show-dark items-center justify-center">
        <Sun size={16} strokeWidth={1.75} />
        <span className="sr-only">Switch to light theme</span>
      </span>
    </button>
  )
}
