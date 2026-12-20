-- Englishbek only. Safe, isolated schema. No user data is imported from Deutschbek.
-- Publishable (browser) keys + authenticated JWT; server-calculated rewards.
create schema if not exists englishbek_private;
revoke all on schema englishbek_private from public, anon, authenticated;
grant usage on schema englishbek_private to authenticated;

create table public.eb_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 50),
  plan text not null default 'free' check(plan in ('free','pro','plus')),
  tokens integer not null default 0 check(tokens >= 0),
  gems integer not null default 0 check(gems >= 0),
  total_seconds bigint not null default 0 check(total_seconds >= 0),
  streak integer not null default 0 check(streak >= 0),
  last_study_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.eb_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id integer not null,
  section text not null check(section in ('grammar','vocab','listening','final')),
  best_score integer not null check(best_score >= 0),
  attempts integer not null default 1,
  updated_at timestamptz not null default now(),
  primary key(user_id,lesson_id,section)
);
create table public.eb_days (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  seconds integer not null default 0 check(seconds between 0 and 86400),
  primary key(user_id,day)
);
create table public.eb_messages (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  sender text not null check(sender in ('learner','admin')),
  body text not null check(char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index eb_messages_user_date_idx on public.eb_messages(user_id,created_at);
create table englishbek_private.quiz_keys (
  lesson_id integer not null,
  section text not null check(section in ('grammar','vocab','listening','final')),
  keys integer[] not null check(cardinality(keys)>0),
  primary key(lesson_id,section)
);
create table englishbek_private.attempts (
  user_id uuid not null references auth.users(id) on delete cascade,
  run_id uuid not null, lesson_id integer not null, section text not null,
  score integer not null, reward integer not null, tokens integer not null,
  created_at timestamptz not null default now(),
  primary key(user_id,run_id)
);
alter table public.eb_profiles enable row level security;
alter table public.eb_progress enable row level security;
alter table public.eb_days enable row level security;
alter table public.eb_messages enable row level security;
alter table englishbek_private.quiz_keys enable row level security;
alter table englishbek_private.attempts enable row level security;

-- Only deliberately public scoreboard fields are readable by signed-in users.
revoke all on public.eb_profiles, public.eb_progress, public.eb_days, public.eb_messages from anon, authenticated, public;
grant select (user_id,display_name,plan,tokens,gems,streak,total_seconds) on public.eb_profiles to authenticated;
grant select on public.eb_progress, public.eb_days,public.eb_messages to authenticated;
grant insert(user_id,sender,body) on public.eb_messages to authenticated;
grant usage,select on sequence public.eb_messages_id_seq to authenticated;
revoke all on all tables in schema englishbek_private from public, anon, authenticated;
create policy eb_scoreboard_read on public.eb_profiles for select to authenticated using (coalesce((select auth.jwt()->>'is_anonymous'),'false')='false');
create policy eb_own_progress on public.eb_progress for select to authenticated using ((select auth.uid())=user_id);
create policy eb_own_days on public.eb_days for select to authenticated using ((select auth.uid())=user_id);
create policy eb_read_chat on public.eb_messages for select to authenticated using ((select auth.uid())=user_id or (select auth.jwt()->'app_metadata'->>'role')='admin');
create policy eb_send_chat on public.eb_messages for insert to authenticated with check (
    ((select auth.uid())=user_id and sender='learner') or
    ((select auth.jwt()->'app_metadata'->>'role')='admin' and sender='admin')
);

-- All privileged logic is in a non-API schema, uses an explicit authenticated ID,
-- and never trusts browser-provided scores, balances, or administrator flags.
create function englishbek_private.require_uid() returns uuid
language plpgsql stable security invoker set search_path='' as $$
declare u uuid := auth.uid();
begin
  if u is null or coalesce(auth.jwt()->>'is_anonymous','false')='true' then raise exception 'Kirish kerak'; end if;
  return u;
end;
$$;
create function englishbek_private.init_profile(p_name text default null) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=englishbek_private.require_uid(); nm text; r public.eb_profiles;
begin
  nm := left(trim(coalesce(nullif(p_name,''),nullif(auth.jwt()->'user_metadata'->>'name',''),'O‘quvchi')),50);
  if nm='' then nm:='O‘quvchi'; end if;
  insert into public.eb_profiles(user_id,display_name) values(u,nm)
  on conflict(user_id) do nothing;
  if p_name is not null and trim(p_name)<>'' then
    update public.eb_profiles set display_name=nm where user_id=u;
  end if;
  select * into r from public.eb_profiles where user_id=u;
  return jsonb_build_object('user_id',r.user_id,'display_name',r.display_name,'plan',r.plan,'tokens',r.tokens,'gems',r.gems,'streak',r.streak,'total_seconds',r.total_seconds);
end;
$$;
create function englishbek_private.submit_quiz(p_lesson integer,p_section text,p_answers integer[],p_run uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=englishbek_private.require_uid(); k integer[]; n integer; c integer; reward integer; bal integer; old englishbek_private.attempts;
begin
  perform englishbek_private.init_profile(null);
  select tokens into bal from public.eb_profiles where user_id=u for update;
  select * into old from englishbek_private.attempts where user_id=u and run_id=p_run;
  if found then return jsonb_build_object('score',old.score,'reward',old.reward,'tokens',bal); end if;
  select keys into k from englishbek_private.quiz_keys where lesson_id=p_lesson and section=p_section;
  n:=cardinality(k);
  if n is null or p_answers is null or cardinality(p_answers)<>n or p_run is null then raise exception 'Test ma’lumotlari noto‘g‘ri'; end if;
  if exists(select 1 from unnest(p_answers) a where a is null or a<0 or a>2) then raise exception 'Javob noto‘g‘ri'; end if;
  select count(*) into c from generate_subscripts(k,1) as i where k[i]=p_answers[i];
  reward:=c*(case when p_section='final' then 3 else 1 end)-(n-c);
  reward:=greatest(-bal,reward);
  bal:=bal+reward;
  update public.eb_profiles set tokens=bal where user_id=u;
  insert into englishbek_private.attempts(user_id,run_id,lesson_id,section,score,reward,tokens) values(u,p_run,p_lesson,p_section,c,reward,bal);
  insert into public.eb_progress(user_id,lesson_id,section,best_score) values(u,p_lesson,p_section,c)
  on conflict(user_id,lesson_id,section) do update set best_score=greatest(public.eb_progress.best_score,excluded.best_score),attempts=public.eb_progress.attempts+1,updated_at=now();
  return jsonb_build_object('score',c,'reward',reward,'tokens',bal);
end;
$$;
create function englishbek_private.exchange_tokens() returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=englishbek_private.require_uid(); r public.eb_profiles;
begin
  perform englishbek_private.init_profile(null);
  update public.eb_profiles set tokens=tokens-10,gems=gems+1 where user_id=u and tokens>=10 returning * into r;
  if not found then raise exception 'Kamida 10 token kerak'; end if;
  return jsonb_build_object('tokens',r.tokens,'gems',r.gems);
end;
$$;
create function englishbek_private.record_study(p_seconds integer) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=englishbek_private.require_uid(); t date:=(now() at time zone 'Asia/Tashkent')::date; r public.eb_profiles; sec integer; day_sec integer; d date; st integer:=0;
begin
  perform englishbek_private.init_profile(null);
  select * into r from public.eb_profiles where user_id=u for update;
  sec:=least(greatest(coalesce(p_seconds,0),0),30);
  if r.last_study_at is not null then sec:=least(sec,greatest(0,floor(extract(epoch from now()-r.last_study_at))::integer)); end if;
  insert into public.eb_days(user_id,day,seconds) values(u,t,sec)
  on conflict(user_id,day) do update set seconds=least(86400,public.eb_days.seconds+sec)
  returning seconds into day_sec;
  d:=case when day_sec>=300 then t else t-1 end;
  while exists(select 1 from public.eb_days where user_id=u and day=d and seconds>=300) loop st:=st+1; d:=d-1; end loop;
  update public.eb_profiles set total_seconds=total_seconds+sec,streak=st,last_study_at=now() where user_id=u returning * into r;
  return jsonb_build_object('day',t,'seconds',day_sec,'streak',st,'total_seconds',r.total_seconds);
end;
$$;
create function englishbek_private.admin_plan(p_user uuid,p_plan text) returns boolean
language plpgsql security definer set search_path='' as $$
begin
  perform englishbek_private.require_uid();
  if coalesce(auth.jwt()->'app_metadata'->>'role','')<>'admin' then raise exception 'Admin ruxsati kerak'; end if;
  if p_plan not in ('free','pro','plus') then raise exception 'Tarif noto‘g‘ri'; end if;
  update public.eb_profiles set plan=p_plan where user_id=p_user;
  return found;
end;
$$;

revoke all on all functions in schema englishbek_private from public,anon,authenticated;
grant execute on function englishbek_private.require_uid(),englishbek_private.init_profile(text),englishbek_private.submit_quiz(integer,text,integer[],uuid),englishbek_private.exchange_tokens(),englishbek_private.record_study(integer),englishbek_private.admin_plan(uuid,text) to authenticated;

-- Narrow, SECURITY INVOKER Data API wrappers, with no anonymous execution.
create function public.eb_init(p_name text default null) returns jsonb language sql security invoker set search_path='' as $$select englishbek_private.init_profile(p_name)$$;
create function public.eb_submit(p_lesson integer,p_section text,p_answers integer[],p_run uuid) returns jsonb language sql security invoker set search_path='' as $$select englishbek_private.submit_quiz(p_lesson,p_section,p_answers,p_run)$$;
create function public.eb_exchange() returns jsonb language sql security invoker set search_path='' as $$select englishbek_private.exchange_tokens()$$;
create function public.eb_study(p_seconds integer) returns jsonb language sql security invoker set search_path='' as $$select englishbek_private.record_study(p_seconds)$$;
create function public.eb_admin_plan(p_user uuid,p_plan text) returns boolean language sql security invoker set search_path='' as $$select englishbek_private.admin_plan(p_user,p_plan)$$;
revoke all on function public.eb_init(text),public.eb_submit(integer,text,integer[],uuid),public.eb_exchange(),public.eb_study(integer),public.eb_admin_plan(uuid,text) from public,anon,authenticated;
grant execute on function public.eb_init(text),public.eb_submit(integer,text,integer[],uuid),public.eb_exchange(),public.eb_study(integer),public.eb_admin_plan(uuid,text) to authenticated;

insert into englishbek_private.quiz_keys(lesson_id,section,keys) values
(1,'grammar',array[0,1,2,1,0]),
(1,'vocab',array[1,0,1,1,1,1]),
(1,'listening',array[1,1,0,1]),
(1,'final',array[0,1,2,1,0,1,0,1,1,1,1,1,1,0,1]),
(2,'grammar',array[0,2,1,0,2]),
(2,'vocab',array[2,1,1,0,0,0]),
(2,'listening',array[1,2,2,1,0]),
(2,'final',array[0,2,1,0,2,2,1,1,0,0,0,1,2,2,1,0]),
(3,'grammar',array[1,1,2,0,1]),
(3,'vocab',array[0,1,1,0,2,1]),
(3,'listening',array[2,0,0,2]),
(3,'final',array[1,1,2,0,1,0,1,1,0,2,1,2,0,0,2]),
(4,'grammar',array[1,2,0,1,2]),
(4,'vocab',array[2,2,0,0,2,0]),
(4,'listening',array[2,2,1,0]),
(4,'final',array[1,2,0,1,2,2,2,0,0,2,0,2,2,1,0]),
(5,'grammar',array[1,1]),
(5,'vocab',array[0,1,2,1,2,2]),
(5,'listening',array[2,2,2]),
(5,'final',array[1,1,0,1,2,1,2,2,2,2,2]),
(6,'grammar',array[1,0]),
(6,'vocab',array[0,2,2,0,2,0]),
(6,'listening',array[0,2,1]),
(6,'final',array[1,0,0,2,2,0,2,0,0,2,1]),
(7,'grammar',array[0,1]),
(7,'vocab',array[1,1,2,2,2,0]),
(7,'listening',array[2,2,2]),
(7,'final',array[0,1,1,1,2,2,2,0,2,2,2]),
(8,'grammar',array[1,2]),
(8,'vocab',array[1,2,1,0,1,2]),
(8,'listening',array[1,2,1]),
(8,'final',array[1,2,1,2,1,0,1,2,1,2,1]),
(9,'grammar',array[1,2]),
(9,'vocab',array[1,0,1,0,2,2]),
(9,'listening',array[1,2,0]),
(9,'final',array[1,2,1,0,1,0,2,2,1,2,0]),
(10,'grammar',array[1,1]),
(10,'vocab',array[0,2,1,1,2,0]),
(10,'listening',array[1,2,0]),
(10,'final',array[1,1,0,2,1,1,2,0,1,2,0]),
(11,'grammar',array[2,0]),
(11,'vocab',array[1,1,1,0,1,2]),
(11,'listening',array[1,1,1]),
(11,'final',array[2,0,1,1,1,0,1,2,1,1,1]),
(12,'grammar',array[0,1]),
(12,'vocab',array[0,2,0,1,0,2]),
(12,'listening',array[0,2,0]),
(12,'final',array[0,1,0,2,0,1,0,2,0,2,0]),
(13,'grammar',array[1,2]),
(13,'vocab',array[1,2,1,1,1,0]),
(13,'listening',array[1,0,1]),
(13,'final',array[1,2,1,2,1,1,1,0,1,0,1]),
(14,'grammar',array[0,2]),
(14,'vocab',array[0,0,0,1,0,2]),
(14,'listening',array[1,2,0]),
(14,'final',array[0,2,0,0,0,1,0,2,1,2,0]),
(15,'grammar',array[1,0]),
(15,'vocab',array[1,2,2,0,0,0]),
(15,'listening',array[0,0,0]),
(15,'final',array[1,0,1,2,2,0,0,0,0,0,0]),
(16,'grammar',array[2,1]),
(16,'vocab',array[0,1,2,0,2,2]),
(16,'listening',array[0,0,0]),
(16,'final',array[2,1,0,1,2,0,2,2,0,0,0]),
(17,'grammar',array[0,1]),
(17,'vocab',array[0,0,2,0,1,2]),
(17,'listening',array[1,2,0]),
(17,'final',array[0,1,0,0,2,0,1,2,1,2,0]),
(18,'grammar',array[1,0]),
(18,'vocab',array[0,2,0,2,1,2]),
(18,'listening',array[0,1,2]),
(18,'final',array[1,0,0,2,0,2,1,2,0,1,2]),
(19,'grammar',array[1,2]),
(19,'vocab',array[1,0,0,0,0,2]),
(19,'listening',array[1,2,0]),
(19,'final',array[1,2,1,0,0,0,0,2,1,2,0]),
(20,'grammar',array[1,1]),
(20,'vocab',array[1,2,2,0,2,1]),
(20,'listening',array[2,2,0]),
(20,'final',array[1,1,1,2,2,0,2,1,2,2,0]),
(21,'grammar',array[0,1]),
(21,'vocab',array[0,2,1,0,2,0]),
(21,'listening',array[0,2,2]),
(21,'final',array[0,1,0,2,1,0,2,0,0,2,2]),
(22,'grammar',array[1,1]),
(22,'vocab',array[2,0,1,0,0,2]),
(22,'listening',array[0,2,0]),
(22,'final',array[1,1,2,0,1,0,0,2,0,2,0]),
(23,'grammar',array[2,0]),
(23,'vocab',array[2,0,0,0,2,0]),
(23,'listening',array[2,1,0]),
(23,'final',array[2,0,2,0,0,0,2,0,2,1,0]),
(24,'grammar',array[1,0]),
(24,'vocab',array[2,1,1,1,0,2]),
(24,'listening',array[1,2,1]),
(24,'final',array[1,0,2,1,1,1,0,2,1,2,1]),
(25,'grammar',array[1,1]),
(25,'vocab',array[2,1,2,0,0,1]),
(25,'listening',array[1,2,1]),
(25,'final',array[1,1,2,1,2,0,0,1,1,2,1]),
(26,'grammar',array[1,0]),
(26,'vocab',array[1,2,0,1,2,2]),
(26,'listening',array[1,0,1]),
(26,'final',array[1,0,1,2,0,1,2,2,1,0,1]),
(27,'grammar',array[2,0]),
(27,'vocab',array[1,0,1,1,0,0]),
(27,'listening',array[0,0,2]),
(27,'final',array[2,0,1,0,1,1,0,0,0,0,2]),
(28,'grammar',array[1,1]),
(28,'vocab',array[1,0,2,2,1,0]),
(28,'listening',array[0,2,0]),
(28,'final',array[1,1,1,0,2,2,1,0,0,2,0]),
(29,'grammar',array[0,1]),
(29,'vocab',array[0,0,2,2,1,2]),
(29,'listening',array[0,1,1]),
(29,'final',array[0,1,0,0,2,2,1,2,0,1,1]),
(30,'grammar',array[1,2]),
(30,'vocab',array[1,1,1,2,2,1]),
(30,'listening',array[1,0,0]),
(30,'final',array[1,2,1,1,1,2,2,1,1,0,0]),
(31,'grammar',array[1,1]),
(31,'vocab',array[2,2,1,1,0,2]),
(31,'listening',array[0,0,2]),
(31,'final',array[1,1,2,2,1,1,0,2,0,0,2]),
(32,'grammar',array[1,0]),
(32,'vocab',array[2,2,0,1,1,1]),
(32,'listening',array[1,1,1]),
(32,'final',array[1,0,2,2,0,1,1,1,1,1,1]),
(33,'grammar',array[1,2]),
(33,'vocab',array[1,1,0,1,0,0]),
(33,'listening',array[2,2,2]),
(33,'final',array[1,2,1,1,0,1,0,0,2,2,2]),
(34,'grammar',array[1,1]),
(34,'vocab',array[1,0,0,2,2,1]),
(34,'listening',array[0,1,1]),
(34,'final',array[1,1,1,0,0,2,2,1,0,1,1]),
(35,'grammar',array[1,0]),
(35,'vocab',array[2,0,0,1,2,0]),
(35,'listening',array[2,1,1]),
(35,'final',array[1,0,2,0,0,1,2,0,2,1,1]),
(36,'grammar',array[1,1]),
(36,'vocab',array[2,1,0,1,0,2]),
(36,'listening',array[0,2,2]),
(36,'final',array[1,1,2,1,0,1,0,2,0,2,2]),
(37,'grammar',array[1,1]),
(37,'vocab',array[1,1,0,2,0,0]),
(37,'listening',array[0,2,2]),
(37,'final',array[1,1,1,1,0,2,0,0,0,2,2]),
(38,'grammar',array[0,1]),
(38,'vocab',array[1,0,1,0,0,0]),
(38,'listening',array[1,1,2]),
(38,'final',array[0,1,1,0,1,0,0,0,1,1,2]),
(39,'grammar',array[1,0]),
(39,'vocab',array[1,1,1,1,2,2]),
(39,'listening',array[1,0,1]),
(39,'final',array[1,0,1,1,1,1,2,2,1,0,1]),
(40,'grammar',array[0,1]),
(40,'vocab',array[2,0,1,0,0,1]),
(40,'listening',array[2,1,0]),
(40,'final',array[0,1,2,0,1,0,0,1,2,1,0]);
