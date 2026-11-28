begin;
insert into public.heroes(game_id,name,element,class,rarity,source,is_active)
select 'celestia:'||md5(lower(v.name)),v.name,v.element,v.role,5,'Epic7Tools',true
from (values ('Bunny Girl Mafia Yufine','Ice','Knight'),('Bunny Girl Maid Cecilia','Earth','Soul Weaver')) v(name,element,role)
where not exists(select 1 from public.heroes h where lower(trim(h.name))=lower(v.name))
on conflict(game_id) do nothing;
commit;
