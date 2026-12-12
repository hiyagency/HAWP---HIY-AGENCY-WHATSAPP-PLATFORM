# HAWP — working notes for Claude

HAWP = HIY Agency WhatsApp Platform. Multi-tenant WhatsApp SaaS (marketing, CRM,
automation, AI) on the **official** Meta WhatsApp Cloud API. HIY is super admin;
each client is an isolated workspace.

## Non-negotiables

- **Official Cloud API only.** Never WhatsApp Web scraping, QR sessions, or
  unofficial bulk-send libraries.
- **Tenant isolation is sacred.** Every domain table has `workspace_id` + RLS.
  Never write a query or feature that could leak across workspaces. Run
  `npm run test:rls` after any change to schema or policies.
- **Secrets never in client code or chat.** Server-only env vars. The
  service-role key bypasses RLS — use it only in trusted server code and always
  scope by `workspace_id`.
- **No fake data.** Dashboards show real counts (zeros are fine). Never fabricate
  analytics or claim an integration works when it doesn't.
- **Compliance:** campaigns must respect Meta template rules, consent/opt-out,
  and Indian law.

## Conventions

- Next.js App Router, TypeScript, Tailwind v4 (CSS-first tokens in
  `src/app/globals.css`), shadcn/ui components in `src/components/ui` (vendored
  manually — the shadcn CLI host is blocked by the sandbox network).
- Supabase clients: `src/lib/supabase/{client,server,admin}.ts`. Auth helpers:
  `src/lib/auth.ts` (cached per request). Server actions: `src/lib/actions/`.
- DB types in `src/lib/supabase/types.ts` are a permissive placeholder — once the
  schema is pushed, regenerate with `supabase gen types typescript --linked`.
- Migrations in `supabase/migrations`, applied in filename order.
- Brand: refined deep green; swap the placeholder mark in `src/components/brand.tsx`
  when the real HIY logo/hex arrives.

## Verify before done

`npm run typecheck && npm run lint && npm run build && npm run test:rls`

## Roadmap

Milestones M0–M11 live in the team's plan doc. M0 (foundations) is done:
design system, auth + onboarding, multi-tenant schema + RLS, app shell.
Next up: **M1 — Meta + webhook spine.**
