-- Promo codes / discount system for FÉROCE Fashion
create table if not exists public.promo_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount_type text not null default 'percentage' check (discount_type in ('percentage', 'fixed')),
  discount_value numeric(10, 2) not null check (discount_value > 0),
  eligible_product_ids uuid[],
  max_uses_per_product int check (max_uses_per_product is null or max_uses_per_product > 0),
  product_uses jsonb not null default '{}'::jsonb,
  max_uses int check (max_uses is null or max_uses > 0),
  uses_count int not null default 0,
  starts_at timestamptz not null default now(),
  expires_at timestamptz,
  active boolean not null default true,
  description text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_promo_codes_code_active
  on public.promo_codes (code, active);

alter table public.promo_codes enable row level security;

create policy "Admins manage promo codes" on public.promo_codes
  for all
  to authenticated
  using (
    exists (
      select 1 from public.profiles
      where id = (select auth.uid()) and role = 'admin'
    )
  )
  with check (
    exists (
      select 1 from public.profiles
      where id = (select auth.uid()) and role = 'admin'
    )
  );

alter table public.orders
  add column if not exists promo_code text,
  add column if not exists discount_amount numeric(10, 2) not null default 0;

create or replace function public.record_promo_redemption(
  p_code text,
  p_product_quantities jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_updated_uses jsonb;
  v_key text;
  v_qty int;
begin
  select coalesce(product_uses, '{}'::jsonb)
  into v_updated_uses
  from public.promo_codes
  where code = upper(trim(p_code))
  for update;

  if not found then
    return;
  end if;

  for v_key, v_qty in
    select key, (value)::int
    from jsonb_each_text(coalesce(p_product_quantities, '{}'::jsonb))
  loop
    v_updated_uses := jsonb_set(
      v_updated_uses,
      array[v_key],
      to_jsonb(coalesce((v_updated_uses ->> v_key)::int, 0) + greatest(v_qty, 0)),
      true
    );
  end loop;

  update public.promo_codes
  set
    uses_count = uses_count + 1,
    product_uses = v_updated_uses
  where code = upper(trim(p_code));
end;
$$;

revoke all on function public.record_promo_redemption(text, jsonb) from public, anon, authenticated;
grant execute on function public.record_promo_redemption(text, jsonb) to service_role;

-- Update fur bags inventory to 15 left for each
update public.products
set stock = 15
where id in (
  '00000001-0000-0000-0000-000000000003'::uuid,
  '00000001-0000-0000-0000-000000000004'::uuid
);

-- Seed HANDMADE promo code: 10% off fur bags only, ends Jan 2, 2027, 15 bags per style
insert into public.promo_codes (
  code,
  discount_type,
  discount_value,
  eligible_product_ids,
  max_uses_per_product,
  max_uses,
  expires_at,
  active,
  description
) values (
  'HANDMADE',
  'percentage',
  10,
  array[
    '00000001-0000-0000-0000-000000000003'::uuid,
    '00000001-0000-0000-0000-000000000004'::uuid
  ],
  15,
  30,
  '2027-01-03T05:59:59Z',
  true,
  '10% off Naji Fur Bags only — ends January 2nd (limit 15 bags per style)'
)
on conflict (code) do update set
  discount_type = excluded.discount_type,
  discount_value = excluded.discount_value,
  eligible_product_ids = excluded.eligible_product_ids,
  max_uses_per_product = excluded.max_uses_per_product,
  max_uses = excluded.max_uses,
  expires_at = excluded.expires_at,
  active = excluded.active,
  description = excluded.description;
