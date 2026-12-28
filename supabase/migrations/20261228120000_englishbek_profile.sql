create table if not exists public.eb_review_items(
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 en text not null check(char_length(en) between 1 and 1024),
 uz text not null check(char_length(uz)<=2048),
 stage smallint not null check(stage between 0 and 4),
 due date not null,
 stamp bigint not null check(stamp>=0),
 primary key(user_id,en)
);
alter table public.eb_review_items enable row level security;
revoke all on public.eb_review_items from public,anon,authenticated;
grant select on public.eb_review_items to authenticated;
drop policy if exists own_review on public.eb_review_items;
create policy own_review on public.eb_review_items for select to authenticated using(user_id=(select auth.uid()));

create table if not exists englishbek_private.guest_claim(
 result_id uuid primary key,
 owner_id uuid references auth.users(id) on delete set null
);
alter table englishbek_private.guest_claim enable row level security;
revoke all on englishbek_private.guest_claim from public,anon,authenticated;

create or replace function public.eb_claim_guest(ids uuid[]) returns boolean
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();
begin
 if u is null or coalesce(cardinality(ids),0) not between 1 and 10000 then raise exception 'invalid claim'; end if;
 insert into englishbek_private.guest_claim(result_id,owner_id)
 select distinct i,u from unnest(ids) i order by i on conflict do nothing;
 if exists(select from englishbek_private.guest_claim where result_id=any(ids) and owner_id is distinct from u) then
  raise exception 'guest_taken';
 end if;
 return true;
end$$;

create or replace function public.eb_sync_review(changes jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();
begin
 if u is null or jsonb_array_length(changes)>10000 then raise exception 'invalid review'; end if;
 insert into public.eb_review_items as r(user_id,en,uz,stage,due,stamp)
 select u,x.en,x.uz,x.stage,x.due,x.stamp from jsonb_to_recordset(changes)
 x(en text,uz text,stage smallint,due date,stamp bigint) order by x.en
 on conflict(user_id,en) do update set uz=excluded.uz,stage=excluded.stage,due=excluded.due,stamp=excluded.stamp
 where excluded.stamp>r.stamp;
 return coalesce((select jsonb_agg(to_jsonb(t)-'user_id' order by due,en) from public.eb_review_items t where t.user_id=u and stage<4),'[]'::jsonb);
end$$;
revoke all on function public.eb_claim_guest(uuid[]),public.eb_sync_review(jsonb) from public,anon;
grant execute on function public.eb_claim_guest(uuid[]),public.eb_sync_review(jsonb) to authenticated;
