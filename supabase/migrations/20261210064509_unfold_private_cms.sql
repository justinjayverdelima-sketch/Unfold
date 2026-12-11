begin;
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated, service_role;

create table private.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  granted_at timestamptz not null default now(),
  disabled_at timestamptz
);
alter table private.admin_users enable row level security;
revoke all on private.admin_users from public, anon, authenticated;

-- Trusted lookup only: never trusts user_metadata, app-supplied roles, or a cached JWT alone.
create function private.is_admin() returns boolean language sql stable security definer
set search_path = '' as $$
 select auth.uid() is not null
   and coalesce((auth.jwt()->>'is_anonymous')::boolean,false) = false
   and coalesce((auth.jwt()->>'exp')::numeric,0) > extract(epoch from now())
   and exists (
     select 1 from private.admin_users a join auth.sessions s on s.user_id=a.user_id
     where a.user_id=auth.uid() and a.disabled_at is null
       and s.id::text=auth.jwt()->>'session_id'
       and s.created_at > now()-interval '8 hours'
       and (s.not_after is null or s.not_after>now())
   );
$$;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated, service_role;
create function public.is_admin() returns boolean language sql stable security invoker
set search_path = '' as $$ select private.is_admin(); $$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

create table public.chapters (
  slug text primary key check (slug in ('first-year','second-year','third-year','fourth-year','ojt','memories','about-me','contact')),
  title text not null check (char_length(title) between 1 and 100),
  subtitle text not null default '' check (char_length(subtitle)<=200),
  description text not null default '' check (char_length(description)<=10000),
  sort_order integer not null default 0 check (sort_order between 0 and 100000),
  status text not null default 'draft' check (status in ('draft','published')),
  updated_at timestamptz not null default now()
);
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  chapter_slug text not null references public.chapters(slug),
  title text not null check (char_length(title) between 1 and 160),
  description text not null default '' check (char_length(description)<=10000),
  reflection text not null default '' check (char_length(reflection)<=20000),
  occurred_on date, academic_year text not null default '' check(char_length(academic_year)<=80),
  sort_order integer not null default 0 check(sort_order between 0 and 100000),
  status text not null default 'draft' check(status in ('draft','published')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.memories (
  id uuid primary key default gen_random_uuid(),
  title text not null check(char_length(title) between 1 and 160),
  description text not null default '' check(char_length(description)<=10000),
  reflection text not null default '' check(char_length(reflection)<=20000),
  occurred_on date, academic_year text not null default '' check(char_length(academic_year)<=80),
  sort_order integer not null default 0 check(sort_order between 0 and 100000),
  status text not null default 'draft' check(status in ('draft','published')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.profile (
  id uuid primary key default gen_random_uuid(),
  singleton boolean not null default true unique check(singleton),
  display_name text not null default '' check(char_length(display_name)<=160),
  bio text not null default '' check(char_length(bio)<=10000),
  contact_description text not null default '' check(char_length(contact_description)<=2000),
  public_email text not null default '' check(char_length(public_email)<=254 and (public_email='' or public_email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$')),
  website text not null default '' check(website='' or (website ~ '^https://' and char_length(website)<=2000)),
  status text not null default 'draft' check(status in ('draft','published')),
  updated_at timestamptz not null default now()
);
create table public.media (
  id uuid primary key,
  project_id uuid references public.projects(id) on delete cascade,
  memory_id uuid references public.memories(id) on delete cascade,
  profile_id uuid references public.profile(id) on delete cascade,
  object_path text not null unique check(object_path=id::text||'.webp'),
  mime_type text not null default 'image/webp' check(mime_type='image/webp'),
  byte_size integer not null check(byte_size between 20 and 2097152),
  alt text not null default '' check(char_length(alt)<=500),
  created_at timestamptz not null default now(),
  check(num_nonnulls(project_id,memory_id,profile_id)=1)
);
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check(char_length(name) between 1 and 100),
  email text not null check(char_length(email)<=254 and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  message text not null check(char_length(message) between 10 and 4000),
  status text not null default 'unread' check(status in ('unread','read','archived')),
  created_at timestamptz not null default now()
);

create index projects_public_order on public.projects(chapter_slug,sort_order,id) where status='published';
create index memories_public_order on public.memories(sort_order,id) where status='published';
create index media_project on public.media(project_id);
create index media_memory on public.media(memory_id);
create index media_profile on public.media(profile_id);
create index messages_status on public.contact_messages(status,created_at desc);

create function private.touch_updated_at() returns trigger language plpgsql security invoker set search_path='' as $$
begin new.updated_at=now();return new;end; $$;
revoke all on function private.touch_updated_at() from public;
do $$ declare t text; begin
 foreach t in array array['chapters','projects','memories','profile'] loop
   execute format('alter table public.%I enable row level security',t);
   execute format('revoke all on public.%I from public,anon,authenticated',t);
   execute format('grant select on public.%I to anon, authenticated',t);
   execute format('grant insert,update,delete on public.%I to authenticated',t);
   execute format('grant all on public.%I to service_role',t);
   execute format('create policy admin_select on public.%I for select to authenticated using ((select private.is_admin()))',t);
   execute format('create policy admin_insert on public.%I for insert to authenticated with check ((select private.is_admin()))',t);
   execute format('create policy admin_update on public.%I for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()))',t);
   execute format('create policy admin_delete on public.%I for delete to authenticated using ((select private.is_admin()))',t);
   execute format('create trigger touch_updated_at before update on public.%I for each row execute function private.touch_updated_at()',t);
 end loop;
end; $$;
create policy published_chapters on public.chapters for select to anon,authenticated using(status='published');
create policy published_projects on public.projects for select to anon,authenticated using(status='published' and exists(select 1 from public.chapters c where c.slug=chapter_slug and c.status='published'));
create policy published_memories on public.memories for select to anon,authenticated using(status='published' and exists(select 1 from public.chapters c where c.slug='memories' and c.status='published'));
create policy published_profile on public.profile for select to anon,authenticated using(status='published' and exists(select 1 from public.chapters c where c.slug='about-me' and c.status='published') and exists(select 1 from public.chapters c where c.slug='contact' and c.status='published'));

alter table public.media enable row level security;
revoke all on public.media from public,anon,authenticated;
grant select on public.media to anon,authenticated;
revoke insert,update,delete on public.media from anon,authenticated;
grant all on public.media to service_role;
create policy admin_media_read on public.media for select to authenticated using((select private.is_admin()));
create policy published_media on public.media for select to anon,authenticated using(
 exists(select 1 from public.projects p join public.chapters c on c.slug=p.chapter_slug where p.id=project_id and p.status='published' and c.status='published')
 or exists(select 1 from public.memories m where m.id=memory_id and m.status='published' and exists(select 1 from public.chapters c where c.slug='memories' and c.status='published'))
 or exists(select 1 from public.profile p where p.id=profile_id and p.status='published' and exists(select 1 from public.chapters c where c.slug='about-me' and c.status='published') and exists(select 1 from public.chapters c where c.slug='contact' and c.status='published'))
);
alter table public.contact_messages enable row level security;
revoke all on public.contact_messages from public,anon,authenticated;
grant select,update,delete on public.contact_messages to authenticated;
grant all on public.contact_messages to service_role;
create policy admin_messages_select on public.contact_messages for select to authenticated using((select private.is_admin()));
create policy admin_messages_update on public.contact_messages for update to authenticated using((select private.is_admin())) with check((select private.is_admin()));
create policy admin_messages_delete on public.contact_messages for delete to authenticated using((select private.is_admin()));

-- Every file stays private. No anonymous Storage policy, public bucket, or signed URLs.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values('unfold-media','unfold-media',false,2097152,array['image/webp']);
create policy unfold_admin_download on storage.objects for select to authenticated
 using(bucket_id='unfold-media' and (select private.is_admin()));
-- Uploads and metadata writes go through the validating admin-media function only.

create table private.contact_rate_limits (
  key_hash text primary key, window_start timestamptz not null default now(), hits integer not null default 1
);
alter table private.contact_rate_limits enable row level security;
revoke all on private.contact_rate_limits from public,anon,authenticated;
create function private.consume_contact_limit(p_key_hash text) returns boolean language plpgsql security definer set search_path='' as $$
declare n integer; begin
 if p_key_hash !~ '^[a-f0-9]{64}$' then return false; end if;
 insert into private.contact_rate_limits as r(key_hash) values(p_key_hash)
 on conflict(key_hash) do update set
 hits=case when r.window_start<now()-interval '1 hour' then 1 else r.hits+1 end,
 window_start=case when r.window_start<now()-interval '1 hour' then now() else r.window_start end
 returning hits into n;
 delete from private.contact_rate_limits where window_start<now()-interval '2 hours';
 return n<=5;
end; $$;
revoke all on function private.consume_contact_limit(text) from public,anon,authenticated;
grant execute on function private.consume_contact_limit(text) to service_role;
create function public.consume_contact_limit(p_key_hash text) returns boolean language sql security invoker set search_path='' as $$ select private.consume_contact_limit(p_key_hash); $$;
revoke all on function public.consume_contact_limit(text) from public,anon,authenticated;
grant execute on function public.consume_contact_limit(text) to service_role;

create function public.reorder_entries(kind text, ids uuid[]) returns void language plpgsql security invoker set search_path='' as $$
begin
 if not private.is_admin() then raise insufficient_privilege; end if;
 if cardinality(ids)>500 or cardinality(ids)<>(select count(distinct x) from unnest(ids) x) then raise exception 'Invalid ordering'; end if;
 if kind='projects' then
   update public.projects p set sort_order=o.n*10 from unnest(ids) with ordinality o(id,n) where p.id=o.id;
 elsif kind='memories' then
   update public.memories p set sort_order=o.n*10 from unnest(ids) with ordinality o(id,n) where p.id=o.id;
 else raise exception 'Invalid kind'; end if;
end; $$;
revoke all on function public.reorder_entries(text,uuid[]) from public,anon;
grant execute on function public.reorder_entries(text,uuid[]) to authenticated;

insert into public.chapters(slug,title,sort_order,status) values
 ('first-year','1st Year',0,'published'),('second-year','2nd Year',1,'published'),
 ('third-year','3rd Year',2,'published'),('fourth-year','4th Year',3,'published'),
 ('ojt','OJT',4,'published'),('memories','Memories',5,'published'),
 ('about-me','About Me',6,'published'),('contact','Contact',7,'published');
insert into public.profile(display_name) values('');
commit;
