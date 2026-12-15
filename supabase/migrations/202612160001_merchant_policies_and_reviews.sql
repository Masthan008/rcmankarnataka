-- Per-product shipping & refund policy fields + customer product reviews for Rich Snippets & Merchant Listings.
-- Run this migration in the Supabase SQL Editor.

alter table public.products
  add column if not exists refund_available boolean not null default false,
  add column if not exists return_window_days integer not null default 7
    check (return_window_days >= 0 and return_window_days <= 90),
  add column if not exists shipping_fee integer not null default 0
    check (shipping_fee >= 0),
  add column if not exists dispatch_days_max integer not null default 2
    check (dispatch_days_max >= 0 and dispatch_days_max <= 30),
  add column if not exists delivery_days_max integer not null default 7
    check (delivery_days_max >= 1 and delivery_days_max <= 45);

create table if not exists public.product_reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  author_name text not null,
  rating integer not null check (rating >= 1 and rating <= 5),
  title text not null default '',
  comment text not null default '',
  review_date date not null default current_date,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists product_reviews_product_published_idx
  on public.product_reviews (product_id, is_published, review_date desc);

drop trigger if exists product_reviews_set_updated_at on public.product_reviews;
create trigger product_reviews_set_updated_at
before update on public.product_reviews
for each row execute function public.set_updated_at();

alter table public.product_reviews enable row level security;

grant select on public.product_reviews to anon, authenticated;
grant insert, update, delete on public.product_reviews to authenticated;

drop policy if exists "Published product reviews are public to read" on public.product_reviews;
create policy "Published product reviews are public to read"
  on public.product_reviews for select to anon
  using (is_published);

drop policy if exists "Published reviews or admin are readable" on public.product_reviews;
create policy "Published reviews or admin are readable"
  on public.product_reviews for select to authenticated
  using (is_published or (select public.is_rcman_admin()));

drop policy if exists "Admins create product reviews" on public.product_reviews;
create policy "Admins create product reviews"
  on public.product_reviews for insert to authenticated
  with check ((select public.is_rcman_admin()));

drop policy if exists "Admins update product reviews" on public.product_reviews;
create policy "Admins update product reviews"
  on public.product_reviews for update to authenticated
  using ((select public.is_rcman_admin()))
  with check ((select public.is_rcman_admin()));

drop policy if exists "Admins delete product reviews" on public.product_reviews;
create policy "Admins delete product reviews"
  on public.product_reviews for delete to authenticated
  using ((select public.is_rcman_admin()));
