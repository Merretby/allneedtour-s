-- Admin-managed brands shown in the shop's "Marques" section. Additive:
-- products keep their free-text brand; removing a brand here never touches them.

create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  -- Matches product_brands.slug, which groups the spellings of one brand.
  slug text not null unique,
  name text not null,
  created_at timestamptz not null default now()
);

-- RLS: backend uses the service role (bypasses RLS).
alter table public.brands enable row level security;

-- Every brand found on products. Spellings that differ only by case, accents
-- or HTML entities ("L&#039;OREAL PARIS", "L'OREAL PARIS") are one brand.
create or replace view public.product_brands
with (security_invoker = true) as
with raw as (
  select
    brand,
    count(*) as total,
    count(*) filter (where image_url <> '') as visible,
    (array_agg(image_url order by created_at desc, id) filter (where image_url <> ''))[1] as cover
  from public.products
  where trim(coalesce(brand, '')) <> ''
  group by brand
), labelled as (
  select
    raw.*,
    trim(replace(replace(replace(brand, '&#039;', ''''), '&quot;', '"'), '&amp;', '&')) as label
  from raw
)
select
  public.slugify(label) as slug,
  min(label) as name,
  array_agg(brand) as spellings,
  sum(total)::integer as total,
  sum(visible)::integer as visible,
  (array_agg(cover order by visible desc) filter (where cover is not null))[1] as cover
from labelled
group by public.slugify(label);

revoke all on public.product_brands from anon, authenticated;
grant select on public.product_brands to service_role;

-- Starting selection; the admin adds and removes brands from there.
insert into public.brands (slug, name)
select public.slugify(v.name), v.name
from (values
  ('A-Derma'), ('Anua'), ('Avène'), ('Beauty of Joseon'), ('Bioderma'), ('Caudalie'),
  ('CeraVe'), ('Cetaphil'), ('Clarins'), ('COSRX'), ('Ducray'), ('Erborian'),
  ('Eucerin'), ('Filorga'), ('Garnier'), ('ISDIN'), ('Kérastase'), ('Klorane'),
  ('La Roche Posay'), ('Laneige'), ('Lierac'), ('L''Oréal Paris'), ('Maybelline'), ('Mustela'),
  ('Neutrogena'), ('Noreva'), ('Nuxe'), ('SVR'), ('The Ordinary'), ('Uriage'),
  ('Vichy'), ('Weleda')
) as v(name)
where exists (select 1 from public.product_brands pb where pb.slug = public.slugify(v.name))
on conflict (slug) do nothing;
