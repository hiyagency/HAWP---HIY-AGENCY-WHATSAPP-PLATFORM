/**
 * Tenant-isolation test for HAWP's RLS policies.
 *
 * Runs the real migrations in an in-process Postgres (PGlite) with a minimal
 * `auth` schema shim, then proves that a member of workspace A can neither read
 * nor write workspace B's rows. No external credentials required.
 *
 * Run: npm run test:rls
 *
 * Notes:
 *  - `create extension` lines are stripped (PGlite core already has
 *    gen_random_uuid; pgvector/pgcrypto aren't needed to test tenancy).
 *  - `vector(768)` is swapped for `text` — embeddings are irrelevant to RLS.
 */
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { PGlite } from "@electric-sql/pglite";

const __dirname = dirname(fileURLToPath(import.meta.url));
const migrationsDir = join(__dirname, "..", "supabase", "migrations");

const UID_A = "11111111-1111-1111-1111-111111111111";
const UID_B = "22222222-2222-2222-2222-222222222222";

let passed = 0;
let failed = 0;

function ok(name) {
  passed++;
  console.log(`  ✓ ${name}`);
}
function bad(name, detail) {
  failed++;
  console.log(`  ✗ ${name}\n      ${detail}`);
}

async function assertRows(db, name, sql, params, expected) {
  try {
    const res = await db.query(sql, params);
    if (res.rows.length === expected) ok(`${name} (${expected} row(s))`);
    else bad(name, `expected ${expected} row(s), got ${res.rows.length}`);
  } catch (e) {
    bad(name, `unexpected error: ${e.message}`);
  }
}

async function assertDenied(db, name, sql, params) {
  // Savepoint so an RLS violation doesn't poison the surrounding transaction.
  await db.exec("savepoint sp");
  try {
    await db.query(sql, params);
    await db.exec("release savepoint sp");
    bad(name, "expected RLS to block this write, but it succeeded");
  } catch (e) {
    await db.exec("rollback to savepoint sp");
    if (/row-level security|violates row-level/i.test(e.message)) ok(name);
    else bad(name, `blocked, but by the wrong error: ${e.message}`);
  }
}

/** Run a block of statements as the `authenticated` role, acting as `uid`. */
async function asUser(db, uid, fn) {
  await db.exec("begin");
  await db.exec("set local role authenticated");
  await db.query("select set_config('hawp.user_id', $1, true)", [uid]);
  try {
    return await fn();
  } finally {
    await db.exec("commit");
  }
}

function loadMigration(file) {
  const raw = readFileSync(join(migrationsDir, file), "utf8");
  return raw
    .split("\n")
    .filter((line) => !/^\s*create extension/i.test(line))
    .join("\n")
    .replaceAll("vector(768)", "text");
}

async function main() {
  const db = new PGlite();

  // ── auth shim ───────────────────────────────────────────────────────────
  await db.exec(`
    create schema if not exists auth;
    create table auth.users (
      id uuid primary key,
      email text,
      raw_user_meta_data jsonb not null default '{}'::jsonb
    );
    create or replace function auth.uid() returns uuid
      language sql stable as $$
        select nullif(current_setting('hawp.user_id', true), '')::uuid
      $$;
    create role anon nologin;
    create role authenticated nologin;
  `);

  // ── migrations (all, in order) ────────────────────────────────────────────
  const migrationFiles = readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();
  for (const file of migrationFiles) {
    await db.exec(loadMigration(file));
  }

  // ── Supabase-style grants to authenticated ────────────────────────────────
  await db.exec(`
    grant usage on schema public to authenticated;
    grant usage on schema auth to authenticated;
    grant execute on function auth.uid() to authenticated;
    grant select, insert, update, delete on all tables in schema public to authenticated;
    grant execute on all functions in schema public to authenticated;
  `);

  // ── seed two users (fires profile trigger) ────────────────────────────────
  await db.query("insert into auth.users (id, email) values ($1,$2),($3,$4)", [
    UID_A,
    "a@example.com",
    UID_B,
    "b@example.com",
  ]);

  // ── each user creates their own workspace + a contact ─────────────────────
  let wsA, wsB;
  await asUser(db, UID_A, async () => {
    const r = await db.query("select id from public.create_workspace($1,$2)", [
      "Workspace A",
      "ws-a",
    ]);
    wsA = r.rows[0].id;
    await db.query(
      "insert into public.contacts (workspace_id, wa_id, name) values ($1,$2,$3)",
      [wsA, "911111111111", "Alice (A)"],
    );
  });
  await asUser(db, UID_B, async () => {
    const r = await db.query("select id from public.create_workspace($1,$2)", [
      "Workspace B",
      "ws-b",
    ]);
    wsB = r.rows[0].id;
    await db.query(
      "insert into public.contacts (workspace_id, wa_id, name) values ($1,$2,$3)",
      [wsB, "922222222222", "Bob (B)"],
    );
  });

  console.log(`\nworkspace A = ${wsA}\nworkspace B = ${wsB}\n`);
  console.log("Isolation assertions (acting as user A):");

  await asUser(db, UID_A, async () => {
    await assertRows(
      db,
      "A sees its own workspace",
      "select id from public.workspaces where id = $1",
      [wsA],
      1,
    );
    await assertRows(
      db,
      "A cannot see workspace B",
      "select id from public.workspaces where id = $1",
      [wsB],
      0,
    );
    await assertRows(
      db,
      "A sees only its own workspaces in a blind list",
      "select id from public.workspaces",
      [],
      1,
    );
    await assertRows(
      db,
      "A sees only its own contacts",
      "select id from public.contacts",
      [],
      1,
    );
    await assertRows(
      db,
      "A cannot read B's contacts even by workspace_id",
      "select id from public.contacts where workspace_id = $1",
      [wsB],
      0,
    );
    await assertRows(
      db,
      "A cannot read B's membership rows",
      "select user_id from public.workspace_members where workspace_id = $1",
      [wsB],
      0,
    );
    await assertDenied(
      db,
      "A cannot insert a contact into workspace B",
      "insert into public.contacts (workspace_id, wa_id, name) values ($1,$2,$3)",
      [wsB, "933333333333", "Mallory"],
    );
    await assertDenied(
      db,
      "A cannot insert a job into workspace B",
      "insert into public.jobs (workspace_id, type) values ($1,$2)",
      [wsB, "send_message"],
    );

    // Privilege escalation: the update is allowed by RLS but the guard trigger
    // reverts is_super_admin, so the flag must remain false.
    await db.query(
      "update public.profiles set is_super_admin = true where id = $1",
      [UID_A],
    );
    const esc = await db.query(
      "select is_super_admin from public.profiles where id = $1",
      [UID_A],
    );
    if (esc.rows[0] && esc.rows[0].is_super_admin === false)
      ok("A cannot self-escalate to super admin");
    else bad("A cannot self-escalate to super admin", "is_super_admin became true");
  });

  // ── sanity: service-role (superuser, RLS bypass) sees everything ──────────
  console.log("\nService-role (RLS bypass) sanity:");
  await assertRows(
    db,
    "service role sees both workspaces",
    "select id from public.workspaces",
    [],
    2,
  );
  await assertRows(
    db,
    "service role sees both contacts",
    "select id from public.contacts",
    [],
    2,
  );

  await db.close();

  console.log(`\n${passed} passed, ${failed} failed\n`);
  if (failed > 0) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
