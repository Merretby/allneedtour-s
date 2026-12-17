-- Readable product URLs (/product/palette-nude-rose-gold-12-teintes) and an
-- admin-managed list of products recommended on the home page.
-- Additive and safe to run on an existing database.

-- ---------------------------------------------------------------------------
-- Product slugs
-- ---------------------------------------------------------------------------
create extension if not exists unaccent with schema extensions;

-- "Palette Nude Rose Gold - 12 Teintes" -> "palette-nude-rose-gold-12-teintes"
create or replace function public.slugify(value text)
returns text
language sql
stable
as $$
  select coalesce(
    nullif(
      trim(both '-' from regexp_replace(
        lower(extensions.unaccent(coalesce(value, ''))),
        '[^a-z0-9]+', '-', 'g'
      )),
      ''
    ),
    'produit'
  );
$$;

-- First free slug for a product: base, base-2, base-3, ...
create or replace function public.unique_product_slug(p_name text, p_id uuid)
returns text
language plpgsql
as $$
declare
  base text := left(public.slugify(p_name), 120);
  candidate text := base;
  n integer := 1;
begin
  while exists (
    select 1 from public.products where slug = candidate and id <> p_id
  ) loop
    n := n + 1;
    candidate := base || '-' || n;
  end loop;
  return candidate;
end;
$$;

alter table public.products add column if not exists slug text;
create index if not exists idx_products_slug_lookup on public.products(slug);

-- Backfill existing products, oldest first, without touching updated_at.
alter table public.products disable trigger trg_products_updated_at;
do $$
declare
  r record;
begin
  for r in
    select id, name from public.products where slug is null order by created_at, id
  loop
    update public.products
      set slug = public.unique_product_slug(r.name, r.id)
      where id = r.id;
  end loop;
end;
$$;
alter table public.products enable trigger trg_products_updated_at;

-- New products (admin form, imports) get a slug automatically.
-- Renaming a product keeps its slug so existing links keep working.
create or replace function public.set_product_slug()
returns trigger
language plpgsql
as $$
begin
  if new.slug is null or new.slug = '' then
    new.slug := public.unique_product_slug(new.name, new.id);
  end if;
  return new;
end;
$$;

drop trigger if exists trg_products_slug on public.products;
create trigger trg_products_slug before insert or update on public.products
for each row execute function public.set_product_slug();

drop index if exists public.idx_products_slug_lookup;
create unique index if not exists idx_products_slug on public.products(slug);
alter table public.products alter column slug set not null;

-- ---------------------------------------------------------------------------
-- Home page recommendations (chosen and ordered by the admin)
-- ---------------------------------------------------------------------------
create table if not exists public.product_recommendations (
  product_id uuid primary key references public.products(id) on delete cascade,
  position integer not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_product_recommendations_position
  on public.product_recommendations(position);

-- RLS: backend uses the service role (bypasses RLS).
alter table public.product_recommendations enable row level security;
