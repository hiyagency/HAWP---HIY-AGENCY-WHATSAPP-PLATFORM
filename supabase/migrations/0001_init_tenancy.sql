-- ─────────────────────────────────────────────────────────────────────────────
-- HAWP 0001 — multi-tenant foundations
-- Workspaces (tenants), membership, profiles, security-definer helpers, and RLS.
-- Every tenant table added later keys off workspace_id and reuses these helpers.
-- ─────────────────────────────────────────────────────────────────────────────

create extension if not exists "pgcrypto";   -- gen_random_uuid(), crypto
create extension if not exists "vector";      -- pgvector (AI knowledge base, M6)

-- ── Enums ────────────────────────────────────────────────────────────────────
create type public.workspace_role as enum ('owner', 'admin', 'agent');
create type public.workspace_status as enum ('active', 'suspended');

-- ── Profiles (1-1 with auth.users) ───────────────────────────────────────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  avatar_url text,
  is_super_admin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ── Workspaces (tenant) ──────────────────────────────────────────────────────
create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  status public.workspace_status not null default 'active',
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ── Membership ───────────────────────────────────────────────────────────────
create table public.workspace_members (
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.workspace_role not null default 'agent',
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);
create index workspace_members_user_idx on public.workspace_members (user_id);

-- ── updated_at helper ─────────────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger trg_workspaces_updated_at before update on public.workspaces
  for each row execute function public.set_updated_at();

-- ── New auth user -> profile row ──────────────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── Security-definer membership helpers ───────────────────────────────────────
-- SECURITY DEFINER so they read workspace_members WITHOUT triggering that
-- table's own RLS (which would otherwise recurse). search_path pinned to ''.

create or replace function public.is_workspace_member(ws uuid)
returns boolean language sql security definer stable set search_path = '' as $$
  select exists (
    select 1 from public.workspace_members m
    where m.workspace_id = ws and m.user_id = auth.uid()
  );
$$;

create or replace function public.has_workspace_role(ws uuid, roles public.workspace_role[])
returns boolean language sql security definer stable set search_path = '' as $$
  select exists (
    select 1 from public.workspace_members m
    where m.workspace_id = ws
      and m.user_id = auth.uid()
      and m.role = any (roles)
  );
$$;

create or replace function public.is_super_admin()
returns boolean language sql security definer stable set search_path = '' as $$
  select coalesce(
    (select p.is_super_admin from public.profiles p where p.id = auth.uid()),
    false
  );
$$;

-- Create a workspace and make the caller its owner, atomically.
create or replace function public.create_workspace(p_name text, p_slug text)
returns public.workspaces language plpgsql security definer set search_path = '' as $$
declare
  ws public.workspaces;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  insert into public.workspaces (name, slug, created_by)
  values (p_name, p_slug, auth.uid())
  returning * into ws;

  insert into public.workspace_members (workspace_id, user_id, role)
  values (ws.id, auth.uid(), 'owner');

  return ws;
end;
$$;

grant execute on function public.create_workspace(text, text) to authenticated;

-- ── Row Level Security ─────────────────────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;

-- profiles: a user manages only their own row; super admins can read all.
create policy profiles_select_own on public.profiles for select
  using (id = auth.uid() or public.is_super_admin());
create policy profiles_insert_self on public.profiles for insert
  with check (id = auth.uid());
create policy profiles_update_own on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid());

-- workspaces
create policy workspaces_select_members on public.workspaces for select
  using (public.is_workspace_member(id) or public.is_super_admin());
create policy workspaces_insert_auth on public.workspaces for insert
  with check (auth.uid() is not null and created_by = auth.uid());
create policy workspaces_update_admins on public.workspaces for update
  using (public.has_workspace_role(id, array['owner','admin']::public.workspace_role[]) or public.is_super_admin())
  with check (public.has_workspace_role(id, array['owner','admin']::public.workspace_role[]) or public.is_super_admin());
create policy workspaces_delete_owner on public.workspaces for delete
  using (public.has_workspace_role(id, array['owner']::public.workspace_role[]) or public.is_super_admin());

-- workspace_members
create policy members_select on public.workspace_members for select
  using (public.is_workspace_member(workspace_id) or public.is_super_admin());
create policy members_insert_admins on public.workspace_members for insert
  with check (public.has_workspace_role(workspace_id, array['owner','admin']::public.workspace_role[]) or public.is_super_admin());
create policy members_update_admins on public.workspace_members for update
  using (public.has_workspace_role(workspace_id, array['owner','admin']::public.workspace_role[]) or public.is_super_admin())
  with check (public.has_workspace_role(workspace_id, array['owner','admin']::public.workspace_role[]) or public.is_super_admin());
create policy members_delete_admins on public.workspace_members for delete
  using (public.has_workspace_role(workspace_id, array['owner','admin']::public.workspace_role[]) or public.is_super_admin());
