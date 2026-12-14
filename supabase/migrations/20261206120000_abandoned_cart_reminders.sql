create table public.abandoned_carts (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  customer_name text not null default '',
  items jsonb not null default '[]'::jsonb check (jsonb_typeof(items) = 'array'),
  updated_at timestamptz not null default now(),
  reminder_sent_at timestamptz,
  reminder_claimed_at timestamptz,
  unsubscribe_token uuid not null default gen_random_uuid() unique,
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now()
);

create index abandoned_carts_due_idx
  on public.abandoned_carts (updated_at)
  where reminder_sent_at is null and unsubscribed_at is null;

alter table public.abandoned_carts enable row level security;
revoke all on public.abandoned_carts from public, anon, authenticated;
