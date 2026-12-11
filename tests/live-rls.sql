-- Run only through the project-scoped supabase-unfold MCP connection.
-- Real deployed policies; synthetic SQL roles/claims, NOT a real Auth login.
-- All fixtures and changes are rolled back. No Auth users or files are created.
begin;
insert into public.projects(id,chapter_slug,title,status) values
 ('92000000-0000-4000-8000-000000000001','first-year','[TEST] Published policy fixture','published'),
 ('92000000-0000-4000-8000-000000000002','first-year','[TEST] Draft policy fixture','draft');
insert into public.memories(id,title,status) values
 ('93000000-0000-4000-8000-000000000001','[TEST] Draft memory fixture','draft');
insert into public.media(id,project_id,object_path,byte_size) values
 ('94000000-0000-4000-8000-000000000001','92000000-0000-4000-8000-000000000001','94000000-0000-4000-8000-000000000001.webp',30),
 ('94000000-0000-4000-8000-000000000002','92000000-0000-4000-8000-000000000002','94000000-0000-4000-8000-000000000002.webp',30);
set local role anon;
do $$ begin
 if (select count(*) from public.projects where id::text like '92000000-%')<>1 then raise exception 'FAIL anonymous project visibility'; end if;
 if exists(select 1 from public.memories where id='93000000-0000-4000-8000-000000000001') then raise exception 'FAIL draft memory visible'; end if;
 if (select count(*) from public.media where id::text like '94000000-%')<>1 then raise exception 'FAIL media publication visibility'; end if;
 if private.is_admin() then raise exception 'FAIL anonymous administrator'; end if;
 begin perform * from private.admin_users; raise exception 'FAIL allowlist readable'; exception when insufficient_privilege then null; end;
 begin perform * from public.contact_messages; raise exception 'FAIL anonymous inbox access'; exception when insufficient_privilege then null; end;
 begin insert into public.projects(chapter_slug,title) values('first-year','[TEST] Denied'); raise exception 'FAIL anonymous insert'; exception when insufficient_privilege then null; end;
 if has_table_privilege('anon','public.projects','TRUNCATE') then raise exception 'FAIL broad truncate permission'; end if;
end $$;
reset role;
select set_config('request.jwt.claims','{"sub":"95000000-0000-4000-8000-000000000001","role":"authenticated","exp":4102444800,"session_id":"96000000-0000-4000-8000-000000000001","user_metadata":{"admin":true,"role":"admin"}}',true);
set local role authenticated;
do $$ declare affected integer; begin
 if public.is_admin() then raise exception 'FAIL forged metadata authorized'; end if;
 if exists(select 1 from public.projects where id='92000000-0000-4000-8000-000000000002') then raise exception 'FAIL non-admin draft access'; end if;
 begin insert into public.projects(chapter_slug,title) values('first-year','[TEST] Denied'); raise exception 'FAIL non-admin insert'; exception when insufficient_privilege then null; end;
 update public.projects set title='[TEST] Forbidden edit' where id='92000000-0000-4000-8000-000000000001';
 get diagnostics affected=row_count; if affected<>0 then raise exception 'FAIL non-admin update'; end if;
 delete from public.projects where id='92000000-0000-4000-8000-000000000001';
 get diagnostics affected=row_count; if affected<>0 then raise exception 'FAIL non-admin delete'; end if;
 if exists(select 1 from public.contact_messages) then raise exception 'FAIL non-admin inbox access'; end if;
 begin perform public.reorder_entries('projects',array['92000000-0000-4000-8000-000000000001'::uuid]); raise exception 'FAIL non-admin reorder'; exception when insufficient_privilege then null; end;
 begin insert into public.media(id,project_id,object_path,byte_size) values(gen_random_uuid(),'92000000-0000-4000-8000-000000000001','bad.webp',30); raise exception 'FAIL direct media write'; exception when insufficient_privilege then null; end;
end $$;
reset role;
update public.chapters set status='draft' where slug='first-year';
set local role anon;
do $$ begin
 if exists(select 1 from public.projects where id='92000000-0000-4000-8000-000000000001') then raise exception 'FAIL unpublished parent project visible'; end if;
 if exists(select 1 from public.media where id::text like '94000000-%') then raise exception 'FAIL unpublished parent media visible'; end if;
end $$;
reset role;
rollback;
select jsonb_build_object('assertions_passed',18,'fixtures_rolled_back',true,'scope','Real database RLS with synthetic SQL roles/claims; not real Auth login') as verification;
