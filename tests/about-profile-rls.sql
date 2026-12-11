-- Exact UNFOLD project only. Synthetic roles/claims; every content change rolls back.
begin;
update public.profile set background='[TEST] Profile background',interests='[TEST] Interests',skills='[TEST] Skills',ambitions='[TEST] Ambitions',closing_message='[TEST] Closing',status='draft';
set local role anon;
do $$ begin
 if exists(select 1 from public.profile) then raise exception 'FAIL draft profile exposed'; end if;
end $$;
reset role;
update public.profile set status='published';
set local role anon;
do $$ begin
 if not exists(select 1 from public.profile where background='[TEST] Profile background' and interests='[TEST] Interests' and skills='[TEST] Skills' and ambitions='[TEST] Ambitions' and closing_message='[TEST] Closing') then raise exception 'FAIL published About fields unavailable'; end if;
end $$;
reset role;
select set_config('request.jwt.claims','{"sub":"95000000-0000-4000-8000-000000000001","role":"authenticated","exp":4102444800,"session_id":"96000000-0000-4000-8000-000000000001","user_metadata":{"admin":true}}',true);
set local role authenticated;
do $$ declare affected integer; begin
 update public.profile set background='[TEST] Unauthorized edit';
 get diagnostics affected=row_count;
 if affected<>0 then raise exception 'FAIL non-admin About edit'; end if;
end $$;
reset role;
update public.profile set status='draft';
set local role authenticated;
do $$ begin
 if exists(select 1 from public.profile) then raise exception 'FAIL non-admin draft profile exposed'; end if;
end $$;
reset role;
do $$ begin
 begin update public.profile set interests=repeat('x',4001); raise exception 'FAIL interests length validation'; exception when check_violation then null; end;
 begin update public.profile set background=repeat('x',10001); raise exception 'FAIL background length validation'; exception when check_violation then null; end;
end $$;
rollback;
select jsonb_build_object('assertions_passed',6,'rolled_back',true,'scope','Real deployed About Me profile RLS with synthetic claims, not a real non-admin login') as verification;
