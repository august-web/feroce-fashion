export interface StoreSettings {
  // Store Policies & Returns ("No Refunds / No Exchanges")
  policy_banner_enabled: boolean
  policy_short_badge: string
  policy_notice_title: string
  policy_notice_body: string
  policy_bullets: string[]
  policy_damage_note: string

  // Top Announcement Bar
  announcement_enabled: boolean
  announcement_left_pill: string
  announcement_badge: string
  announcement_text: string
  announcement_cta_label: string
  announcement_cta_href: string
  announcement_right_pill: string

  // Homepage Hero
  hero_headline_line1: string
  hero_headline_line2: string
  hero_brand_word: string
  hero_cta_label: string
  hero_cta_href: string
  hero_reviews_label: string
  hero_statement: string

  // Homepage Flagship Drop Spotlight
  spotlight_badge: string
  spotlight_title: string
  spotlight_description: string
  spotlight_cta_label: string
  spotlight_cta_href: string

  // Welcome Sign-In / Promo Modal & Footer / Contact
  welcome_modal_enabled: boolean
  welcome_modal_title: string
  welcome_modal_subtitle: string
  welcome_modal_promo_text: string
  footer_dispatch_title: string
  footer_dispatch_description: string
  contact_email: string
  instagram_handle: string
}

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  policy_banner_enabled: true,
  policy_short_badge: 'ALL SALES FINAL · NO REFUNDS & NO EXCHANGES',
  policy_notice_title: 'All Sales Are Final — No Refunds & No Exchanges',
  policy_notice_body:
    'Due to the handcrafted, small-batch nature of our luxury handbags, all sales are final. FÉROCE Fashion does not offer refunds, returns, or exchanges on any purchase.',
  policy_bullets: [
    'No refunds will be issued for any purchase',
    'No returns are accepted once an order has been delivered',
    'No exchanges for different sizes, colors, or styles',
  ],
  policy_damage_note:
    'If your item arrives damaged or defective, please contact us within 48 hours of delivery at Ferocefashionff@gmail.com with your order number and photos of the damage. We will review on a case-by-case basis.',

  announcement_enabled: true,
  announcement_left_pill: 'FÉROCE Fashion · Dallas, TX',
  announcement_badge: 'ALL SALES FINAL',
  announcement_text: 'Free US Standard Shipping on Every Bag · No Refunds & No Exchanges',
  announcement_cta_label: 'Shop Drop',
  announcement_cta_href: '/shop',
  announcement_right_pill: 'No Refunds · No Exchanges',

  hero_headline_line1: 'Elevated',
  hero_headline_line2: 'Style. Luxury with',
  hero_brand_word: 'FÉROCE',
  hero_cta_label: 'Explore Products',
  hero_cta_href: '/shop',
  hero_reviews_label: '15K++ Positive Reviews',
  hero_statement:
    'Fierce elegance, structured utility. Sculpted silhouettes, custom gold-plated monogramming, and unyielding Dallas swagger.',

  spotlight_badge: 'Now In Stock • Ready to Ship',
  spotlight_title: 'The Denim De Ville Series.',
  spotlight_description:
    'Street-luxury reimagined with custom gold-plated monogram hardware and artisanal quilted jacquard denim. Seamlessly transitions from double-strap shoulder carry to an urban crossbody silhouette.',
  spotlight_cta_label: 'Order Now ($350.00)',
  spotlight_cta_href: '/product/denim-de-ville-cream-gold',

  welcome_modal_enabled: true,
  welcome_modal_title: 'Welcome to FÉROCE Fashion',
  welcome_modal_subtitle:
    'Sign in or create an account to unlock member-only promo offers, save your favorite bags, and track orders.',
  welcome_modal_promo_text: 'Signed-in members unlock 10% off Naji Fur Bags with HANDMADE',
  footer_dispatch_title: 'Stay in the Inner Circle',
  footer_dispatch_description:
    'Receive exclusive drop alerts, private Dallas studio pre-orders, and invitation-only releases.',
  contact_email: 'Ferocefashionff@gmail.com',
  instagram_handle: '@ferocefashion_ff',
}

function asString(v: unknown, fallback: string, maxLen = 1200): string {
  if (typeof v !== 'string') return fallback
  const trimmed = v.trim()
  return trimmed ? trimmed.slice(0, maxLen) : fallback
}

function asOptionalHref(v: unknown, fallback: string): string {
  if (typeof v !== 'string') return fallback
  const trimmed = v.trim()
  if (!trimmed) return fallback
  if (trimmed.startsWith('/') || trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed.slice(0, 300)
  }
  return fallback
}

/**
 * Merges partial/untrusted JSONB settings into a validated StoreSettings object.
 */
