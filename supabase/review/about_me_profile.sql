-- Reviewed additive change for UNFOLD wyymhlrjmugyvgbxqbkd only.
-- Existing singleton, data, grants, RLS policies, and Storage are unchanged.
begin;
alter table public.profile
  add column background text not null default '' check (char_length(background) <= 10000),
  add column interests text not null default '' check (char_length(interests) <= 4000),
  add column skills text not null default '' check (char_length(skills) <= 4000),
  add column ambitions text not null default '' check (char_length(ambitions) <= 10000),
  add column closing_message text not null default '' check (char_length(closing_message) <= 4000);
commit;
