'use client'

import { usePathname } from 'next/navigation'
import { AnnouncementBar } from '@/components/AnnouncementBar'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { MiniCartDrawer } from '@/components/MiniCartDrawer'
import { WelcomeAuthModal } from '@/components/WelcomeAuthModal'
import { CartReminderSync } from '@/components/CartReminderSync'
import { StoreSettingsProvider } from '@/components/StoreSettingsContext'
import { DEFAULT_STORE_SETTINGS, type StoreSettings } from '@/lib/store-settings-shared'

export function StoreShell({
  children,
  initialSettings = DEFAULT_STORE_SETTINGS,
}: {
  children: React.ReactNode
  initialSettings?: StoreSettings
}) {
  const pathname = usePathname()
  const isAdmin = pathname.startsWith('/admin')

  if (isAdmin) {
    return (
      <StoreSettingsProvider initialSettings={initialSettings}>
        {children}
      </StoreSettingsProvider>
    )
  }

  return (
    <StoreSettingsProvider initialSettings={initialSettings}>
      <CartReminderSync />
      <AnnouncementBar />
      <Navbar />
      <main className="min-h-screen">{children}</main>
      <Footer />
      <MiniCartDrawer />
      <WelcomeAuthModal />
    </StoreSettingsProvider>
  )
}
