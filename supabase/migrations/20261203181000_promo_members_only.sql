alter table public.promo_codes
  add column if not exists members_only boolean not null default true;

update public.promo_codes
set members_only = true
where members_only is distinct from true;
