begin;
insert into auth.users(id) values ('11111111-0000-4000-8000-123456789012'),('22222222-0000-4000-8000-123456789012');
set local role authenticated;
set local request.jwt.claims='{"sub":"11111111-0000-4000-8000-123456789012","role":"authenticated"}';

do $$begin
 perform public.eb_claim_guest(array['11111111-1000-4000-8000-123456789012'::uuid]);
 perform public.eb_sync_review('[{"en":"sample","uz":"namuna","stage":0,"due":"2026-12-29","stamp":1}]');
 if jsonb_array_length(public.eb_sync_review('[]'))<>1 then raise exception 'restore';end if;
end$$;
set local request.jwt.claims='{"sub":"22222222-0000-4000-8000-123456789012","role":"authenticated"}';
do $$begin
 if exists(select from public.eb_review_items) or public.eb_sync_review('[]')<>'[]'::jsonb then raise exception 'rls';end if;
 begin
 perform public.eb_claim_guest(array['11111111-1000-4000-8000-123456789012'::uuid]);
 raise exception 'duplicate';
 exception when others then if sqlerrm<>'guest_taken' then raise;end if;end;
end$$;
select true as passed;
rollback;
