begin;
create table if not exists public.data_sources (
 id text primary key,
 name text not null,
 homepage text not null,
 category text not null,
 authorized boolean not null default false,
 enabled boolean not null default false,
 last_attempt_at timestamptz,
 last_success_at timestamptz,
 check (not enabled or authorized)
);
insert into public.data_sources(id,name,homepage,category) values
 ('e7gw','E7GW','https://e7gw.xyz/','guild_war'),
 ('epic7coach','Epic7Coach','https://epic7coach.com/','guild_war'),
 ('epic7tools','Epic7Tools','https://epic7tools.dev/','guides_catalog'),
 ('epichelper','Epic Helper','https://www.epic7helper.com/','guides'),
 ('excoff','Excoff E7','https://excoffe7.com/','guides'),
 ('sidekick','E7 Sidekick','https://github.com/tsukiyakii4uu/e7-e7-sidekick-resources','catalog'),
 ('stove','STOVE','https://page.onstove.com/epicseven/global','official')
 on conflict (id) do nothing;
create table if not exists public.source_reports (
 id uuid primary key default gen_random_uuid(),
 source_id text not null references public.data_sources(id),
 external_key text not null,
 source_url text not null,
 report_label text,
 published_at timestamptz,
 imported_at timestamptz not null default now(),
 dataset_origin text,
 unique(source_id,external_key)
);
create table if not exists public.source_team_stats (
 report_id uuid not null references public.source_reports(id) on delete cascade,
 defense_key text not null,
 defense_heroes text[] not null check(cardinality(defense_heroes)=3),
 attack_key text not null default '',
 attack_heroes text[],
 metric_kind text not null check(metric_kind in ('defense','attack','solution_summary')),
 battles bigint check(battles>=0),
 wins bigint check(wins>=0),
 losses bigint check(losses>=0),
 rate numeric check(rate between 0 and 100),
 solution_count integer check(solution_count>=0),
 primary key(report_id,defense_key,metric_kind,attack_key),
 check(wins+losses<=battles),
 check((metric_kind='attack' and attack_key<>'' and attack_heroes is not null and cardinality(attack_heroes)=3) or (metric_kind<>'attack' and attack_key='' and attack_heroes is null))
);
create table if not exists public.source_refresh_runs (
 id uuid primary key default gen_random_uuid(),
 source_id text not null references public.data_sources(id),
 started_at timestamptz not null default now(),
 finished_at timestamptz,
 status text not null check(status in ('running','success','failed','skipped')),
 records_imported integer check(records_imported>=0),
 detail text
);
alter table public.data_sources enable row level security;
alter table public.source_reports enable row level security;
alter table public.source_team_stats enable row level security;
alter table public.source_refresh_runs enable row level security;
drop policy if exists sources_read on public.data_sources;
create policy sources_read on public.data_sources for select to anon,authenticated using(true);
drop policy if exists reports_read on public.source_reports;
create policy reports_read on public.source_reports for select to anon,authenticated using(true);
drop policy if exists team_stats_read on public.source_team_stats;
create policy team_stats_read on public.source_team_stats for select to anon,authenticated using(true);
revoke all on public.data_sources,public.source_reports,public.source_team_stats,public.source_refresh_runs from anon,authenticated;
grant select on public.data_sources,public.source_reports,public.source_team_stats to anon,authenticated;
grant select,insert,update,delete on public.data_sources,public.source_reports,public.source_team_stats,public.source_refresh_runs to service_role;
commit;
