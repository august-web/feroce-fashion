import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { isAdminRequest } from '@/lib/admin-auth'

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
// The send-email edge function rejects the public anon key — it only
// accepts the service-role key, so email can't be sent by third parties.
const EMAIL_FUNCTION_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

export const dynamic = 'force-dynamic'

function matchCustomerOrders(
  profile: { id: string; email?: string | null },
  orders: Array<{ user_id?: string | null; status?: string | null; shipping_address?: Record<string, unknown> | null }>
) {
  const email = (profile.email || '').trim().toLowerCase()
  return orders.filter((o) => {
    if (o.status === 'cancelled') return false
    if (o.user_id && o.user_id === profile.id) return true
    const addrEmail = o.shipping_address?.email
    return Boolean(email && typeof addrEmail === 'string' && addrEmail.trim().toLowerCase() === email)
  })
}

export async function GET() {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const supabase = createAdminClient()
    const [{ data: profiles }, { data: orders }] = await Promise.all([
      supabase
        .from('profiles')
        .select('id, email, full_name, role, created_at')
        .eq('role', 'customer')
        .order('created_at', { ascending: false }),
      supabase.from('orders').select('id, user_id, status, shipping_address'),
    ])

    const orderList = (orders || []) as Array<{
      user_id?: string | null
      status?: string | null
      shipping_address?: Record<string, unknown> | null
    }>

    const customers = (profiles || []).map((p: { id: string; email: string; full_name?: string | null; role: string; created_at: string }) => ({
      ...p,
      orderCount: matchCustomerOrders(p, orderList).length,
    }))

    return NextResponse.json({ customers })
  } catch (err: unknown) {
    console.error('Admin email GET error:', err)
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const supabase = createAdminClient()


    const body = await req.json()
    const { type, subject, htmlContent, recipientFilter, recipientEmails } = body

    if (!type || !subject || !htmlContent) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    let recipients: string[] = []

    if (recipientFilter === 'all') {
      const { data: profiles } = await supabase.from('profiles').select('email').eq('role', 'customer')
      if (profiles) recipients = profiles.map((p: { email: string }) => p.email).filter(Boolean)
    } else if (recipientFilter === 'has_orders') {
      const [{ data: profiles }, { data: orders }] = await Promise.all([
        supabase.from('profiles').select('email, id').eq('role', 'customer'),
        supabase.from('orders').select('user_id, status, shipping_address'),
      ])
      if (profiles) {
        const orderList = (orders || []) as Array<{
          user_id?: string | null
          status?: string | null
          shipping_address?: Record<string, unknown> | null
        }>
        recipients = profiles
          .filter((p: { email: string; id: string }) => matchCustomerOrders(p, orderList).length > 0)
          .map((p: { email: string }) => p.email)
          .filter(Boolean)
      }
    } else if (recipientFilter === 'specific' && recipientEmails?.length) {
      recipients = recipientEmails
    } else {
      return NextResponse.json({ error: 'Invalid recipientFilter' }, { status: 400 })
    }

    if (recipients.length === 0) {
      return NextResponse.json({ error: 'No recipients found' }, { status: 400 })
    }

    const res = await fetch(SUPABASE_URL + '/functions/v1/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + EMAIL_FUNCTION_KEY },
      body: JSON.stringify({
        type: type,
        to: recipients,
        name: 'there',
        customSubject: subject,
        customHtml: htmlContent,
      }),
    })

    const data = await res.json()

    if (!res.ok) {
      console.error('Email send failed:', data)
      return NextResponse.json({ error: data.error || 'Failed to send email' }, { status: 500 })
    }

    // Log the email (table may not exist yet)
    try {
      await supabase.from('email_logs').insert({
        type: type,
        subject: subject,
        recipient_count: recipients.length,
        recipient_filter: recipientFilter,
        sent_by: "admin",
      })
    } catch { /* email_logs table may not exist */ }

    return NextResponse.json({
      success: true,
      id: data.id,
      recipientCount: recipients.length,
      type: type,
    })
  } catch (err: unknown) {
    console.error('Admin email API error:', err)
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}