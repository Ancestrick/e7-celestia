begin;
create or replace function public.import_source_report(
 p_source text, p_external_key text, p_url text, p_label text,
 p_published_at timestamptz, p_origin text, p_rows jsonb
) returns integer language plpgsql security invoker set search_path=public as $$
declare rid uuid; n integer;
begin
 if not exists(select 1 from data_sources where id=p_source and authorized and enabled) then
   raise exception 'Source not authorized or enabled';
 end if;
 if jsonb_typeof(p_rows) is distinct from 'array' or coalesce(jsonb_array_length(p_rows),0)=0 then
   raise exception 'Empty or invalid report';
 end if;
 insert into source_reports(source_id,external_key,source_url,report_label,published_at,dataset_origin)
 values(p_source,p_external_key,p_url,p_label,p_published_at,p_origin)
 on conflict(source_id,external_key) do update set source_url=excluded.source_url,report_label=excluded.report_label,published_at=excluded.published_at,dataset_origin=excluded.dataset_origin,imported_at=now()
 returning id into rid;
 delete from source_team_stats where report_id=rid;
 insert into source_team_stats(report_id,defense_key,defense_heroes,attack_key,attack_heroes,metric_kind,battles,wins,losses,rate,solution_count)
 select rid,
 (select string_agg(lower(trim(h)), '|' order by lower(trim(h))) from unnest(r.defense_heroes) h),
 r.defense_heroes,
 coalesce((select string_agg(lower(trim(h)), '|' order by lower(trim(h))) from unnest(r.attack_heroes) h),''),
 r.attack_heroes,r.metric_kind,r.battles,r.wins,r.losses,r.rate,r.solution_count
 from jsonb_to_recordset(p_rows) as r(defense_heroes text[],attack_heroes text[],metric_kind text,battles bigint,wins bigint,losses bigint,rate numeric,solution_count integer)
 where (select count(distinct lower(trim(h))) from unnest(r.defense_heroes) h where trim(h)<>'')=3
 and (r.metric_kind<>'attack' or (select count(distinct lower(trim(h))) from unnest(r.attack_heroes) h where trim(h)<>'')=3);
 get diagnostics n=row_count;
 if n<>jsonb_array_length(p_rows) then raise exception 'Invalid team in report'; end if;
 update data_sources set last_success_at=now(),last_attempt_at=now() where id=p_source;
 return n;
end;
$$;
revoke all on function public.import_source_report(text,text,text,text,timestamptz,text,jsonb) from public,anon,authenticated;
grant execute on function public.import_source_report(text,text,text,text,timestamptz,text,jsonb) to service_role;
commit;
