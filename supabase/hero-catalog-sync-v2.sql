begin;
create or replace function public.merge_hero_catalog(p_source text,p_rows jsonb)
returns integer language plpgsql security invoker set search_path=public as $$
declare r record; existing uuid; n integer:=0;
begin
 if not exists(select 1 from data_sources where id=p_source and authorized and enabled) then raise exception 'Source not enabled'; end if;
 if jsonb_typeof(p_rows) is distinct from 'array' or coalesce(jsonb_array_length(p_rows),0)=0 then raise exception 'Empty catalog'; end if;
 lock table heroes in share row exclusive mode;
 for r in select * from jsonb_to_recordset(p_rows) as x(name text,element text,role text,stars integer,portrait_url text) loop
  if coalesce(trim(r.name),'')='' or coalesce(r.element,'') not in ('Fire','Ice','Earth','Light','Dark') or coalesce(r.role,'') not in ('Warrior','Knight','Thief','Ranger','Mage','Soul Weaver') or r.stars is null or r.stars not between 1 and 5 then raise exception 'Invalid hero'; end if;
  if r.portrait_url is not null and r.portrait_url !~ '^https://epic7tools(\.dev|-static\.pages\.dev)/' then raise exception 'Invalid portrait URL'; end if;
  select id into existing from heroes where lower(trim(name))=lower(trim(r.name)) order by id limit 1;
  if existing is null then
   insert into heroes(game_id,name,element,class,rarity,source,is_active,portrait_url) values('celestia:'||md5(lower(trim(r.name))),trim(r.name),r.element,r.role,r.stars,p_source,true,r.portrait_url);
  else
   update heroes set element=r.element,class=r.role,rarity=r.stars,is_active=true,portrait_url=coalesce(r.portrait_url,portrait_url),updated_at=now() where id=existing;
  end if;
  n:=n+1;
 end loop;
 return n;
end $$;
revoke all on function public.merge_hero_catalog(text,jsonb) from public,anon,authenticated;
grant execute on function public.merge_hero_catalog(text,jsonb) to service_role;
commit;
