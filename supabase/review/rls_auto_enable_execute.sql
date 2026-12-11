-- Approved and applied: 20261210154556_restrict_rls_auto_enable_execute.
-- Target: wyymhlrjmugyvgbxqbkd through supabase-unfold.
-- Removes client-callable privileges from the existing event-trigger helper.
-- Does not change its definition, owner, SECURITY DEFINER mode, locked search
-- path, or the enabled ensure_rls event trigger.
begin;
revoke execute on function public.rls_auto_enable()
from public, anon, authenticated;
commit;
