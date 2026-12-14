import { NextRequest, NextResponse } from 'next/server'
import { sendEmail } from '@/lib/email'
import { createAdminClient } from '@/lib/supabase/admin'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const CLAIM_TIMEOUT_MINUTES = 10

function isAuthorized(request: NextRequest) {
  const secret = process.env.CRON_SECRET
  return Boolean(secret && request.headers.get('authorization') === `Bearer ${secret}`)
}

function isReminderItem(
  value: unknown,
): value is { name: string; quantity: number; price: number } {
  if (!value || typeof value !== 'object') return false
  const item = value as Record<string, unknown>
  return (
    typeof item.name === 'string' &&
    Number.isInteger(item.quantity) &&
    typeof item.price === 'number' &&
    Number.isFinite(item.price)
  )
}

export async function GET(request: NextRequest) {
  if (!process.env.CRON_SECRET) {
    console.error('CRON_SECRET is not configured.')
    return NextResponse.json({ error: 'Scheduled job is not configured.' }, { status: 500 })
  }
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 })
  }

  const admin = createAdminClient()
  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  const staleClaim = new Date(Date.now() - CLAIM_TIMEOUT_MINUTES * 60 * 1000).toISOString()
  let sent = 0
  let failed = 0

  const { data: carts, error: queryError } = await admin
    .from('abandoned_carts')
    .select('user_id, email, customer_name, items, unsubscribe_token, updated_at')
    .lte('updated_at', cutoff)
    .is('reminder_sent_at', null)
    .is('unsubscribed_at', null)
    .or(`reminder_claimed_at.is.null,reminder_claimed_at.lt.${staleClaim}`)
    .order('updated_at', { ascending: true })
    .limit(100)

  if (queryError) {
    console.error('Abandoned cart query failed:', queryError.message)
    return NextResponse.json({ error: 'Unable to load due reminders.' }, { status: 500 })
  }

  for (const cart of carts ?? []) {
    if (
      !cart.email ||
      !Array.isArray(cart.items) ||
      cart.items.length === 0 ||
      !cart.items.every(isReminderItem)
    ) continue

    const claimTime = new Date().toISOString()
    const { data: claim, error: claimError } = await admin
      .from('abandoned_carts')
      .update({ reminder_claimed_at: claimTime })
      .eq('user_id', cart.user_id)
      .eq('updated_at', cart.updated_at)
      .is('reminder_sent_at', null)
      .is('unsubscribed_at', null)
      .or(`reminder_claimed_at.is.null,reminder_claimed_at.lt.${staleClaim}`)
      .select('user_id')
      .maybeSingle()

    if (claimError) {
      console.error('Unable to claim abandoned cart reminder:', claimError.message)
      failed += 1
      continue
    }
    if (!claim) continue

    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.ferocefashionff.com')
      .replace(/\/+$/, '')
    const sentSuccessfully = await sendEmail({
      type: 'abandoned-cart',
      to: cart.email,
      name: cart.customer_name || 'there',
      items: cart.items,
      cartUrl: `${siteUrl}/bag`,
      unsubscribeUrl: `${siteUrl}/api/cart-reminders/unsubscribe?token=${cart.unsubscribe_token}`,
    })

    if (!sentSuccessfully) {
      failed += 1
      continue
    }

    const { error: markSentError } = await admin
      .from('abandoned_carts')
      .update({
        reminder_sent_at: new Date().toISOString(),
        reminder_claimed_at: null,
      })
      .eq('user_id', cart.user_id)
      .eq('updated_at', cart.updated_at)
      .eq('reminder_claimed_at', claimTime)
      .is('reminder_sent_at', null)

    if (markSentError) {
      console.error('Unable to mark cart reminder as sent:', markSentError.message)
      failed += 1
      continue
    }
    sent += 1
  }

  if (failed) {
    return NextResponse.json({ sent, failed }, { status: 500 })
  }
  return NextResponse.json({ sent, failed })
}
