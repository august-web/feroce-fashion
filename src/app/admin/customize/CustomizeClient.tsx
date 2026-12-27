'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Check,
  ExternalLink,
  Megaphone,
  MessageSquare,
  Plus,
  RotateCcw,
  Save,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react'
import {
  DEFAULT_STORE_SETTINGS,
  type StoreSettings,
} from '@/lib/store-settings-shared'

type TabKey = 'policies' | 'announcement' | 'homepage' | 'concierge'

const TABS: { key: TabKey; label: string; icon: typeof ShieldAlert }[] = [
  { key: 'policies', label: 'Policies & Returns', icon: ShieldAlert },
  { key: 'announcement', label: 'Announcement Bar', icon: Megaphone },
  { key: 'homepage', label: 'Hero & Drop Spotlight', icon: Sparkles },
  { key: 'concierge', label: 'Popup, Footer & Contact', icon: MessageSquare },
]

interface CustomizeClientProps {
  initialSettings: StoreSettings
  initialUpdatedAt: string | null
}

const inputClass =
  'w-full rounded-2xl border border-gray-200/90 dark:border-white/15 bg-[#FBFBFC] dark:bg-[#0A1128] px-4 py-3 text-sm text-navy dark:text-[#F4F1EA] placeholder:text-gray-400 dark:placeholder:text-[#F4F1EA]/40 focus:bg-white dark:focus:bg-[#0A1128] focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all font-sans'

const labelClass =
  'block text-[11px] font-sans uppercase tracking-[0.14em] text-navy/60 dark:text-[#F4F1EA]/65 font-semibold mb-2'

