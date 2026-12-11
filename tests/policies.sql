insert into auth.users(id) values('11111111-1111-4111-8111-111111111111'),('22222222-2222-4222-8222-222222222222');
insert into auth.sessions(id,user_id) values('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','11111111-1111-4111-8111-111111111111'),('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','22222222-2222-4222-8222-222222222222');
insert into private.admin_users(user_id) values('11111111-1111-4111-8111-111111111111');
insert into public.projects(id,chapter_slug,title,status) values
 ('10000000-0000-4000-8000-000000000001','first-year','Public project','published'),
 ('10000000-0000-4000-8000-000000000002','first-year','Private draft','draft'),
 ('10000000-0000-4000-8000-000000000003','fourth-year','Hidden chapter project','published');
update public.chapters set status='draft' where slug='fourth-year';
insert into public.memories(id,title,status) values('20000000-0000-4000-8000-000000000001','Public memory','published'),('20000000-0000-4000-8000-000000000002','Private memory','draft');
insert into public.media(id,project_id,object_path,byte_size) values
 ('30000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','30000000-0000-4000-8000-000000000001.webp',100),
 ('30000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000002','30000000-0000-4000-8000-000000000002.webp',100),
 ('30000000-0000-4000-8000-000000000003','10000000-0000-4000-8000-000000000003','30000000-0000-4000-8000-000000000003.webp',100);
insert into storage.objects(bucket_id,name) select 'unfold-media',object_path from public.media;
insert into public.contact_messages(name,email,message) values('Visitor','visitor@example.test','A private test message.');

