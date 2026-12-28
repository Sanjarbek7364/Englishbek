-- Preserve the best score and longest daily study time across old and new clients.
create function englishbek_private.merge_course_history()
returns trigger language plpgsql set search_path='' as $$
begin
 if jsonb_typeof(new.scores)<>'object' or jsonb_typeof(new.days)<>'object' then
  raise exception 'Expected course history objects';
 end if;
 if new.scores is distinct from old.scores then
  select new.scores || coalesce(jsonb_object_agg(k,v),'{}'::jsonb) into new.scores
  from jsonb_each(old.scores) as e(k,v)
  where not (new.scores ? k) or (jsonb_typeof(v)='number' and
    (jsonb_typeof(new.scores->k)<>'number' or v > (new.scores->k)));
 end if;
 if new.days is distinct from old.days then
  select new.days || coalesce(jsonb_object_agg(k,v),'{}'::jsonb) into new.days
  from jsonb_each(old.days) as e(k,v)
  where not (new.days ? k) or (jsonb_typeof(v)='number' and
    (jsonb_typeof(new.days->k)<>'number' or v > (new.days->k)));
 end if;
 return new;
end$$;
revoke execute on function englishbek_private.merge_course_history() from public,authenticated,anon;
create trigger keep_course_history before update of scores,days on public.englishbek_accounts
for each row execute function englishbek_private.merge_course_history();
