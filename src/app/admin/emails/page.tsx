'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  Send,
  Eye,
  Mail,
  Megaphone,
  Tag,
  CheckCircle,
  AlertCircle,
  Users,
  Search,
  Code2,
} from 'lucide-react'

interface Customer {
  id: string
  email: string
  full_name?: string | null
  role: string
  created_at: string
  orderCount?: number
}
type RecipientFilter = 'all' | 'has_orders' | 'specific'

const EMAIL_TYPES = [
  {
    value: 'custom',
    label: 'Custom Dispatch',
    desc: 'Custom client memo or targeted Féroce Fashion notice',
    icon: Mail,
  },
  {
    value: 'newsletter',
    label: 'Féroce Gazette',
    desc: 'Editorial seasonal drop with FÉROCE Fashion branding',
    icon: Megaphone,
  },
  {
    value: 'welcome',
    label: 'Client Welcome',
    desc: 'Introduction to FÉROCE Fashion private access',
    icon: Tag,
  },
]

const TEMPLATES: Record<string, { subject: string; body: string }> = {
  custom: { subject: '', body: '<p>Compose your exclusive client correspondence...</p>' },
  newsletter: {
    subject: 'Seasonal Dispatch — FÉROCE Fashion',
    body: `<h2>Your exclusive FÉROCE Fashion preview.</h2>
<p>Designed in Dallas with uncompromising attention to detail, our latest pieces are now available.</p>
<div class="divider"></div>
<p>Each silhouette represents our signature architectural aesthetic and refined craftsmanship.</p>
<div style="text-align:center;margin:32px 0;">
  <a href="https://www.ferocefashionff.com/shop" class="btn btn-gold">EXPLORE NEW PIECES</a>
</div>`,
  },
  welcome: {
    subject: 'Welcome to FÉROCE Fashion',
    body: `<h2>Welcome to FÉROCE Fashion.</h2>
<p>Thank you for joining our client registry. You now have priority access to limited edition drops, early releases, and Dallas studio updates.</p>
<div class="divider"></div>
<div style="text-align:center;margin:32px 0;">
  <a href="https://www.ferocefashionff.com/shop" class="btn">VIEW THE CATALOG</a>
</div>`,
  },
}

const PREVIEW_STYLES = [
  '.preview-container { font-family: sans-serif; color: #0A1128; max-width: 540px; margin: 0 auto; }',
  '.preview-container h2 { font-family: serif; font-size: 24px; margin: 0 0 16px; color: #0A1128; }',
  '.preview-container p { font-size: 14px; line-height: 1.7; color: #6b6b6b; margin: 0 0 16px; }',
  '.preview-container .divider { height: 1px; background: #E2DFD8; margin: 32px 0; }',
  '.preview-container .btn { display: inline-block; background: #0A1128; color: #fff; text-decoration: none; padding: 14px 32px; font-size: 11px; font-weight: 600; letter-spacing: 0.2em; text-transform: uppercase; border-radius: 9999px; }',
  '.preview-container .btn-gold { background: #D4AF37; color: #0A1128; }',
].join('\n')

