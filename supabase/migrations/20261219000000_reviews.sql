-- Customer reviews shown in "Avis clients" on the home page.
-- One review per customer; a new or edited review waits for the admin's
-- approval before it is shown. Additive: no existing table is changed.

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  comment text not null check (char_length(comment) between 10 and 600),
  approved boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_reviews_approved_created
  on public.reviews(approved, created_at desc);

-- RLS: backend uses the service role (bypasses RLS); no public access.
alter table public.reviews enable row level security;