export function mergeStoreSettings(raw: unknown): StoreSettings {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_STORE_SETTINGS, policy_bullets: [...DEFAULT_STORE_SETTINGS.policy_bullets] }
  }

  const r = raw as Record<string, unknown>
  const bullets = Array.isArray(r.policy_bullets)
    ? r.policy_bullets
        .map((item) => (typeof item === 'string' ? item.trim().slice(0, 240) : ''))
        .filter(Boolean)
        .slice(0, 8)
    : DEFAULT_STORE_SETTINGS.policy_bullets

  return {
    policy_banner_enabled:
      typeof r.policy_banner_enabled === 'boolean'
        ? r.policy_banner_enabled
        : DEFAULT_STORE_SETTINGS.policy_banner_enabled,
    policy_short_badge: asString(r.policy_short_badge, DEFAULT_STORE_SETTINGS.policy_short_badge, 140),
    policy_notice_title: asString(r.policy_notice_title, DEFAULT_STORE_SETTINGS.policy_notice_title, 180),
    policy_notice_body: asString(r.policy_notice_body, DEFAULT_STORE_SETTINGS.policy_notice_body, 1200),
    policy_bullets: bullets.length > 0 ? bullets : [...DEFAULT_STORE_SETTINGS.policy_bullets],
    policy_damage_note: asString(r.policy_damage_note, DEFAULT_STORE_SETTINGS.policy_damage_note, 1000),

    announcement_enabled:
      typeof r.announcement_enabled === 'boolean'
        ? r.announcement_enabled
        : DEFAULT_STORE_SETTINGS.announcement_enabled,
    announcement_left_pill: asString(
      r.announcement_left_pill,
      DEFAULT_STORE_SETTINGS.announcement_left_pill,
      80,
    ),
    announcement_badge: asString(r.announcement_badge, DEFAULT_STORE_SETTINGS.announcement_badge, 40),
    announcement_text: asString(r.announcement_text, DEFAULT_STORE_SETTINGS.announcement_text, 220),
    announcement_cta_label: asString(
      r.announcement_cta_label,
      DEFAULT_STORE_SETTINGS.announcement_cta_label,
      40,
    ),
    announcement_cta_href: asOptionalHref(
      r.announcement_cta_href,
      DEFAULT_STORE_SETTINGS.announcement_cta_href,
    ),
    announcement_right_pill: asString(
      r.announcement_right_pill,
      DEFAULT_STORE_SETTINGS.announcement_right_pill,
      80,
    ),

    hero_headline_line1: asString(r.hero_headline_line1, DEFAULT_STORE_SETTINGS.hero_headline_line1, 80),
    hero_headline_line2: asString(r.hero_headline_line2, DEFAULT_STORE_SETTINGS.hero_headline_line2, 80),
    hero_brand_word: asString(r.hero_brand_word, DEFAULT_STORE_SETTINGS.hero_brand_word, 40),
    hero_cta_label: asString(r.hero_cta_label, DEFAULT_STORE_SETTINGS.hero_cta_label, 48),
    hero_cta_href: asOptionalHref(r.hero_cta_href, DEFAULT_STORE_SETTINGS.hero_cta_href),
    hero_reviews_label: asString(r.hero_reviews_label, DEFAULT_STORE_SETTINGS.hero_reviews_label, 60),
    hero_statement: asString(r.hero_statement, DEFAULT_STORE_SETTINGS.hero_statement, 360),

    spotlight_badge: asString(r.spotlight_badge, DEFAULT_STORE_SETTINGS.spotlight_badge, 80),
    spotlight_title: asString(r.spotlight_title, DEFAULT_STORE_SETTINGS.spotlight_title, 120),
    spotlight_description: asString(
      r.spotlight_description,
      DEFAULT_STORE_SETTINGS.spotlight_description,
      500,
    ),
    spotlight_cta_label: asString(r.spotlight_cta_label, DEFAULT_STORE_SETTINGS.spotlight_cta_label, 60),
    spotlight_cta_href: asOptionalHref(r.spotlight_cta_href, DEFAULT_STORE_SETTINGS.spotlight_cta_href),

    welcome_modal_enabled:
      typeof r.welcome_modal_enabled === 'boolean'
        ? r.welcome_modal_enabled
        : DEFAULT_STORE_SETTINGS.welcome_modal_enabled,
    welcome_modal_title: asString(r.welcome_modal_title, DEFAULT_STORE_SETTINGS.welcome_modal_title, 100),
    welcome_modal_subtitle: asString(
      r.welcome_modal_subtitle,
      DEFAULT_STORE_SETTINGS.welcome_modal_subtitle,
      360,
    ),
    welcome_modal_promo_text: asString(
      r.welcome_modal_promo_text,
      DEFAULT_STORE_SETTINGS.welcome_modal_promo_text,
      200,
    ),
    footer_dispatch_title: asString(
      r.footer_dispatch_title,
      DEFAULT_STORE_SETTINGS.footer_dispatch_title,
      100,
    ),
    footer_dispatch_description: asString(
      r.footer_dispatch_description,
      DEFAULT_STORE_SETTINGS.footer_dispatch_description,
      320,
    ),
    contact_email: asString(r.contact_email, DEFAULT_STORE_SETTINGS.contact_email, 120),
    instagram_handle: asString(r.instagram_handle, DEFAULT_STORE_SETTINGS.instagram_handle, 80),
  }
}
