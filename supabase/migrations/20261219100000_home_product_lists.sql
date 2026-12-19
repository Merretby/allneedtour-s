-- Admin-managed "Best-sellers" and "Bonnes affaires" products on the home
-- page. Additive: "Nos recommandations beauté" keeps its own table.

create table if not exists public.home_product_picks (
  list text not null check (list in ('bestsellers', 'deals')),
  product_id uuid not null references public.products(id) on delete cascade,
  position integer not null,
  created_at timestamptz not null default now(),
  primary key (list, product_id)
);

create index if not exists idx_home_product_picks_list_position
  on public.home_product_picks(list, position);

-- RLS: backend uses the service role (bypasses RLS).
alter table public.home_product_picks enable row level security;
