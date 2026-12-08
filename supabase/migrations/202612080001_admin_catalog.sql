-- RC Man catalogue and single-owner admin access.
-- Run this migration in the Supabase SQL Editor or with Supabase CLI migrations.

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  slug text primary key,
  name text not null,
  created_at timestamptz not null default now()
);

insert into public.categories (slug, name) values
  ('monster-trucks', 'RC Monster Trucks'),
  ('off-road', 'RC Off-Road Cars'),
  ('drift-cars', 'RC Drift Cars'),
  ('racing-cars', 'RC Racing Cars'),
  ('crawlers', 'RC Crawlers'),
  ('stunt-cars', 'RC Stunt Cars'),
  ('construction-toys', 'RC Construction Toys'),
  ('rally-cars', 'RC Rally Cars')
on conflict (slug) do update set name = excluded.name;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  subtitle text not null default '',
  category_slug text not null references public.categories (slug),
  vehicle_type_label text not null default '',
  price integer not null check (price >= 0),
  original_price integer check (original_price is null or original_price >= 0),
  availability text not null default 'sample-available'
    check (availability in ('sample-available', 'sample-unavailable')),
  availability_label text not null default 'Available',
  is_featured boolean not null default false,
  is_bestseller boolean not null default false,
  is_new_arrival boolean not null default false,
  is_sample_listing boolean not null default false,
  is_published boolean not null default true,
  images text[] not null default '{}',
  image_public_ids text[] not null default '{}',
  video_url text,
  video_public_id text,
  description text not null default '',
  highlights text[] not null default '{}',
  specs jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_published_sort_idx
  on public.products (is_published, sort_order, created_at desc);
create index if not exists products_category_idx on public.products (category_slug);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

create or replace function public.is_rcman_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_rcman_admin() from public;
grant execute on function public.is_rcman_admin() to authenticated;

alter table public.admin_users enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;

grant select on public.admin_users to authenticated;
grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;

drop policy if exists "Admin can read own allowlist row" on public.admin_users;
create policy "Admin can read own allowlist row"
  on public.admin_users for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Categories are public to read" on public.categories;
create policy "Categories are public to read"
  on public.categories for select to anon, authenticated using (true);
drop policy if exists "Admins manage categories" on public.categories;
create policy "Admins manage categories"
  on public.categories for all to authenticated
  using ((select public.is_rcman_admin()))
  with check ((select public.is_rcman_admin()));

drop policy if exists "Published products are public" on public.products;
drop policy if exists "Published products are public for anon" on public.products;
create policy "Published products are public for anon"
  on public.products for select to anon
  using (is_published);
drop policy if exists "Published products or admin for authenticated" on public.products;
create policy "Published products or admin for authenticated"
  on public.products for select to authenticated
  using (is_published or (select public.is_rcman_admin()));
drop policy if exists "Admins insert products" on public.products;
create policy "Admins insert products"
  on public.products for insert to authenticated
  with check ((select public.is_rcman_admin()));
drop policy if exists "Admins update products" on public.products;
create policy "Admins update products"
  on public.products for update to authenticated
  using ((select public.is_rcman_admin()))
  with check ((select public.is_rcman_admin()));
drop policy if exists "Admins delete products" on public.products;
create policy "Admins delete products"
  on public.products for delete to authenticated
  using ((select public.is_rcman_admin()));

-- After creating the owner account in Supabase Auth, grant its UUID access:
-- insert into public.admin_users (user_id)
-- select id from auth.users where lower(email) = lower('OWNER_EMAIL_HERE')
-- on conflict do nothing;
