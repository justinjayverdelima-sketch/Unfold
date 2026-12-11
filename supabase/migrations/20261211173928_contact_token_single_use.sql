-- Store only token digests. A unique key serializes competing successful claims.
create table private.contact_token_claims (
 token_hash text primary key check (token_hash ~ '^[a-f0-9]{64}$'),
 claimed_at timestamptz not null default now()
);
create index contact_token_claims_age on private.contact_token_claims(claimed_at);
alter table private.contact_token_claims enable row level security;
revoke all on private.contact_token_claims from public, anon, authenticated;

create function private.claim_contact_token(p_token_hash text, p_challenge_at timestamptz)
returns boolean language plpgsql security definer set search_path='' as $$
declare claimed integer;
begin
 if p_token_hash is null or p_token_hash !~ '^[a-f0-9]{64}$'
    or p_challenge_at is null
    or p_challenge_at < now()-interval '5 minutes'
    or p_challenge_at > now()+interval '1 minute' then return false; end if;
 insert into private.contact_token_claims(token_hash) values(p_token_hash)
 on conflict do nothing;
 get diagnostics claimed = row_count;
 -- Retention exceeds the accepted challenge lifetime; old tokens cannot revive.
 delete from private.contact_token_claims where claimed_at < now()-interval '1 day';
 return claimed=1;
end; $$;
revoke all on function private.claim_contact_token(text,timestamptz) from public,anon,authenticated;
grant execute on function private.claim_contact_token(text,timestamptz) to service_role;
create function public.claim_contact_token(p_token_hash text, p_challenge_at timestamptz)
returns boolean language sql security invoker set search_path='' as $$
 select private.claim_contact_token(p_token_hash,p_challenge_at);
$$;
revoke all on function public.claim_contact_token(text,timestamptz) from public,anon,authenticated;
grant execute on function public.claim_contact_token(text,timestamptz) to service_role;
