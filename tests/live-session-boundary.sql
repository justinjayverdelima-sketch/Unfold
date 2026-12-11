-- UNFOLD wyymhlrjmugyvgbxqbkd only. Synthetic claims; no real Auth tokens.
-- Read-only transaction; all settings rolled back. Not an Auth rotation/replay test.
begin read only;
set local role authenticated;
do $audit$
begin
 perform set_config('request.jwt.claims','{"sub":"ee4a44d3-a0ee-44dd-b67f-5c7ab4046d14","role":"authenticated","exp":1,"session_id":"97000000-0000-4000-8000-000000000001","user_metadata":{"role":"admin"}}',true);
 if public.is_admin() then raise exception 'Expired claims unexpectedly authorized'; end if;
 perform set_config('request.jwt.claims','{"sub":"ee4a44d3-a0ee-44dd-b67f-5c7ab4046d14","role":"authenticated","exp":4102444800,"session_id":"97000000-0000-4000-8000-000000000001","user_metadata":{"role":"admin"}}',true);
 if public.is_admin() then raise exception 'Fabricated session unexpectedly authorized'; end if;
 perform set_config('request.jwt.claims','{"sub":"ee4a44d3-a0ee-44dd-b67f-5c7ab4046d14","role":"authenticated","exp":4102444800,"is_anonymous":true,"session_id":"97000000-0000-4000-8000-000000000001"}',true);
 if public.is_admin() then raise exception 'Anonymous claims unexpectedly authorized'; end if;
end $audit$;
select 3 as session_denial_assertions_passed;
rollback;
