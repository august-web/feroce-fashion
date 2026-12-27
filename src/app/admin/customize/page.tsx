import type { Metadata } from 'next'
import { createAdminClient } from '@/lib/supabase/admin'
import { mergeStoreSettings } from '@/lib/store-settings-shared'
import { CustomizeClient } from './CustomizeClient'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Storefront & Policies — FÉROCE Fashion Admin',
  description: 'Customize FÉROCE Fashion policies, announcement bar, homepage copy, and contact info.',
}

export default async function AdminCustomizePage() {
  const supabase = createAdminClient()
  const { data } = await supabase
    .from('store_settings')
    .select('settings, updated_at')
    .eq('id', 'default')
    .maybeSingle()

  const initialSettings = mergeStoreSettings(data?.settings)

  return (
    <CustomizeClient
      initialSettings={initialSettings}
      initialUpdatedAt={data?.updated_at ?? null}
    />
  )
}
