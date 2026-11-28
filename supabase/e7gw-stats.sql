begin;
create table if not exists public.e7gw_defense_stats (
 team_key text primary key,
 heroes text[] not null check (cardinality(heroes)=3),
 source_url text not null,
 report_label text,
 defense_battles bigint check (defense_battles>=0),
 defense_wins bigint check (defense_wins>=0),
 defense_losses bigint check (defense_losses>=0),
 hold_rate numeric check (hold_rate between 0 and 100),
 solution_battles bigint check (solution_battles>=0),
 solution_count integer check (solution_count>=0),
 imported_at timestamptz not null default now(),
 check (defense_wins + defense_losses <= defense_battles)
);
create table if not exists public.e7gw_attack_stats (
 defense_key text not null references public.e7gw_defense_stats(team_key) on delete cascade,
 attack_key text not null,
 heroes text[] not null check (cardinality(heroes)=3),
 battles bigint not null check (battles>0),
 wins bigint not null check (wins>=0),
 losses bigint not null check (losses>=0),
 win_rate numeric not null check (win_rate between 0 and 100),
 report_label text,
 imported_at timestamptz not null default now(),
 primary key (defense_key,attack_key),
 check (wins+losses<=battles)
);
alter table public.e7gw_defense_stats enable row level security;
alter table public.e7gw_attack_stats enable row level security;
drop policy if exists e7gw_defenses_read on public.e7gw_defense_stats;
create policy e7gw_defenses_read on public.e7gw_defense_stats for select to anon, authenticated using (true);
drop policy if exists e7gw_attacks_read on public.e7gw_attack_stats;
create policy e7gw_attacks_read on public.e7gw_attack_stats for select to anon, authenticated using (true);
revoke all on public.e7gw_defense_stats, public.e7gw_attack_stats from anon, authenticated;
grant select on public.e7gw_defense_stats, public.e7gw_attack_stats to anon, authenticated;
grant select, insert, update, delete on public.e7gw_defense_stats, public.e7gw_attack_stats to service_role;
commit;
