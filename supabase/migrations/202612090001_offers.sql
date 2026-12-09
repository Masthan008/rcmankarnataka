-- Offer banners and the published products displayed on each offer page.

create table if not exists public.offers (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null,
  subtitle text not null default '',
  image_url text not null,
  image_public_id text not null default '',
  product_ids uuid[] not null default '{}',
  is_active boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists offers_active_sort_idx
  on public.offers (is_active, sort_order, updated_at desc);

drop trigger if exists offers_set_updated_at on public.offers;
create trigger offers_set_updated_at
before update on public.offers
for each row execute function public.set_updated_at();

alter table public.offers enable row level security;

grant select on public.offers to anon, authenticated;
grant insert, update, delete on public.offers to authenticated;

drop policy if exists "Active offers are public to read" on public.offers;
create policy "Active offers are public to read"
  on public.offers for select to anon
  using (is_active);

drop policy if exists "Active offers or admin are readable" on public.offers;
create policy "Active offers or admin are readable"
  on public.offers for select to authenticated
  using (is_active or (select public.is_rcman_admin()));

drop policy if exists "Admins create offers" on public.offers;
create policy "Admins create offers"
  on public.offers for insert to authenticated
  with check ((select public.is_rcman_admin()));

drop policy if exists "Admins update offers" on public.offers;
create policy "Admins update offers"
  on public.offers for update to authenticated
  using ((select public.is_rcman_admin()))
  with check ((select public.is_rcman_admin()));

drop policy if exists "Admins delete offers" on public.offers;
create policy "Admins delete offers"
  on public.offers for delete to authenticated
  using ((select public.is_rcman_admin()));
