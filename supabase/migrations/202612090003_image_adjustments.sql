-- Admin-controlled image fit and focal position for catalogue imagery.
alter table public.products
  add column if not exists image_fit text not null default 'cover'
    check (image_fit in ('cover', 'contain')),
  add column if not exists image_position text not null default 'center'
    check (image_position in ('center', 'top', 'bottom', 'left', 'right'));

alter table public.categories
  add column if not exists image_fit text not null default 'cover'
    check (image_fit in ('cover', 'contain')),
  add column if not exists image_position text not null default 'center'
    check (image_position in ('center', 'top', 'bottom', 'left', 'right'));

alter table public.offers
  add column if not exists image_fit text not null default 'cover'
    check (image_fit in ('cover', 'contain')),
  add column if not exists image_position text not null default 'center'
    check (image_position in ('center', 'top', 'bottom', 'left', 'right'));
