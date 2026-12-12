# HAWP database

Multi-tenant Postgres schema for HAWP, managed as Supabase migrations.

## Layout

- `migrations/0001_init_tenancy.sql` — workspaces (tenants), membership, profiles,
  security-definer helpers (`is_workspace_member`, `has_workspace_role`,
  `is_super_admin`, `create_workspace`), and RLS for the tenancy core.
- `migrations/0002_core_tables.sql` — domain tables (WhatsApp accounts, contacts,
  conversations, messages, templates, campaigns, automations, AI, jobs queue,
  webhook dedup, audit logs). Standard tenant RLS is applied uniformly.
- `seed.sql` — intentionally minimal (see file).

## Apply to your Supabase project

```bash
# one-time
supabase login
supabase link --project-ref YOUR_PROJECT_REF

# push the migrations
supabase db push
```

Then regenerate the TypeScript types the app uses:

```bash
supabase gen types typescript --linked > src/lib/supabase/types.ts
```

## Multi-tenancy model

Every tenant table carries `workspace_id`. Row Level Security limits each row to
members of its workspace; HIY super-admins can access all. Membership checks run
through `SECURITY DEFINER` helpers so policies never recurse on
`workspace_members`. The service-role key bypasses RLS and is used only by trusted
server code (webhooks, the job worker) — which must scope by `workspace_id` itself.

## Verifying tenant isolation

`npm run test:rls` runs the schema in an in-process Postgres (PGlite) with a small
`auth` shim, creates two users in two workspaces, and asserts neither can read or
write the other's rows. This runs with no external credentials. Final sign-off also
runs the same assertions against the real linked project (see `scripts/`).
