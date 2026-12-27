begin;
insert into auth.users(id) values ('11111111-0000-4000-8000-123456789012'),('22222222-0000-4000-8000-123456789012');
set local role authenticated;
set local request.jwt.claims='{"sub":"11111111-0000-4000-8000-123456789012","role":"authenticated"}';
do $$begin
 if public.eb_mobile(1,array[0,1,0,0,2])->>'reward'<>'10' or public.eb_mobile(1,array[0,1,0,0,2])->>'reward'<>'0' then raise exception 'reward';end if;
 insert into public.englishbek_accounts(tokens,gems) values(999,999);
 update public.englishbek_accounts set tokens=1000;
 if exists(select from public.englishbek_accounts where tokens<>10 or gems<>0) then raise exception 'balance';end if;
 perform public.eb_exchange();
 perform public.eb_study(5);
end$$;
set local request.jwt.claims='{"sub":"22222222-0000-4000-8000-123456789012","role":"authenticated"}';
do $$begin
 if exists(select from public.eb_profiles) or exists(select from public.eb_days) or exists(select from public.englishbek_accounts) or exists(select from public.eb_admin_list()) or (select count(*) from public.eb_board())<>1 then raise exception 'privacy';end if;
 begin perform public.eb_admin_plan(auth.uid(),'pro');raise exception 'unexpected';exception when others then if sqlerrm='unexpected' then raise;end if;end;
end$$;
do $$begin
 begin perform public.eb_close_account('DELETE');raise exception 'unexpected';exception when others then if sqlerrm='unexpected' then raise;end if;end;
end$$;
select set_config('request.jwt.claims',json_build_object('sub','22222222-0000-4000-8000-123456789012','role','authenticated','amr',json_build_array(json_build_object('method','password','timestamp',extract(epoch from now())::bigint)))::text,true);
select public.eb_init('Demo');
select public.eb_close_account('DELETE');
reset role;
do $$begin
 if exists(select from auth.users where id='22222222-0000-4000-8000-123456789012') then raise exception 'close failed';end if;
end$$;
rollback;
