# HAWP — HIY Agency WhatsApp Platform

A multi-tenant WhatsApp marketing, CRM, automation and AI platform built on the
official Meta WhatsApp Cloud API. Each client gets an isolated workspace; HIY
operates as super admin.

> Working domain: `whatsapp.hiy.agency`

## Stack

- **App:** Next.js 16 (App Router) · TypeScript · Tailwind v4 · shadcn/ui · Lucide
- **Backend:** Supabase — Postgres + RLS, Auth, Realtime, Storage, pgvector,
  and a durable job queue (`jobs` table + `pg_cron`)
- **Messaging:** Meta WhatsApp Cloud API (official only)
- **AI:** provider-abstracted (Gemini / Groq free tier to start)
- **Hosting:** Vercel

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in Supabase (and later Meta/AI) values
npm run dev
```

Apply the database schema to your Supabase project (see `supabase/README.md`):

```bash
supabase link --project-ref YOUR_REF
supabase db push
supabase gen types typescript --linked > src/lib/supabase/types.ts
```

> **Enable email/password auth:** in the Supabase dashboard, turn on the Email
> provider. For a smooth first run, disable "Confirm email" (Auth → Providers →
> Email) so sign-up logs you straight in. The first account to sign up becomes
> the HIY super admin and owns the first workspace.

## Scripts

| Script | What it does |
|--------|--------------|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run test:rls` | Prove tenant isolation in an in-process Postgres (no creds needed) |

## Architecture

- **Multi-tenancy:** every table carries `workspace_id`; Row Level Security limits
  rows to workspace members (super admins see all). Membership checks run through
  `SECURITY DEFINER` helpers so policies never recurse. See `supabase/`.
- **Clients:** `src/lib/supabase/{client,server,admin}.ts`. The admin
  (service-role) client bypasses RLS and is server-only — scope by `workspace_id`
  yourself when you use it.
- **Auth gating:** `src/proxy`/`middleware` refreshes the session and redirects
  unauthenticated users away from protected routes.

## Roadmap

See the living plan (milestones M0–M11, decisions, cost model) maintained by the
team. M0 (foundations) is complete: design system, auth, multi-tenant schema +
RLS, and the app shell.

## License & ownership

Source owned by HIY Agency, subject to third-party package licenses.
