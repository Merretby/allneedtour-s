-- The admin can hide a brand from the shop without deleting it, and rename it.
alter table public.brands add column if not exists visible boolean not null default true;

-- Renames a brand and the brand written on its products, in one transaction:
-- products belong to a brand by name, so both must change together.
create or replace function public.rename_brand(p_id uuid, p_name text)
returns setof public.brands
language plpgsql
set search_path = ''
as $$
declare
  current_slug text;
  new_slug text := public.slugify(p_name);
  old_spellings text[];
begin
  select slug into current_slug from public.brands where id = p_id for update;
  if not found then
    return;
  end if;

  -- Taking another brand's name would merge the two collections for good.
  if new_slug <> current_slug and (
    exists (select 1 from public.brands where slug = new_slug)
    or exists (select 1 from public.product_brands where slug = new_slug)
  ) then
    raise exception 'brand name already used' using errcode = 'unique_violation';
  end if;

  -- Read once, before the update: the view scans every product.
  select spellings into old_spellings from public.product_brands where slug = current_slug;

  update public.products
  set brand = p_name
  where brand = any (old_spellings) and brand <> p_name;

  return query
    update public.brands set name = p_name, slug = new_slug where id = p_id returning *;
end;
$$;

revoke all on function public.rename_brand(uuid, text) from public, anon, authenticated;
grant execute on function public.rename_brand(uuid, text) to service_role;

-- A brand's page filters products by brand.
create index if not exists idx_products_brand on public.products(brand);
