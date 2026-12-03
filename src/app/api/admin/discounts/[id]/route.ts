import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { isAdminRequest } from '@/lib/admin-auth'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const body = await request.json()
  const updates: Record<string, unknown> = {}

  if (typeof body.active === 'boolean') updates.active = body.active
  if (typeof body.members_only === 'boolean') updates.members_only = body.members_only
  if (typeof body.description === 'string') updates.description = body.description.trim()
  if (body.expires_at !== undefined) {
    updates.expires_at = body.expires_at ? new Date(String(body.expires_at)).toISOString() : null
  }
  if (body.max_uses_per_product !== undefined) {
    const val = Number(body.max_uses_per_product)
    updates.max_uses_per_product =
      body.max_uses_per_product !== null && body.max_uses_per_product !== '' && Number.isInteger(val) && val > 0
        ? val
        : null
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: 'No valid fields to update.' }, { status: 400 })
  }

  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('promo_codes')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ promoCode: data })
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const supabase = createAdminClient()
  const { error } = await supabase.from('promo_codes').delete().eq('id', id)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
