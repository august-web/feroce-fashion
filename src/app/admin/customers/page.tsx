import type { Metadata } from 'next'
import { createAdminClient } from '@/lib/supabase/admin'
import { formatPrice } from '@/lib/types'
import { Users, ShieldCheck, ShoppingBag } from 'lucide-react'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Customers — FÉROCE Fashion Admin',
  description: 'View and manage registered FÉROCE Fashion customer accounts.',
}

type ProfileRow = {
  id: string
  email: string | null
  full_name?: string | null
  avatar_url?: string | null
  role: string
  created_at: string
}

type OrderSummaryRow = {
  id: string
  user_id: string | null
  status: string
  total: number
  shipping_address: Record<string, unknown> | null
}

async function getCustomers() {
  const supabase = createAdminClient()

  const [{ data: profiles }, { data: orders }] = (await Promise.all([
    supabase
      .from('profiles')
      .select('id, email, full_name, avatar_url, role, created_at')
      .order('created_at', { ascending: false }),
    supabase
      .from('orders')
      .select('id, user_id, status, total, shipping_address'),
  ])) as [
    { data: ProfileRow[] | null },
    { data: OrderSummaryRow[] | null },
  ]

  if (!profiles?.length) return []

  const allOrders = orders || []

  return profiles.map((profile) => {
    const profileEmail = (profile.email || '').trim().toLowerCase()
    const matchedOrders = allOrders.filter((order) => {
      if (order.user_id && order.user_id === profile.id) return true
      const addrEmail = order.shipping_address?.email
      if (profileEmail && typeof addrEmail === 'string' && addrEmail.trim().toLowerCase() === profileEmail) {
        return true
      }
      return false
    })

    const activeOrderCount = matchedOrders.filter((o) => o.status !== 'cancelled').length
    const cancelledOrderCount = matchedOrders.filter((o) => o.status === 'cancelled').length
    const totalSpend = matchedOrders
      .filter((o) => o.status === 'paid' || o.status === 'shipped')
      .reduce((sum, o) => sum + (Number(o.total) || 0), 0)

    return {
      ...profile,
      activeOrderCount,
      cancelledOrderCount,
      totalSpend,
    }
  })
}

