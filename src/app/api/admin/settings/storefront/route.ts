import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath, revalidateTag } from 'next/cache'
import { createAdminClient } from '@/lib/supabase/admin'
import { isAdminRequest } from '@/lib/admin-auth'
import {
  DEFAULT_STORE_SETTINGS,
  mergeStoreSettings,
} from '@/lib/store-settings-shared'

export const dynamic = 'force-dynamic'

export async function GET() {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('store_settings')
    .select('settings, updated_at')
    .eq('id', 'default')
    .maybeSingle()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({
    settings: mergeStoreSettings(data?.settings),
    updated_at: data?.updated_at ?? null,
  })
}

export async function PUT(request: NextRequest) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const nextSettings = body?.reset
      ? DEFAULT_STORE_SETTINGS
      : mergeStoreSettings(body?.settings ?? body)

    const supabase = createAdminClient()
    const { data, error } = await supabase
      .from('store_settings')
      .upsert(
        {
          id: 'default',
          settings: nextSettings,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' },
      )
      .select('settings, updated_at')
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    revalidateTag('store-settings')
    revalidatePath('/', 'layout')

    return NextResponse.json({
      settings: mergeStoreSettings(data?.settings),
      updated_at: data?.updated_at ?? null,
    })
  } catch (err) {
    console.error('[PUT /api/admin/settings/storefront]', err)
    return NextResponse.json({ error: 'Failed to save storefront settings.' }, { status: 500 })
  }
}