export function CustomizeClient({
  initialSettings,
  initialUpdatedAt,
}: CustomizeClientProps) {
  const [settings, setSettings] = useState<StoreSettings>(initialSettings)
  const [activeTab, setActiveTab] = useState<TabKey>('policies')
  const [saving, setSaving] = useState(false)
  const [updatedAt, setUpdatedAt] = useState<string | null>(initialUpdatedAt)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [newBullet, setNewBullet] = useState('')

  const setField = <K extends keyof StoreSettings>(key: K, value: StoreSettings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  async function saveChanges(reset = false) {
    setSaving(true)
    setFeedback(null)
    try {
      const res = await fetch('/api/admin/settings/storefront', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reset ? { reset: true } : { settings }),
      })
      const data = await res.json()
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Failed to save changes.' })
        return
      }
      setSettings(data.settings)
      setUpdatedAt(data.updated_at || new Date().toISOString())
      setFeedback({
        type: 'success',
        text: reset
          ? 'Storefront settings reset to FÉROCE defaults and published live.'
          : 'Changes saved and published to the live storefront.',
      })
    } catch {
      setFeedback({ type: 'error', text: 'Network error while saving settings.' })
    } finally {
      setSaving(false)
    }
  }

  function addBullet() {
    const trimmed = newBullet.trim()
    if (!trimmed) return
    setField('policy_bullets', [...settings.policy_bullets, trimmed].slice(0, 8))
    setNewBullet('')
  }

  function updateBullet(index: number, value: string) {
    const next = [...settings.policy_bullets]
    next[index] = value
    setField('policy_bullets', next)
  }

  function removeBullet(index: number) {
    const next = settings.policy_bullets.filter((_, i) => i !== index)
    setField(
      'policy_bullets',
      next.length > 0 ? next : [...DEFAULT_STORE_SETTINGS.policy_bullets],
    )
  }

  return (
    <div className="p-5 sm:p-8 lg:p-12 space-y-8 max-w-[1440px] mx-auto font-sans">
      {/* ── Page Header ── */}
      <div className="pb-8 border-b border-gray-100 dark:border-white/10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 bg-[#F6F6F8] dark:bg-[#111A36] border border-gray-200/80 dark:border-white/15 text-[11px] font-semibold tracking-wider uppercase text-navy/70 dark:text-[#F4F1EA]/75 mb-4 shadow-xs">
            <SlidersHorizontal size={12} className="text-gold" />
            Self-Service Storefront CMS
          </div>

          <h1 className="text-3xl sm:text-5xl font-sans font-bold text-navy dark:text-[#F4F1EA] tracking-[-0.035em] leading-[1.06]">
            Storefront &amp; Policies
          </h1>

          <p className="mt-3 text-sm sm:text-base text-navy/60 dark:text-[#F4F1EA]/65 max-w-2xl leading-relaxed">
            Edit store policies (such as no refunds &amp; no exchanges), announcement banners, hero copy, and client contact details directly — published live in seconds without a developer.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/shipping"
            target="_blank"
            className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 bg-[#F6F6F8] dark:bg-[#111A36] hover:bg-gray-200/70 dark:hover:bg-[#172347] border border-gray-200/80 dark:border-white/15 text-xs font-semibold text-navy dark:text-[#F4F1EA] transition-colors"
          >
            <span>View Policy Page</span>
            <ExternalLink size={12} />
          </Link>

          <button
            type="button"
            disabled={saving}
            onClick={() => saveChanges(true)}
            className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 bg-[#F6F6F8] dark:bg-[#111A36] hover:bg-gray-200/70 dark:hover:bg-[#172347] border border-gray-200/80 dark:border-white/15 text-xs font-semibold text-navy/75 dark:text-[#F4F1EA]/80 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RotateCcw size={13} />
            <span>Reset Defaults</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => saveChanges(false)}
            className="inline-flex items-center gap-2 rounded-full px-6 py-3 bg-navy hover:bg-gold text-white hover:text-navy dark:bg-gold dark:text-navy dark:hover:bg-[#F4F1EA] text-xs font-bold uppercase tracking-wider transition-all shadow-sm cursor-pointer disabled:opacity-50"
          >
            <Save size={14} />
            <span>{saving ? 'Publishing…' : 'Save & Publish Live'}</span>
          </button>
        </div>
      </div>

      {/* ── Status Toast / Banner ── */}
      {feedback && (
        <div
          className={`rounded-2xl px-5 py-3.5 text-xs font-semibold flex items-center justify-between border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-400/30 text-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-500/15 border-rose-200 dark:border-rose-400/30 text-rose-800 dark:text-rose-200'
          }`}
        >
          <span className="flex items-center gap-2">
            <Check size={14} />
            {feedback.text}
          </span>
          {updatedAt && (
            <span className="text-[10px] opacity-75">
              Updated {new Date(updatedAt).toLocaleString()}
            </span>
          )}
        </div>
      )}

      {/* ── Category Tabs ── */}
      <div className="flex flex-wrap gap-2">
        {TABS.map(({ key, label, icon: Icon }) => {
          const active = activeTab === key
          return (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-navy text-white dark:bg-gold dark:text-navy shadow-xs'
                  : 'bg-white dark:bg-[#0A1128] text-navy/70 dark:text-[#F4F1EA]/75 border border-gray-200/80 dark:border-white/10 hover:border-gold/40'
              }`}
            >
              <Icon size={14} className={active ? 'text-gold dark:text-navy' : 'text-gold'} />
              <span>{label}</span>
            </button>
          )
        })}
      </div>

      {/* ── Tab 1: Policies & Returns ("No Refunds / No Exchanges") ── */}
      {activeTab === 'policies' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 rounded-[28px] sm:rounded-[34px] bg-white dark:bg-[#0A1128] border border-gray-200/80 dark:border-white/10 p-6 sm:p-8 space-y-6 shadow-xs">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-gray-100 dark:border-white/10">
              <div>
                <h2 className="text-lg font-bold text-navy dark:text-[#F4F1EA]">
                  Returns, Refunds &amp; Exchange Policy
                </h2>
                <p className="text-xs text-navy/55 dark:text-[#F4F1EA]/60 mt-0.5">
                  Updates the checkout summary, bag, cart drawer, product accordions, footer, FAQ, and Shipping &amp; Returns page together.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={settings.policy_banner_enabled}
                  onChange={(e) => setField('policy_banner_enabled', e.target.checked)}
                  className="h-4 w-4 rounded accent-gold"
                />
                <span>Show notice badge</span>
              </label>
            </div>

            <div>
              <label className={labelClass}>Short Checkout / Bag / Footer Badge</label>
              <input
                type="text"
                value={settings.policy_short_badge}
                onChange={(e) => setField('policy_short_badge', e.target.value)}
                placeholder="ALL SALES FINAL · NO REFUNDS & NO EXCHANGES"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Policy Section Title</label>
              <input
                type="text"
                value={settings.policy_notice_title}
                onChange={(e) => setField('policy_notice_title', e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Policy Statement</label>
              <textarea
                rows={3}
                value={settings.policy_notice_body}
                onChange={(e) => setField('policy_notice_body', e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Policy Bullet Rules (Shipping &amp; Returns Page)</label>
              <div className="space-y-2.5">
                {settings.policy_bullets.map((bullet, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={bullet}
                      onChange={(e) => updateBullet(idx, e.target.value)}
                      className={inputClass}
                    />
                    <button
                      type="button"
                      onClick={() => removeBullet(idx)}
                      aria-label="Remove policy rule"
                      className="h-11 w-11 rounded-2xl bg-[#F6F6F8] dark:bg-[#111A36] hover:bg-rose-50 dark:hover:bg-rose-500/15 text-navy/50 hover:text-rose-600 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 mt-3">
                <input
                  type="text"
                  value={newBullet}
                  onChange={(e) => setNewBullet(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addBullet()
                    }
                  }}
                  placeholder="Add another policy bullet..."
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={addBullet}
                  className="h-11 px-4 rounded-2xl bg-[#F6F6F8] dark:bg-[#111A36] hover:bg-gold hover:text-navy border border-gray-200/80 dark:border-white/15 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                >
                  <Plus size={14} />
                  <span>Add</span>
                </button>
              </div>
            </div>

            <div>
              <label className={labelClass}>Damaged or Defective Item Note</label>
              <textarea
                rows={3}
                value={settings.policy_damage_note}
                onChange={(e) => setField('policy_damage_note', e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          {/* Live Preview Card */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-[28px] bg-[#F6F6F8] dark:bg-[#111A36] border border-gray-200/80 dark:border-gold/25 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-widest text-gold">
                  Live Storefront Preview
                </span>
                <span className="text-[10px] text-navy/50 dark:text-[#F4F1EA]/55">
                  Checkout · Bag · Product · Policy Page
                </span>
              </div>

              {settings.policy_banner_enabled && (
                <div className="rounded-full bg-white dark:bg-[#0A1128] border border-gold/40 px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-navy dark:text-gold text-center">
                  {settings.policy_short_badge}
                </div>
              )}

              <div className="rounded-2xl bg-white dark:bg-[#0A1128] border border-gray-200/80 dark:border-white/10 p-5 space-y-3">
                <h3 className="font-serif text-lg text-navy dark:text-[#F4F1EA]">
                  {settings.policy_notice_title}
                </h3>
                <p className="text-xs text-navy/70 dark:text-[#F4F1EA]/75 leading-relaxed">
                  {settings.policy_notice_body}
                </p>
                <ul className="space-y-1.5 text-xs text-navy/75 dark:text-[#F4F1EA]/80 list-disc pl-4">
                  {settings.policy_bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
                <p className="text-[11px] text-navy/55 dark:text-[#F4F1EA]/60 pt-2 border-t border-gray-100 dark:border-white/10 leading-relaxed">
                  {settings.policy_damage_note}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Tab 2: Announcement Bar ── */}
      {activeTab === 'announcement' && (
        <div className="rounded-[28px] sm:rounded-[34px] bg-white dark:bg-[#0A1128] border border-gray-200/80 dark:border-white/10 p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-gray-100 dark:border-white/10">
            <div>
              <h2 className="text-lg font-bold text-navy dark:text-[#F4F1EA]">
                Top Announcement Bar
              </h2>
              <p className="text-xs text-navy/55 dark:text-[#F4F1EA]/60 mt-0.5">
                Shown across the very top of every storefront page. Ideal for sale notices, shipping offers, or policy reminders.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={settings.announcement_enabled}
                onChange={(e) => setField('announcement_enabled', e.target.checked)}
                className="h-4 w-4 rounded accent-gold"
              />
              <span>Banner Enabled</span>
            </label>
          </div>

          {/* Live Preview */}
          <div className="rounded-2xl bg-[#0A1128] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-3 border border-gold/25">
            <span className="rounded-full px-3 py-1 bg-white/10 text-[10px] font-semibold uppercase tracking-wider text-white/80">
              {settings.announcement_left_pill}
            </span>
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-wider">
              <span className="px-2 py-0.5 rounded-full bg-gold text-navy font-bold">
                {settings.announcement_badge}
              </span>
              <span className="text-white/90">{settings.announcement_text}</span>
              <span className="text-gold font-bold underline">{settings.announcement_cta_label}</span>
            </div>
            <span className="rounded-full px-3 py-1 bg-white/10 text-[10px] font-semibold uppercase tracking-wider text-white/80">
              {settings.announcement_right_pill}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={labelClass}>Center Badge Pill</label>
              <input
                type="text"
                value={settings.announcement_badge}
                onChange={(e) => setField('announcement_badge', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Right Side Pill (Desktop)</label>
              <input
                type="text"
                value={settings.announcement_right_pill}
                onChange={(e) => setField('announcement_right_pill', e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="md:col-span-2">
              <label className={labelClass}>Main Announcement Message</label>
              <input
                type="text"
                value={settings.announcement_text}
                onChange={(e) => setField('announcement_text', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Left Brand / Location Pill</label>
              <input
                type="text"
                value={settings.announcement_left_pill}
                onChange={(e) => setField('announcement_left_pill', e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Action Link Label</label>
                <input
                  type="text"
                  value={settings.announcement_cta_label}
                  onChange={(e) => setField('announcement_cta_label', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Action Link URL</label>
                <input
                  type="text"
                  value={settings.announcement_cta_href}
                  onChange={(e) => setField('announcement_cta_href', e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Tab 3: Hero & Spotlight ── */}
      {activeTab === 'homepage' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-[28px] sm:rounded-[34px] bg-white dark:bg-[#0A1128] border border-gray-200/80 dark:border-white/10 p-6 sm:p-8 space-y-5 shadow-xs">
            <h2 className="text-lg font-bold text-navy dark:text-[#F4F1EA] pb-3 border-b border-gray-100 dark:border-white/10">
              Homepage Hero Copy
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>Headline Line 1</label>
                <input
                  type="text"
                  value={settings.hero_headline_line1}
                  onChange={(e) => setField('hero_headline_line1', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Headline Line 2</label>
                <input
                  type="text"
                  value={settings.hero_headline_line2}
                  onChange={(e) => setField('hero_headline_line2', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Brand Word</label>
                <input
                  type="text"
                  value={settings.hero_brand_word}
                  onChange={(e) => setField('hero_brand_word', e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Hero Button Label</label>
                <input
                  type="text"
                  value={settings.hero_cta_label}
                  onChange={(e) => setField('hero_cta_label', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Hero Button Link</label>
                <input
                  type="text"
                  value={settings.hero_cta_href}
                  onChange={(e) => setField('hero_cta_href', e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Social Proof Text</label>
              <input
                type="text"
                value={settings.hero_reviews_label}
                onChange={(e) => setField('hero_reviews_label', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Editorial Tagline</label>
              <textarea
                rows={3}
                value={settings.hero_statement}
                onChange={(e) => setField('hero_statement', e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="rounded-[28px] sm:rounded-[34px] bg-white dark:bg-[#0A1128] border border-gray-200/80 dark:border-white/10 p-6 sm:p-8 space-y-5 shadow-xs">
            <h2 className="text-lg font-bold text-navy dark:text-[#F4F1EA] pb-3 border-b border-gray-100 dark:border-white/10">
              Featured Drop Spotlight
            </h2>
            <div>
              <label className={labelClass}>Status Pill</label>
              <input
                type="text"
                value={settings.spotlight_badge}
                onChange={(e) => setField('spotlight_badge', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Spotlight Heading</label>
              <input
                type="text"
                value={settings.spotlight_title}
                onChange={(e) => setField('spotlight_title', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Spotlight Description</label>
              <textarea
                rows={3}
                value={settings.spotlight_description}
                onChange={(e) => setField('spotlight_description', e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Order Button Text</label>
                <input
                  type="text"
                  value={settings.spotlight_cta_label}
                  onChange={(e) => setField('spotlight_cta_label', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Order Button Link</label>
                <input
                  type="text"
                  value={settings.spotlight_cta_href}
                  onChange={(e) => setField('spotlight_cta_href', e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Tab 4: Popup, Footer & Contact ── */}
      {activeTab === 'concierge' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-[28px] sm:rounded-[34px] bg-white dark:bg-[#0A1128] border border-gray-200/80 dark:border-white/10 p-6 sm:p-8 space-y-5 shadow-xs">
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-gray-100 dark:border-white/10">
              <h2 className="text-lg font-bold text-navy dark:text-[#F4F1EA]">
                Visitor Sign-In / Promo Popup
              </h2>
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.welcome_modal_enabled}
                  onChange={(e) => setField('welcome_modal_enabled', e.target.checked)}
                  className="h-4 w-4 rounded accent-gold"
                />
                <span>Popup Active</span>
              </label>
            </div>
            <div>
              <label className={labelClass}>Popup Headline</label>
              <input
                type="text"
                value={settings.welcome_modal_title}
                onChange={(e) => setField('welcome_modal_title', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Popup Message</label>
              <textarea
                rows={3}
                value={settings.welcome_modal_subtitle}
                onChange={(e) => setField('welcome_modal_subtitle', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Member Promo Highlight</label>
              <input
                type="text"
                value={settings.welcome_modal_promo_text}
                onChange={(e) => setField('welcome_modal_promo_text', e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="rounded-[28px] sm:rounded-[34px] bg-white dark:bg-[#0A1128] border border-gray-200/80 dark:border-white/10 p-6 sm:p-8 space-y-5 shadow-xs">
            <h2 className="text-lg font-bold text-navy dark:text-[#F4F1EA] pb-3 border-b border-gray-100 dark:border-white/10">
              Footer Dispatch &amp; Contact Info
            </h2>
            <div>
              <label className={labelClass}>Newsletter Card Headline</label>
              <input
                type="text"
                value={settings.footer_dispatch_title}
                onChange={(e) => setField('footer_dispatch_title', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Newsletter Card Description</label>
              <textarea
                rows={2}
                value={settings.footer_dispatch_description}
                onChange={(e) => setField('footer_dispatch_description', e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Support / Concierge Email</label>
                <input
                  type="email"
                  value={settings.contact_email}
                  onChange={(e) => setField('contact_email', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Instagram Handle</label>
                <input
                  type="text"
                  value={settings.instagram_handle}
                  onChange={(e) => setField('instagram_handle', e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