select public.assert_test((select bool_and(relrowsecurity) from pg_class where relnamespace='public'::regnamespace and relname in ('chapters','projects','memories','media','profile','contact_messages')),'RLS enabled on every public CMS table');
select public.assert_test((select not public and file_size_limit=2097152 and allowed_mime_types=array['image/webp'] from storage.buckets where id='unfold-media'),'Private restricted image bucket');
select public.assert_test(not has_table_privilege('authenticated','public.projects','TRUNCATE') and not has_table_privilege('anon','public.projects','INSERT'),'No inherited broad mutation or TRUNCATE grants');
select public.assert_test(not exists(select 1 from pg_proc where pronamespace='public'::regnamespace and prosecdef),'No public SECURITY DEFINER entry points');
set role anon;
select public.assert_test(not private.is_admin(),'Anonymous is not admin');
select public.assert_test((select count(*)=1 from public.projects),'Anonymous reads only published projects with a published parent');
select public.assert_test((select count(*)=1 from public.memories),'Anonymous cannot read memory drafts');
select public.assert_test((select count(*)=0 from public.profile),'Anonymous cannot read draft profile');
select public.assert_test((select count(*)=1 from public.media),'Anonymous sees only published media metadata');
select public.assert_test((select count(*)=0 from storage.objects),'Even published raw storage objects stay private');
do $$begin begin insert into public.projects(chapter_slug,title) values('first-year','Attack');raise exception 'Insert should fail';exception when insufficient_privilege then null;end;end;$$;
do $$begin begin select * from public.contact_messages;raise exception 'Inbox should fail';exception when insufficient_privilege then null;end;end;$$;
do $$begin begin perform public.consume_contact_limit(repeat('a',64));raise exception 'Limiter RPC should fail';exception when insufficient_privilege then null;end;end;$$;
reset role;
select set_config('request.jwt.claims',json_build_object('sub','22222222-2222-4222-8222-222222222222','session_id','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','exp',extract(epoch from now())+3600,'user_metadata',json_build_object('role','admin'))::text,false);
set role authenticated;
select public.assert_test(not public.is_admin(),'Non-admin cannot escalate through user metadata');
select public.assert_test((select count(*)=1 from public.projects),'Non-admin cannot read drafts');
select public.assert_test((select count(*)=0 from public.contact_messages),'Non-admin cannot read private inbox');
with changed as(update public.projects set title='Attack' returning id)select public.assert_test((select count(*)=0 from changed),'Non-admin cannot edit published content');
with changed as(delete from public.projects returning id)select public.assert_test((select count(*)=0 from changed),'Non-admin cannot delete published content');
do $$begin begin insert into private.admin_users(user_id) values(auth.uid());raise exception 'Allowlist escalation should fail';exception when insufficient_privilege then null;end;end;$$;
do $$begin begin insert into public.media(id,project_id,object_path,byte_size) values(gen_random_uuid(),'10000000-0000-4000-8000-000000000001','fake',100);raise exception 'Raw metadata write should fail';exception when insufficient_privilege then null;end;end;$$;
do $$begin begin insert into storage.objects(bucket_id,name) values('unfold-media','attack.svg');raise exception 'Raw upload should fail';exception when insufficient_privilege then null;end;end;$$;
do $$begin begin perform public.reorder_entries('projects',array[]::uuid[]);raise exception 'Reorder should fail';exception when insufficient_privilege then null;end;end;$$;
reset role;
select set_config('request.jwt.claims',json_build_object('sub','11111111-1111-4111-8111-111111111111','session_id','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','exp',extract(epoch from now())+3600)::text,false);
set role authenticated;
select public.assert_test(public.is_admin(),'Allowlisted live administrator is authorized');
select public.assert_test((select count(*)=3 from public.projects),'Admin can read drafts and hidden chapters');
select public.assert_test((select count(*)=3 from storage.objects),'Admin may download private images');
do $$begin begin insert into storage.objects(bucket_id,name) values('unfold-media','unvalidated.webp');raise exception 'Admin bypass of image validation should fail';exception when insufficient_privilege then null;end;end;$$;
insert into public.projects(id,chapter_slug,title,status) values('10000000-0000-4000-8000-000000000004','first-year','Created by admin','draft');
update public.projects set title='Edited by admin',status='published' where id='10000000-0000-4000-8000-000000000004';
select public.assert_test((select title='Edited by admin' and status='published' from public.projects where id='10000000-0000-4000-8000-000000000004'),'Admin creates, edits, and publishes');
select public.reorder_entries('projects',array['10000000-0000-4000-8000-000000000004','10000000-0000-4000-8000-000000000001']::uuid[]);
select public.assert_test((select sort_order=10 from public.projects where id='10000000-0000-4000-8000-000000000004'),'Atomic reorder succeeds for admin');
update public.contact_messages set status='read';
select public.assert_test((select bool_and(status='read') from public.contact_messages),'Admin manages contact messages');
delete from public.projects where id='10000000-0000-4000-8000-000000000004';
select public.assert_test((select count(*)=0 from public.projects where id='10000000-0000-4000-8000-000000000004'),'Admin deletes content');
update public.projects set status='draft' where id='10000000-0000-4000-8000-000000000001';
reset role;set role anon;
select public.assert_test((select count(*)=0 from public.media),'Unpublishing immediately hides media metadata');
reset role;
update public.profile set status='published',display_name='Published profile';
set role anon;select public.assert_test((select count(*)=1 from public.profile),'Published profile is publicly readable');reset role;
update public.chapters set status='draft' where slug='contact';
set role anon;select public.assert_test((select count(*)=0 from public.profile),'Unpublished Contact section hides the shared profile');reset role;
update public.chapters set status='published' where slug='contact';
update public.chapters set status='draft' where slug='about-me';
set role anon;select public.assert_test((select count(*)=0 from public.profile),'Unpublished About Me section hides the shared profile');reset role;
update public.chapters set status='published' where slug='about-me';
-- Expired JWT, expired hard session, disabled admin, and logout all fail closed.
select set_config('request.jwt.claims',json_build_object('sub','11111111-1111-4111-8111-111111111111','session_id','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','exp',1)::text,false);
set role authenticated;select public.assert_test(not public.is_admin(),'Expired JWT loses administrator authorization');reset role;
select set_config('request.jwt.claims',json_build_object('sub','11111111-1111-4111-8111-111111111111','session_id','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','exp',extract(epoch from now())+3600)::text,false);
update auth.sessions set created_at=now()-interval '9 hours' where id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
set role authenticated;select public.assert_test(not public.is_admin(),'Eight-hour hard session bound is enforced');reset role;
update auth.sessions set created_at=now(),not_after=now()-interval '1 second' where id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
set role authenticated;select public.assert_test(not public.is_admin(),'Server session expiry is enforced');reset role;
update auth.sessions set not_after=null where id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
update private.admin_users set disabled_at=now();
set role authenticated;select public.assert_test(not public.is_admin(),'Admin revocation is immediate without refreshing JWT');reset role;
update private.admin_users set disabled_at=null;
delete from auth.sessions where id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
set role authenticated;select public.assert_test(not public.is_admin(),'Deleted session cannot reuse a still-valid JWT after logout');reset role;
set role service_role;
select public.assert_test(public.consume_contact_limit(repeat('a',64)),'Server rate limiter accepts first contact request');
select public.consume_contact_limit(repeat('a',64)) from generate_series(1,4);
select public.assert_test(not public.consume_contact_limit(repeat('a',64)),'Server rate limiter rejects request six');
reset role;
