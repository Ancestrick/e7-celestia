-- E7 Celestia: persistent player roster entries
-- Run this in Supabase SQL Editor after the initial schema.
create table if not exists public.user_roster_entries (
  user_id uuid not null references auth.users(id) on delete cascade,
  hero_name text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, hero_name),
  constraint hero_name_not_blank check (length(trim(hero_name)) > 0)
);

alter table public.user_roster_entries enable row level security;

drop policy if exists "Users manage their own roster entries" on public.user_roster_entries;
create policy "Users manage their own roster entries"
on public.user_roster_entries
for all
using (user_id = auth.uid())
with check (user_id = auth.uid());

create index if not exists idx_roster_entries_user on public.user_roster_entries(user_id);
