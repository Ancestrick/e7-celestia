begin;
-- Source: https://epic7tools.dev/heroes/bunny-girl-mafia-yufine/
insert into public.heroes(game_id,name,element,class,rarity,source,is_active)
select 'celestia:bunny-girl-mafia-yufine','Bunny Girl Mafia Yufine','Ice','Knight',5,'Epic7Tools',true
where not exists (select 1 from public.heroes where lower(trim(name))='bunny girl mafia yufine')
on conflict(game_id) do nothing;
commit;
