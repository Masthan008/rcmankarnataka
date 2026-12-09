-- Hierarchical category, collection, and subcollection metadata.
alter table public.categories
  add column if not exists parent_slug text references public.categories (slug) on delete restrict,
  add column if not exists node_type text not null default 'category'
    check (node_type in ('category', 'collection', 'subcollection')),
  add column if not exists description text not null default '',
  add column if not exists image_url text not null default '',
  add column if not exists is_active boolean not null default true,
  add column if not exists sort_order integer not null default 0;

create index if not exists categories_parent_sort_idx
  on public.categories (parent_slug, sort_order, name);

create or replace function public.validate_category_tree()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  parent_type text;
begin
  if new.node_type = 'category' then
    if new.parent_slug is not null then
      raise exception 'Categories cannot have a parent.';
    end if;
  else
    if new.parent_slug is null then
      raise exception 'Collections and subcollections need a parent.';
    end if;
    select node_type into parent_type
    from public.categories where slug = new.parent_slug;
    if new.node_type = 'collection' and parent_type <> 'category' then
      raise exception 'A collection must be inside a category.';
    elsif new.node_type = 'subcollection' and parent_type <> 'collection' then
      raise exception 'A subcollection must be inside a collection.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists categories_validate_tree on public.categories;
create trigger categories_validate_tree
before insert or update of node_type, parent_slug on public.categories
for each row execute function public.validate_category_tree();

drop policy if exists "Categories are public to read" on public.categories;
create policy "Active categories are public to read"
  on public.categories for select to anon using (is_active);
drop policy if exists "Active categories or admin are readable" on public.categories;
create policy "Active categories or admin are readable"
  on public.categories for select to authenticated
  using (is_active or (select public.is_rcman_admin()));

-- Support fixed-price bundles such as any three selected products for one price.
alter table public.offers
  add column if not exists offer_kind text not null default 'showcase'
    check (offer_kind in ('showcase', 'fixed_bundle')),
  add column if not exists required_quantity integer not null default 3
    check (required_quantity > 0),
  add column if not exists bundle_price integer
    check (bundle_price is null or bundle_price >= 0);
