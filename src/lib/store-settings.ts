import { unstable_cache } from 'next/cache'
import { createClient } from '@supabase/supabase-js'
import {
  DEFAULT_STORE_SETTINGS,
  mergeStoreSettings,
  type StoreSettings,
} from './store-settings-shared'

export type { StoreSettings }
export { DEFAULT_STORE_SETTINGS, mergeStoreSettings }

async function fetchStoreSettingsFromDb(): Promise<StoreSettings> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !anonKey) {
    return DEFAULT_STORE_SETTINGS
  }

  try {
    const supabase = createClient(url, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })

    const { data, error } = await supabase
      .from('store_settings')
      .select('settings')
      .eq('id', 'default')
      .maybeSingle()

    if (error || !data?.settings) {
      return DEFAULT_STORE_SETTINGS
    }

    return mergeStoreSettings(data.settings)
  } catch {
    return DEFAULT_STORE_SETTINGS
  }
}

/**
 * Cached server-side reader for public storefront & policy settings.
 * Revalidated immediately whenever an admin saves updates in `/admin/customize`.
 */
export const getStoreSettings = unstable_cache(
  fetchStoreSettingsFromDb,
  ['store-settings'],
  {
    tags: ['store-settings'],
    revalidate: 60,
  },
)