export default function AdminEmailsPage() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [selectedType, setSelectedType] = useState('custom')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState(TEMPLATES.custom.body)
  const [recipientFilter, setRecipientFilter] = useState<RecipientFilter>('all')
  const [selectedEmails, setSelectedEmails] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [showPreview, setShowPreview] = useState(false)
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState<{ success: boolean; count?: number; error?: string } | null>(null)

  useEffect(() => {
    fetch('/api/admin/emails')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.customers) setCustomers(data.customers)
      })
      .catch(() => {})
  }, [])

  const handleTypeChange = useCallback((type: string) => {
    setSelectedType(type)
    const t = TEMPLATES[type]
    if (t) {
      setSubject(t.subject)
      setBody(t.body)
    }
  }, [])

  const fc = customers.filter((c) => (c.email || '').toLowerCase().includes(searchQuery.toLowerCase()))
  const toggle = (email: string) =>
    setSelectedEmails((p) =>
      p.includes(email) ? p.filter((e) => e !== email) : [...p, email]
    )
  const selAll = () => setSelectedEmails((p) => [...new Set([...p, ...fc.map((c) => c.email).filter(Boolean)])])
  const customersWithOrdersCount = customers.filter((c) => (c.orderCount ?? 0) > 0).length
  const est =
    recipientFilter === 'all'
      ? customers.length
      : recipientFilter === 'has_orders'
      ? customersWithOrdersCount
      : selectedEmails.length
  const currentTypeObj = EMAIL_TYPES.find((t) => t.value === selectedType)

  const handleSend = async () => {
    if (!subject.trim() || !body.trim()) return
    setSending(true)
    setSent(null)
    try {
      const res = await fetch('/api/admin/emails', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: selectedType,
          subject: subject.trim(),
          htmlContent: body,
          recipientFilter,
          recipientEmails: selectedEmails,
        }),
      })
      const data = await res.json()
      if (!res.ok) setSent({ success: false, error: data.error || 'Failed to dispatch email' })
      else {
        setSent({ success: true, count: data.recipientCount })
        setSubject('')
        setBody('')
      }
    } catch {
      setSent({ success: false, error: 'Network error communicating with email server' })
    } finally {
      setSending(false)
    }
  }

  const btnDisabled = sending || !subject.trim() || !body.trim()

  return (
    <div className="p-5 sm:p-8 lg:p-12 space-y-10 max-w-[1440px] mx-auto font-sans">
      {/* ── Page Header ── */}
      <div className="pb-8 sm:pb-10 border-b border-gray-100 dark:border-white/10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-3xl">
          {/* Pill Badge */}
          <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 bg-[#F6F6F8] dark:bg-[#111A36] border border-gray-200/80 dark:border-white/15 text-[11px] font-semibold tracking-wider uppercase text-navy/70 dark:text-[#F4F1EA]/75 mb-4 sm:mb-5 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-gold inline-block" />
            Féroce Fashion Communications · Dallas, TX
          </div>

          {/* Large display heading */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-sans font-bold text-navy dark:text-[#F4F1EA] tracking-[-0.035em] leading-[1.05]">
            Client Broadcasts & Gazettes
          </h1>

          <p className="mt-4 text-sm sm:text-base text-navy/60 dark:text-[#F4F1EA]/65 max-w-2xl leading-relaxed font-normal">
            Broadcast VIP releases, seasonal lookbooks, and bespoke updates to registered clientele.
          </p>
        </div>

        {/* Right side stats pill */}
        <div className="flex items-center lg:flex-col lg:items-end gap-3 pt-2 lg:pt-0">
          <div className="backdrop-blur-md bg-[#F6F6F8] dark:bg-[#111A36] border border-gray-200/80 dark:border-white/15 rounded-full px-5 py-2.5 shadow-xs inline-flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-bold text-navy dark:text-[#F4F1EA] tracking-tight">
              Direct Dispatch Gateway Active
            </span>
          </div>
        </div>
      </div>

      {/* Alert Banner */}
      {sent && (
        <div
          className={`p-5 rounded-[28px] border flex items-center justify-between shadow-xs animate-in fade-in ${
            sent.success
              ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-400/30 text-emerald-900 dark:text-emerald-300'
              : 'bg-rose-50 dark:bg-rose-500/15 border-rose-200 dark:border-rose-400/30 text-rose-900 dark:text-rose-300'
          }`}
        >
          <div className="flex items-center gap-3">
            {sent.success ? (
              <CheckCircle size={20} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle size={20} className="text-rose-600 dark:text-rose-400 shrink-0" />
            )}
            <span className="text-xs font-bold uppercase tracking-wider">
              {sent.success
                ? `Dispatched successfully to ${sent.count} recipient${sent.count !== 1 ? 's' : ''}`
                : sent.error}
            </span>
          </div>
          <button
            onClick={() => setSent(null)}
            className="text-xs font-bold uppercase opacity-60 hover:opacity-100 px-3 py-1 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Left Column: Composer */}
        <div className="lg:col-span-2 space-y-6">
          {/* Dispatch Type Selector */}
          <div className="bg-[#F6F6F8] dark:bg-[#111A36] rounded-[32px] sm:rounded-[36px] border border-gray-200/80 dark:border-white/10 p-6 sm:p-7 shadow-xs">
            <label className="block text-[11px] font-sans uppercase tracking-[0.14em] text-navy/60 dark:text-[#F4F1EA]/65 font-semibold mb-4">
              Select Dispatch Format
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {EMAIL_TYPES.map((type) => {
                const IconComponent = type.icon
                const isSelected = selectedType === type.value
                return (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => handleTypeChange(type.value)}
                    className={`p-5 rounded-[24px] text-left border transition-all cursor-pointer ${
                      isSelected
                        ? 'border-gold bg-white dark:bg-[#0A1128] shadow-sm ring-2 ring-gold/20'
                        : 'border-gray-200/80 dark:border-white/10 hover:border-navy/30 dark:hover:border-gold/40 bg-white/70 dark:bg-[#0A1128]/60'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${isSelected ? 'bg-gold/15 text-gold-dark dark:text-gold' : 'bg-[#F6F6F8] dark:bg-[#172347] text-navy/50 dark:text-[#F4F1EA]/55'}`}>
                        <IconComponent size={16} />
                      </div>
                      <span
                        className={`text-xs font-bold uppercase tracking-wider ${
                          isSelected ? 'text-navy dark:text-[#F4F1EA]' : 'text-navy/70 dark:text-[#F4F1EA]/75'
                        }`}
                      >
                        {type.label}
                      </span>
                    </div>
                    <p className="text-[11px] text-navy/55 dark:text-[#F4F1EA]/60 leading-relaxed font-sans">{type.desc}</p>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Subject Line */}
          <div className="bg-[#F6F6F8] dark:bg-[#111A36] rounded-[32px] sm:rounded-[36px] border border-gray-200/80 dark:border-white/10 p-6 sm:p-7 shadow-xs">
            <label className="block text-[11px] font-sans uppercase tracking-[0.14em] text-navy/60 dark:text-[#F4F1EA]/65 font-semibold mb-2.5">
              Dispatch Subject Line
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Seasonal Dispatch — FÉROCE Fashion"
              className="w-full rounded-2xl border border-gray-200/90 dark:border-white/15 bg-white dark:bg-[#0A1128] px-5 py-3.5 text-sm text-navy dark:text-[#F4F1EA] placeholder:text-gray-400 dark:placeholder:text-[#F4F1EA]/40 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all font-sans shadow-2xs"
            />
          </div>

          {/* Content & Live Preview */}
          <div className="bg-[#F6F6F8] dark:bg-[#111A36] rounded-[32px] sm:rounded-[36px] border border-gray-200/80 dark:border-white/10 p-6 sm:p-7 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <label className="block text-[11px] font-sans uppercase tracking-[0.14em] text-navy/60 dark:text-[#F4F1EA]/65 font-semibold">
                Correspondence Body (HTML Supported)
              </label>
              <button
                type="button"
                onClick={() => setShowPreview(!showPreview)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider bg-white dark:bg-[#0A1128] hover:bg-gray-100 dark:hover:bg-[#172347] border border-gray-200 dark:border-white/15 text-navy dark:text-[#F4F1EA] transition-all cursor-pointer shadow-2xs"
              >
                {showPreview ? <Code2 size={14} /> : <Eye size={14} />}
                <span>{showPreview ? 'Switch to Editor' : 'Digital Paper Preview'}</span>
              </button>
            </div>

            {showPreview ? (
              <div className="rounded-[24px] border border-gray-200 dark:border-white/15 p-6 bg-white dark:bg-[#0A1128] min-h-[340px] shadow-xs">
                <div className="text-[10px] uppercase tracking-wider font-semibold text-navy/40 dark:text-[#F4F1EA]/45 mb-3 pb-2 border-b border-gray-100 dark:border-white/10 flex items-center justify-between">
                  <span>Féroce Fashion Digital Paper Preview</span>
                  <span className="font-mono text-emerald-600 dark:text-emerald-400">Formatted Ready</span>
                </div>
                <div className="bg-[#FDFDFD] p-8 rounded-2xl border border-gray-100 max-w-xl mx-auto shadow-xs">
                  <div className="text-xs font-mono text-navy/40 mb-1">
                    Subject: <span className="text-navy font-bold">{subject || '(Untitled)'}</span>
                  </div>
                  <div className="text-xs font-mono text-navy/40 mb-4 pb-3 border-b border-gray-100">
                    From: FÉROCE Fashion &lt;hello@ferocefashionff.com&gt;
                  </div>
                  <style dangerouslySetInnerHTML={{ __html: PREVIEW_STYLES }} />
                  <div className="preview-container" dangerouslySetInnerHTML={{ __html: body }} />
                </div>
              </div>
            ) : (
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={12}
                placeholder="Write your email content in HTML or plain text..."
                className="w-full rounded-[24px] border border-gray-200/90 dark:border-white/15 bg-white dark:bg-[#0A1128] p-5 text-xs font-mono text-navy dark:text-[#F4F1EA] placeholder:text-gray-400 dark:placeholder:text-[#F4F1EA]/40 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all resize-y shadow-2xs"
              />
            )}
          </div>
        </div>

        {/* Right Column: Audience & Dispatch */}
        <div className="space-y-6">
          {/* Audience Filter */}
          <div className="bg-[#F6F6F8] dark:bg-[#111A36] rounded-[32px] sm:rounded-[36px] border border-gray-200/80 dark:border-white/10 p-6 sm:p-7 shadow-xs">
            <div className="flex items-center gap-2 mb-4">
              <Users size={16} className="text-gold-dark dark:text-gold" />
              <label className="text-[11px] font-sans uppercase tracking-[0.14em] text-navy/60 dark:text-[#F4F1EA]/65 font-semibold">
                Audience Selection
              </label>
            </div>

            <div className="space-y-2.5 mb-4">
              {(['all', 'has_orders', 'specific'] as const).map((opt) => (
                <label
                  key={opt}
                  className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                    recipientFilter === opt
                      ? 'border-gold bg-white dark:bg-[#0A1128] shadow-xs ring-2 ring-gold/20'
                      : 'border-gray-200/80 dark:border-white/10 hover:border-navy/30 dark:hover:border-gold/40 bg-white/70 dark:bg-[#0A1128]/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="recipientFilter"
                      checked={recipientFilter === opt}
                      onChange={() => setRecipientFilter(opt)}
                      className="accent-[#D4AF37] cursor-pointer"
                    />
                    <span className="text-xs font-bold uppercase tracking-wider text-navy dark:text-[#F4F1EA]">
                      {opt === 'all'
                        ? 'All Customers'
                        : opt === 'has_orders'
                        ? 'Customers with Orders'
                        : 'Specific Accounts'}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-navy/50 dark:text-[#F4F1EA]/55 font-mono">
                    {opt === 'specific'
                      ? selectedEmails.length
                      : opt === 'has_orders'
                      ? customersWithOrdersCount
                      : customers.length}
                  </span>
                </label>
              ))}
            </div>

            {recipientFilter === 'specific' && (
              <div className="rounded-2xl border border-gray-200 dark:border-white/15 p-4 bg-white dark:bg-[#0A1128] animate-in fade-in space-y-3">
                <div className="relative">
                  <Search size={14} className="text-navy/40 dark:text-[#F4F1EA]/45 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by client email..."
                    className="w-full rounded-xl border border-gray-200 dark:border-white/15 bg-white dark:bg-[#111A36] text-navy dark:text-[#F4F1EA] placeholder:text-gray-400 dark:placeholder:text-[#F4F1EA]/40 pl-9 pr-3 py-2.5 text-xs focus:outline-none focus:border-gold font-sans"
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] border-b border-gray-100 dark:border-white/10 pb-2">
                  <span className="text-navy/50 dark:text-[#F4F1EA]/55">{fc.length} clients found</span>
                  <button
                    type="button"
                    onClick={selAll}
                    className="text-gold-dark dark:text-gold hover:underline font-bold cursor-pointer uppercase tracking-wider"
                  >
                    Select All
                  </button>
                </div>
                <div className="max-h-48 overflow-y-auto space-y-1">
                  {fc.map((c) => (
                    <label
                      key={c.id}
                      className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-[#F6F6F8] dark:hover:bg-[#111A36] cursor-pointer transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={selectedEmails.includes(c.email)}
                        onChange={() => toggle(c.email)}
                        className="accent-[#D4AF37] rounded"
                      />
                      <span className="text-xs text-navy dark:text-[#F4F1EA] font-mono truncate">{c.email}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Send Summary & Trigger */}
          <div className="bg-[#F6F6F8] dark:bg-[#111A36] rounded-[32px] sm:rounded-[36px] border border-gray-200/80 dark:border-white/10 p-6 sm:p-7 shadow-xs">
            <div className="text-[11px] font-sans uppercase tracking-[0.14em] text-navy/60 dark:text-[#F4F1EA]/65 font-semibold mb-4">
              Dispatch Summary
            </div>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-center py-1.5 border-b border-gray-200/60 dark:border-white/10">
                <span className="text-navy/50 dark:text-[#F4F1EA]/55 uppercase tracking-wider">Format</span>
                <span className="text-navy dark:text-[#F4F1EA] font-bold">{currentTypeObj?.label}</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-gray-200/60 dark:border-white/10">
                <span className="text-navy/50 dark:text-[#F4F1EA]/55 uppercase tracking-wider">Audience Count</span>
                <span className="text-navy dark:text-[#F4F1EA] font-bold text-sm font-mono">{est} clients</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-gray-200/60 dark:border-white/10">
                <span className="text-navy/50 dark:text-[#F4F1EA]/55 uppercase tracking-wider">Subject</span>
                <span className="text-navy dark:text-[#F4F1EA] font-semibold truncate max-w-[150px]">
                  {subject || '—'}
                </span>
              </div>
            </div>

            <button
              onClick={handleSend}
              disabled={btnDisabled}
              className="w-full mt-6 flex items-center justify-center gap-2 bg-[#4A4D52] hover:bg-navy dark:bg-gold dark:text-navy dark:hover:bg-[#F4F1EA] text-white text-xs font-semibold uppercase tracking-wider py-3.5 rounded-full transition-all duration-300 shadow-sm hover:shadow-md hover:scale-[1.01] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {sending ? (
                <>
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  <span>Dispatching...</span>
                </>
              ) : (
                <>
                  <Send size={14} className="text-gold dark:text-navy" />
                  <span>Transmit Dispatch</span>
                </>
              )}
            </button>
          </div>

          {/* Editorial Guidelines Card */}
          <div className="bg-white dark:bg-[#0A1128] rounded-[32px] border border-gray-200/80 dark:border-white/10 p-6 shadow-xs">
            <div className="text-[11px] font-sans uppercase tracking-[0.14em] text-navy/60 dark:text-[#F4F1EA]/65 font-semibold mb-3">
              Editorial Guidelines
            </div>
            <ul className="space-y-2.5 text-xs text-navy/60 dark:text-[#F4F1EA]/65 font-sans">
              <li className="flex items-start gap-2">
                <span className="text-gold font-bold">•</span>
                <span>Use standard inline HTML tags like &lt;h2&gt;, &lt;p&gt;, and &lt;a&gt;.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-gold font-bold">•</span>
                <span>Apply class="btn" or class="btn btn-gold" for capsule CTA buttons.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-gold font-bold">•</span>
                <span>The official FÉROCE Fashion letterhead and unsubscribe links are appended automatically.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
