
create table public.englishbek_accounts (
 user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 display_name text not null default '' check (char_length(display_name)<=100),
 username text unique check(username ~ '^[a-z0-9_]{3,32}$'),
 level text check(level in ('A1','A2','B1','B2','C1','C2')),
 scores jsonb not null default '{}' check(jsonb_typeof(scores)='object'),
 days jsonb not null default '{}' check(jsonb_typeof(days)='object'),
 tokens integer not null default 0 check(tokens>=0),
 gems integer not null default 0 check(gems>=0),
 revision bigint not null default 1,
 updated_at timestamptz not null default now()
);
alter table public.englishbek_accounts enable row level security;
revoke all on public.englishbek_accounts from public,anon,authenticated;
grant select,insert(display_name,username,level,scores,days,tokens,gems),
update(display_name,username,level,scores,days,tokens,gems)
on public.englishbek_accounts to authenticated;
create policy own_account on public.englishbek_accounts for all to authenticated
using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create function englishbek_private.englishbek_revision() returns trigger language plpgsql
set search_path='' as $$
begin
 new.revision:=old.revision+1;
 new.updated_at:=now();
 return new;
end;
$$;
revoke execute on function englishbek_private.englishbek_revision() from public,anon,authenticated;
create trigger bump_revision before update on public.englishbek_accounts
for each row execute function englishbek_private.englishbek_revision();

