-- Unicorn System Solutions — Optional Cloud Database Schema (Supabase PostgreSQL)
-- Run this once inside your Supabase Dashboard -> SQL Editor -> New Query -> Run.
-- After running, open the app -> Data & sync -> paste your Project URL + Anon Key and sign up.

create table if not exists public.unicorn_records (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  collection text not null check (
    collection in ('jobs', 'quotations', 'finance', 'stock', 'workers', 'travel', 'followups')
  ),
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index if not exists idx_unicorn_records_user_updated
  on public.unicorn_records (user_id, updated_at desc);

create index if not exists idx_unicorn_records_user_collection
  on public.unicorn_records (user_id, collection);

-- Security: strict Row Level Security so only the signed-in owner sees or edits their data
alter table public.unicorn_records enable row level security;

drop policy if exists "Users read own records" on public.unicorn_records;
create policy "Users read own records"
  on public.unicorn_records for select
  using (auth.uid() = user_id);

drop policy if exists "Users insert own records" on public.unicorn_records;
create policy "Users insert own records"
  on public.unicorn_records for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users update own records" on public.unicorn_records;
create policy "Users update own records"
  on public.unicorn_records for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users delete own records" on public.unicorn_records;
create policy "Users delete own records"
  on public.unicorn_records for delete
  using (auth.uid() = user_id);
