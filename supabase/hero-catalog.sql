-- Run in Supabase SQL Editor after importing a validated JSON payload.
-- Source: https://github.com/tsukiyakii4uu/e7-e7-sidekick-resources
alter table public.heroes add column if not exists rarity integer check (rarity between 1 and 5);
alter table public.heroes add column if not exists source text;
create or replace function public.import_hero_catalog(payload jsonb)
returns integer language plpgsql security invoker set search_path = public as $$
declare n integer;
begin
  if jsonb_typeof(payload) is distinct from 'array' or jsonb_array_length(payload) = 0 then
    raise exception 'Expected nonempty hero array';
  end if;
  if exists (select 1 from jsonb_array_elements(payload) h where
    coalesce(trim(h->>'key'),'') = '' or coalesce(trim(h->>'name'),'') = ''
    or coalesce(h->>'element','') not in ('Fire','Ice','Earth','Light','Dark')
    or coalesce(h->>'role','') not in ('Warrior','Knight','Thief','Ranger','Mage','Soul Weaver')
    or coalesce(h->>'stars','') !~ '^[1-5]$') then
    raise exception 'Invalid hero record';
  end if;
  insert into public.heroes(game_id,name,element,class,rarity,source,is_active,updated_at)
  select h->>'key',h->>'name',h->>'element',h->>'role',(h->>'stars')::integer,'E7 Sidekick',true,now()
  from jsonb_array_elements(payload) h where coalesce(h->>'expiredOn','') = ''
  on conflict(game_id) do update set name=excluded.name,element=excluded.element,class=excluded.class,rarity=excluded.rarity,source=excluded.source,is_active=true,updated_at=now();
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.import_hero_catalog(jsonb) from public, anon, authenticated;
grant execute on function public.import_hero_catalog(jsonb) to service_role;
