-- Publicly readable, admin-editable storefront customization & policy settings.
-- Keeps internal webhook secrets isolated in private public.app_settings.

create table if not exists public.store_settings (
  id text primary key default 'default',
  settings jsonb not null default '{}'::jsonb,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

alter table public.store_settings enable row level security;

drop policy if exists "Public can read store settings" on public.store_settings;
create policy "Public can read store settings"
  on public.store_settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can manage store settings" on public.store_settings;
create policy "Admins can manage store settings"
  on public.store_settings
  for all
  to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );

insert into public.store_settings (id, settings)
values (
  'default',
  jsonb_build_object(
    'policy_banner_enabled', true,
    'policy_short_badge', 'ALL SALES FINAL · NO REFUNDS & NO EXCHANGES',
    'policy_notice_title', 'All Sales Are Final — No Refunds & No Exchanges',
    'policy_notice_body', 'Due to the handcrafted, small-batch nature of our luxury handbags, all sales are final. FÉROCE Fashion does not offer refunds, returns, or exchanges on any purchase.',
    'policy_bullets', jsonb_build_array(
      'No refunds will be issued for any purchase',
      'No returns are accepted once an order has been delivered',
      'No exchanges for different sizes, colors, or styles'
    ),
    'policy_damage_note', 'If your item arrives damaged or defective, please contact us within 48 hours of delivery at Ferocefashionff@gmail.com with your order number and photos of the damage. We will review on a case-by-case basis.',
    'announcement_enabled', true,
    'announcement_left_pill', 'FÉROCE Fashion · Dallas, TX',
    'announcement_badge', 'ALL SALES FINAL',
    'announcement_text', 'Free US Standard Shipping on Every Bag · No Refunds & No Exchanges',
    'announcement_cta_label', 'Shop Drop',
    'announcement_cta_href', '/shop',
    'announcement_right_pill', 'No Refunds · No Exchanges',
    'hero_headline_line1', 'Elevated',
    'hero_headline_line2', 'Style. Luxury with',
    'hero_brand_word', 'FÉROCE',
    'hero_cta_label', 'Explore Products',
    'hero_cta_href', '/shop',
    'hero_reviews_label', '15K++ Positive Reviews',
    'hero_statement', 'Fierce elegance, structured utility. Sculpted silhouettes, custom gold-plated monogramming, and unyielding Dallas swagger.',
    'spotlight_badge', 'Now In Stock • Ready to Ship',
    'spotlight_title', 'The Denim De Ville Series.',
    'spotlight_description', 'Street-luxury reimagined with custom gold-plated monogram hardware and artisanal quilted jacquard denim. Seamlessly transitions from double-strap shoulder carry to an urban crossbody silhouette.',
    'spotlight_cta_label', 'Order Now ($350.00)',
    'spotlight_cta_href', '/product/denim-de-ville-cream-gold',
    'welcome_modal_enabled', true,
    'welcome_modal_title', 'Welcome to FÉROCE Fashion',
    'welcome_modal_subtitle', 'Sign in or create an account to unlock member-only promo offers, save your favorite bags, and track orders.',
    'welcome_modal_promo_text', 'Signed-in members unlock 10% off Naji Fur Bags with HANDMADE',
    'footer_dispatch_title', 'Stay in the Inner Circle',
    'footer_dispatch_description', 'Receive exclusive drop alerts, private Dallas studio pre-orders, and invitation-only releases.',
    'contact_email', 'Ferocefashionff@gmail.com',
    'instagram_handle', '@ferocefashion_ff'
  )
)
on conflict (id) do nothing;