export default async function AdminCustomersPage() {
  const customers = await getCustomers()

  const adminCount = customers.filter((c) => c.role === 'admin').length
  const activeBuyers = customers.filter((c) => c.activeOrderCount > 0).length

  return (
    <div className="p-5 sm:p-8 lg:p-12 space-y-10 max-w-[1440px] mx-auto font-sans">
      {/* ── Page Header ── */}
      <div className="pb-8 sm:pb-10 border-b border-gray-100 dark:border-white/10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-3xl">
          {/* Pill Badge */}
          <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 bg-[#F6F6F8] dark:bg-[#111A36] border border-gray-200/80 dark:border-white/15 text-[11px] font-semibold tracking-wider uppercase text-navy/70 dark:text-[#F4F1EA]/75 mb-4 sm:mb-5 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-gold inline-block" />
            Customer Directory · Dallas, TX
          </div>

          {/* Large display heading */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-sans font-bold text-navy dark:text-[#F4F1EA] tracking-[-0.035em] leading-[1.05]">
            Féroce Fashion Customers
          </h1>

          <p className="mt-4 text-sm sm:text-base text-navy/60 dark:text-[#F4F1EA]/65 max-w-2xl leading-relaxed font-normal">
            Verified customer profiles, account roles, and lifetime order history.
          </p>
        </div>

        {/* Right side stats pill */}
        <div className="flex items-center lg:flex-col lg:items-end gap-3 pt-2 lg:pt-0">
          <div className="backdrop-blur-md bg-[#F6F6F8] dark:bg-[#111A36] border border-gray-200/80 dark:border-white/15 rounded-full px-5 py-2.5 shadow-xs inline-flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-bold text-navy dark:text-[#F4F1EA] tracking-tight">
              {customers.length} Verified Accounts
            </span>
          </div>
        </div>
      </div>

      {/* ── Metrics Grid ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="rounded-[28px] sm:rounded-[32px] bg-[#F6F6F8] dark:bg-[#111A36] border border-gray-200/80 dark:border-white/10 p-6 sm:p-7 shadow-xs">
          <div className="flex items-center justify-between text-navy/50 dark:text-[#F4F1EA]/55 mb-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Total Customers</span>
            <div className="w-10 h-10 rounded-2xl bg-white dark:bg-[#0A1128] border border-gray-200/70 dark:border-white/15 flex items-center justify-center text-navy dark:text-[#F4F1EA] shadow-2xs">
              <Users size={18} />
            </div>
          </div>
          <div className="text-3xl sm:text-4xl font-bold text-navy dark:text-[#F4F1EA] tracking-tight">{customers.length}</div>
          <div className="text-xs text-navy/50 dark:text-[#F4F1EA]/55 mt-1">Registered Féroce Fashion accounts</div>
        </div>

        <div className="rounded-[28px] sm:rounded-[32px] bg-gold/10 dark:bg-gold/15 border border-gold/30 p-6 sm:p-7 shadow-xs">
          <div className="flex items-center justify-between text-gold-dark dark:text-gold mb-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Administrators</span>
            <div className="w-10 h-10 rounded-2xl bg-white dark:bg-[#0A1128] border border-gold/40 flex items-center justify-center text-gold shadow-2xs">
              <ShieldCheck size={18} />
            </div>
          </div>
          <div className="text-3xl sm:text-4xl font-bold text-navy dark:text-[#F4F1EA] tracking-tight">{adminCount}</div>
          <div className="text-xs text-gold-dark dark:text-gold mt-1 font-semibold">Full store management access</div>
        </div>

        <div className="rounded-[28px] sm:rounded-[32px] bg-emerald-50/70 dark:bg-emerald-500/15 border border-emerald-200/80 dark:border-emerald-400/30 p-6 sm:p-7 shadow-xs">
          <div className="flex items-center justify-between text-emerald-800 dark:text-emerald-300 mb-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Active Buyers</span>
            <div className="w-10 h-10 rounded-2xl bg-white dark:bg-[#0A1128] border border-emerald-200/60 dark:border-emerald-400/30 flex items-center justify-center text-emerald-600 dark:text-emerald-300 shadow-2xs">
              <ShoppingBag size={18} />
            </div>
          </div>
          <div className="text-3xl sm:text-4xl font-bold text-emerald-950 dark:text-emerald-200 tracking-tight">{activeBuyers}</div>
          <div className="text-xs text-emerald-800/70 dark:text-emerald-300/80 mt-1">With active or completed orders</div>
        </div>
      </div>

      {/* ── Table Card ── */}
      <div className="rounded-[32px] sm:rounded-[40px] bg-white dark:bg-[#0A1128] border border-gray-200/80 dark:border-white/10 p-6 sm:p-8 shadow-[0_8px_32px_rgba(0,0,0,0.02)] space-y-6">
        <div className="flex items-center justify-between pb-5 border-b border-gray-100 dark:border-white/10">
          <div>
            <h2 className="font-sans font-bold text-xl text-navy dark:text-[#F4F1EA] tracking-tight">Customer Registry</h2>
            <p className="text-xs text-navy/50 dark:text-[#F4F1EA]/55 font-sans mt-0.5">{customers.length} verified accounts</p>
          </div>
        </div>

        <div className="overflow-x-auto rounded-[24px] border border-gray-200/80 dark:border-white/10">
          <table className="w-full text-left text-sm font-sans">
            <thead>
              <tr className="bg-[#F6F6F8] dark:bg-[#111A36] border-b border-gray-200/80 dark:border-white/10 text-[10px] font-bold uppercase tracking-[0.14em] text-navy/55 dark:text-[#F4F1EA]/60">
                <th className="px-5 py-4">Customer Profile</th>
                <th className="px-5 py-4">Account Role</th>
                <th className="px-5 py-4">Orders Placed</th>
                <th className="px-5 py-4">Total Spend</th>
                <th className="px-5 py-4 text-right">Member Since</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-white/10">
              {customers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-navy/40 dark:text-[#F4F1EA]/45 text-xs">
                    No registered customers yet.
                  </td>
                </tr>
              ) : (
                customers.map((customer) => {
                  const displayName = customer.full_name?.trim()
                  const email = customer.email || 'No email on file'
                  const initial = (displayName?.[0] || email[0] || 'C').toUpperCase()
                  const isAdmin = customer.role === 'admin'

                  return (
                    <tr key={customer.id} className="hover:bg-[#FBFBFC] dark:hover:bg-[#111A36]/60 transition-colors">
                      {/* Avatar, Name & Email */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {customer.avatar_url ? (
                            <img
                              src={customer.avatar_url}
                              alt={displayName || email}
                              className="w-10 h-10 rounded-2xl object-cover shrink-0 border border-gray-200 dark:border-white/15 shadow-2xs"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-2xl bg-navy dark:bg-gold text-white dark:text-navy font-bold text-sm flex items-center justify-center shrink-0 shadow-2xs font-sans">
                              {initial}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="font-bold text-xs sm:text-sm text-navy dark:text-[#F4F1EA] truncate">
                              {displayName || email}
                            </div>
                            <div className="text-[11px] text-navy/55 dark:text-[#F4F1EA]/60 truncate max-w-[240px] mt-0.5">
                              {displayName ? email : `ID: ${customer.id.slice(0, 8)}...`}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Role */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            isAdmin
                              ? 'bg-gold/15 text-gold-dark dark:text-gold border border-gold/30 shadow-2xs'
                              : 'bg-[#F6F6F8] dark:bg-[#111A36] text-navy/70 dark:text-[#F4F1EA]/75 border border-gray-200/70 dark:border-white/15'
                          }`}
                        >
                          {isAdmin && <ShieldCheck size={12} className="text-gold" />}
                          <span>{isAdmin ? 'Admin' : 'Customer'}</span>
                        </span>
                      </td>

                      {/* Orders */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-xs text-navy dark:text-[#F4F1EA] bg-[#F6F6F8] dark:bg-[#111A36] px-3.5 py-1 rounded-full border border-gray-200/60 dark:border-white/15 shadow-2xs">
                            {customer.activeOrderCount} {customer.activeOrderCount === 1 ? 'Order' : 'Orders'}
                          </span>
                          {customer.cancelledOrderCount > 0 && (
                            <span className="text-[10px] text-navy/45 dark:text-[#F4F1EA]/50 font-medium">
                              ({customer.cancelledOrderCount} cancelled)
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Spend */}
                      <td className="px-5 py-4 font-bold text-xs text-navy dark:text-[#F4F1EA] whitespace-nowrap">
                        {formatPrice(customer.totalSpend)}
                      </td>

                      {/* Date */}
                      <td className="px-5 py-4 text-right text-[11px] text-navy/50 dark:text-[#F4F1EA]/55 whitespace-nowrap">
                        {new Date(customer.created_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
