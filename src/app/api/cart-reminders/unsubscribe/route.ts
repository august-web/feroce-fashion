import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

export const runtime = 'nodejs'

const TOKEN_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function htmlPage(content: string, status = 200) {
  return new NextResponse(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Email preferences | FÉROCE</title></head><body style="margin:0;background:#f4f1ea;color:#0a1128;font-family:Arial,sans-serif"><main style="max-width:520px;margin:12vh auto;padding:36px 24px;text-align:center;background:#fff"><p style="font-size:12px;letter-spacing:.2em">FÉROCE</p>${content}</main></body></html>`,
    {
      status,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'",
      },
    },
  )
}

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get('token') ?? ''
  if (!TOKEN_PATTERN.test(token)) {
    return htmlPage('<h1>Invalid link</h1><p>This email-preference link is invalid.</p>', 400)
  }

  return htmlPage(
    '<h1>Manage cart reminder emails</h1><p>Turn off future reminders about items left in your bag.</p>' +
      '<form method="post" action="/api/cart-reminders/unsubscribe">' +
      `<input type="hidden" name="token" value="${token}">` +
      '<button type="submit" style="border:0;background:#0a1128;color:#fff;padding:14px 22px;cursor:pointer">Unsubscribe</button>' +
      '</form>',
  )
}

export async function POST(request: NextRequest) {
  const formData = await request.formData()
  const token = formData.get('token')
  if (typeof token !== 'string' || !TOKEN_PATTERN.test(token)) {
    return htmlPage('<h1>Invalid link</h1><p>This email-preference link is invalid.</p>', 400)
  }

  const admin = createAdminClient()
  const { error } = await admin
    .from('abandoned_carts')
    .update({ unsubscribed_at: new Date().toISOString(), reminder_claimed_at: null })
    .eq('unsubscribe_token', token)

  if (error) {
    console.error('Cart reminder unsubscribe failed:', error.message)
    return htmlPage('<h1>Unable to update preferences</h1><p>Please try again later.</p>', 500)
  }

  return htmlPage('<h1>You’re unsubscribed</h1><p>You will no longer receive cart reminder emails.</p>')
}
