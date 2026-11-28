-- E7 Celestia initial schema (Supabase / PostgreSQL)
create extension if not exists pgcrypto;

create table if not exists public.heroes (
  id uuid primary key default gen_random_uuid(),
  game_id text unique not null,
  name text not null,
  element text,
  class text,
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.guild_war_defenses (
  id uuid primary key default gen_random_uuid(),
  slot_1 uuid references public.heroes(id),
  slot_2 uuid references public.heroes(id),
  slot_3 uuid references public.heroes(id),
  season text,
  source text not null default 'community',
  submitted_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  constraint defense_has_three_heroes check (slot_1 is not null and slot_2 is not null and slot_3 is not null)
);

create table if not exists public.guild_war_battles (
  id uuid primary key default gen_random_uuid(),
  defense_id uuid not null references public.guild_war_defenses(id) on delete cascade,
  attack_1 uuid not null references public.heroes(id),
  attack_2 uuid not null references public.heroes(id),
  attack_3 uuid not null references public.heroes(id),
  result text not null check (result in ('win','loss','draw')),
  season text,
  source text not null default 'community',
  submitted_by uuid references auth.users(id),
  verified boolean not null default false,
  played_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.user_rosters (
  user_id uuid not null references auth.users(id) on delete cascade,
  hero_id uuid not null references public.heroes(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, hero_id)
);

create index if not exists idx_defenses_created on public.guild_war_defenses(created_at desc);
create index if not exists idx_battles_defense_result on public.guild_war_battles(defense_id, result);
create index if not exists idx_battles_verified on public.guild_war_battles(verified, created_at desc);

alter table public.heroes enable row level security;
alter table public.guild_war_defenses enable row level security;
alter table public.guild_war_battles enable row level security;
alter table public.user_rosters enable row level security;

create policy "Heroes are readable by everyone" on public.heroes for select using (true);
create policy "Defenses are readable by everyone" on public.guild_war_defenses for select using (true);
create policy "Verified battle data is readable" on public.guild_war_battles for select using (verified = true or submitted_by = auth.uid());
create policy "Users manage their own roster" on public.user_rosters for all using (user_id = auth.uid()) with check (user_id = auth.uid());
