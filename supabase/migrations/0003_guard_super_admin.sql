-- ─────────────────────────────────────────────────────────────────────────────
-- HAWP 0003 — prevent privilege escalation via profiles.is_super_admin
-- The profiles_update_own policy lets a user edit their own row (name/avatar),
-- which would otherwise let them flip is_super_admin. This trigger silently
-- reverts any change to is_super_admin unless it's made by a trusted role
-- (service_role / postgres), i.e. server-side bootstrap or an existing admin tool.
-- ─────────────────────────────────────────────────────────────────────────────

create or replace function public.guard_profile_super_admin()
returns trigger language plpgsql as $$
begin
  if new.is_super_admin is distinct from old.is_super_admin
     and current_user not in ('service_role', 'postgres', 'supabase_admin') then
    new.is_super_admin := old.is_super_admin;
  end if;
  return new;
end;
$$;

create trigger trg_profiles_guard_super_admin
  before update on public.profiles
  for each row execute function public.guard_profile_super_admin();
