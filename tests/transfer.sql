begin;
insert into auth.users(id) values ('ca0605af-f70e-4bcd-9ab5-bc3f531e9556');
set local role authenticated;
set local request.jwt.claims='{"sub":"ca0605af-f70e-4bcd-9ab5-bc3f531e9556","role":"authenticated"}';
do $$
declare r public.englishbek_accounts;
begin
 perform public.eb_init('Demo');
 insert into public.englishbek_accounts(display_name,level,scores,days,tokens,gems)
 values('Demo','B1','{"1":5,"147":24}','{"2026-12-24":450}',999,40);
 update public.englishbek_accounts set scores='{"1":3,"2":5}',days='{"2026-12-24":20,"2026-12-25":300}' where user_id=auth.uid() returning * into strict r;
 if r.scores <> '{"1":5,"2":5,"147":24}'::jsonb or r.days <> '{"2026-12-24":450,"2026-12-25":300}'::jsonb or r.tokens<>0 or r.gems<>0 then raise exception 'transfer failed';end if;
 update public.englishbek_accounts set scores='{"147":25}',days='{}' where user_id=auth.uid() returning * into strict r;
 if r.scores->>'147'<>'25' or r.level<>'B1' or r.revision<>3 or r.days->>'2026-12-24' is distinct from '450' then raise exception 'improvement failed';end if;
end$$;
rollback;
