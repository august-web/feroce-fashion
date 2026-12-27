'use client'

import { createContext, useContext } from 'react'
import { DEFAULT_STORE_SETTINGS, type StoreSettings } from '@/lib/store-settings-shared'

const StoreSettingsContext = createContext<StoreSettings>(DEFAULT_STORE_SETTINGS)

export function StoreSettingsProvider({
  initialSettings,
  children,
}: {
  initialSettings: StoreSettings
  children: React.ReactNode
}) {
  return (
    <StoreSettingsContext.Provider value={initialSettings}>
      {children}
    </StoreSettingsContext.Provider>
  )
}

export function useStoreSettings(): StoreSettings {
  return useContext(StoreSettingsContext)
}
