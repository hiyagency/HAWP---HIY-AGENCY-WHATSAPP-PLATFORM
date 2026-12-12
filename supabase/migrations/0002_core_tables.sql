-- ─────────────────────────────────────────────────────────────────────────────
-- HAWP 0002 — core domain tables (first-pass skeletons)
-- Every table carries workspace_id and gets the standard tenant RLS applied by
-- the loop at the bottom. Columns are refined per milestone (M1–M7); the point
-- here is that tenant isolation holds platform-wide from day one.
-- ─────────────────────────────────────────────────────────────────────────────

-- ── Enums ────────────────────────────────────────────────────────────────────
create type public.message_direction as enum ('inbound', 'outbound');
create type public.message_status as enum ('queued', 'sent', 'delivered', 'read', 'failed');
create type public.conversation_status as enum ('open', 'pending', 'closed');
create type public.campaign_status as enum ('draft', 'scheduled', 'running', 'paused', 'completed', 'failed');
create type public.job_status as enum ('queued', 'processing', 'done', 'failed', 'dead');

-- ── WhatsApp accounts (connected numbers) ─────────────────────────────────────
create table public.whatsapp_accounts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  waba_id text,
  phone_number_id text not null unique,
  display_phone_number text,
  verified_name text,
  quality_rating text,
  -- Per-workspace token, encrypted at rest (pgcrypto). MVP may use env for the
  -- single HIY number; multi-tenant onboarding fills this.
  access_token_encrypted bytea,
  status text not null default 'pending',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index whatsapp_accounts_workspace_idx on public.whatsapp_accounts (workspace_id);

-- ── Contacts / CRM ────────────────────────────────────────────────────────────
create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  wa_id text not null,                 -- E.164 digits (WhatsApp id)
  phone text,
  name text,
  email text,
  tags text[] not null default '{}',
  custom_fields jsonb not null default '{}'::jsonb,
  lead_status text,
  source text,
  opted_out boolean not null default false,
  opt_out_at timestamptz,
  last_contacted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, wa_id)
);
create index contacts_workspace_idx on public.contacts (workspace_id);
create index contacts_tags_idx on public.contacts using gin (tags);

-- ── Conversations ───────────────────────────────────────────────────────────
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  contact_id uuid not null references public.contacts (id) on delete cascade,
  whatsapp_account_id uuid references public.whatsapp_accounts (id) on delete set null,
  status public.conversation_status not null default 'open',
  assigned_to uuid references auth.users (id) on delete set null,
  unread_count integer not null default 0,
  last_message_at timestamptz,
  window_expires_at timestamptz,       -- 24h customer-service window
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, contact_id)
);
create index conversations_workspace_idx on public.conversations (workspace_id);
create index conversations_last_msg_idx on public.conversations (workspace_id, last_message_at desc);

-- ── Messages ────────────────────────────────────────────────────────────────
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  contact_id uuid references public.contacts (id) on delete set null,
  wa_message_id text unique,           -- Meta message id; null until sent
  direction public.message_direction not null,
  type text not null default 'text',
  body text,
  media_url text,
  payload jsonb,
  status public.message_status not null default 'queued',
  error jsonb,
  sent_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index messages_conversation_idx on public.messages (conversation_id, created_at);
create index messages_workspace_idx on public.messages (workspace_id);

-- ── Internal notes ────────────────────────────────────────────────────────────
create table public.conversation_notes (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  author_id uuid references auth.users (id) on delete set null,
  body text not null,
  created_at timestamptz not null default now()
);
create index conversation_notes_conv_idx on public.conversation_notes (conversation_id);

-- ── Templates ───────────────────────────────────────────────────────────────
create table public.templates (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  name text not null,
  language text not null default 'en',
  category text,
  status text not null default 'pending',
  components jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, name, language)
);
create index templates_workspace_idx on public.templates (workspace_id);

-- ── Campaigns ───────────────────────────────────────────────────────────────
create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  name text not null,
  template_id uuid references public.templates (id) on delete set null,
  status public.campaign_status not null default 'draft',
  scheduled_at timestamptz,
  audience jsonb not null default '{}'::jsonb,
  stats jsonb not null default '{}'::jsonb,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index campaigns_workspace_idx on public.campaigns (workspace_id);

create table public.campaign_recipients (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  contact_id uuid not null references public.contacts (id) on delete cascade,
  message_id uuid references public.messages (id) on delete set null,
  status public.message_status not null default 'queued',
  created_at timestamptz not null default now(),
  unique (campaign_id, contact_id)
);
create index campaign_recipients_campaign_idx on public.campaign_recipients (campaign_id);

-- ── Automations (visual flow builder) ─────────────────────────────────────────
create table public.automations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  name text not null,
  trigger_type text,
  is_active boolean not null default false,
  definition jsonb not null default '{}'::jsonb,   -- React Flow graph
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index automations_workspace_idx on public.automations (workspace_id);

create table public.automation_runs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  automation_id uuid not null references public.automations (id) on delete cascade,
  contact_id uuid references public.contacts (id) on delete set null,
  conversation_id uuid references public.conversations (id) on delete set null,
  status text not null default 'running',
  context jsonb not null default '{}'::jsonb,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);
create index automation_runs_automation_idx on public.automation_runs (automation_id);

-- ── AI chatbot ──────────────────────────────────────────────────────────────
create table public.ai_configs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  enabled boolean not null default false,
  persona text,
  system_prompt text,
  provider text not null default 'gemini',
  model text,
  temperature numeric not null default 0.3,
  handoff_keywords text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id)
);

create table public.knowledge_docs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  title text,
  source_type text not null default 'text',  -- url | file | text
  source_ref text,
  content text,
  chunk_index integer not null default 0,
  -- Dimension must match the embedding model. Gemini text-embedding-004 = 768.
  embedding vector(768),
  created_at timestamptz not null default now()
);
create index knowledge_docs_workspace_idx on public.knowledge_docs (workspace_id);

create table public.ai_usage (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  conversation_id uuid references public.conversations (id) on delete set null,
  provider text,
  model text,
  prompt_tokens integer not null default 0,
  completion_tokens integer not null default 0,
  cost_usd numeric not null default 0,
  created_at timestamptz not null default now()
);
create index ai_usage_workspace_idx on public.ai_usage (workspace_id, created_at);

-- ── Audit logs ──────────────────────────────────────────────────────────────
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  actor_id uuid references auth.users (id) on delete set null,
  action text not null,
  entity_type text,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index audit_logs_workspace_idx on public.audit_logs (workspace_id, created_at desc);

-- ── Background job queue (durable; driven by pg_cron in M4) ───────────────────
create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  type text not null,
  payload jsonb not null default '{}'::jsonb,
  status public.job_status not null default 'queued',
  run_at timestamptz not null default now(),
  attempts integer not null default 0,
  max_attempts integer not null default 5,
  locked_at timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index jobs_due_idx on public.jobs (status, run_at);
create index jobs_workspace_idx on public.jobs (workspace_id);
create trigger trg_jobs_updated_at before update on public.jobs
  for each row execute function public.set_updated_at();

-- ── Webhook event log + dedup (service-role only; no tenant policy) ───────────
create table public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null default 'whatsapp',
  event_id text not null,              -- wa message id / webhook id for dedup
  phone_number_id text,
  workspace_id uuid references public.workspaces (id) on delete set null,
  payload jsonb,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  unique (provider, event_id)
);
create index webhook_events_received_idx on public.webhook_events (received_at);

-- ── Standard tenant RLS applied uniformly ─────────────────────────────────────
-- Members of a workspace can read and write that workspace's rows; super admins
-- (HIY) can access all. Role-based write restrictions are tightened per feature.
do $$
declare
  t text;
  tenant_tables text[] := array[
    'whatsapp_accounts', 'contacts', 'conversations', 'messages',
    'conversation_notes', 'templates', 'campaigns', 'campaign_recipients',
    'automations', 'automation_runs', 'ai_configs', 'knowledge_docs',
    'ai_usage', 'audit_logs', 'jobs'
  ];
begin
  foreach t in array tenant_tables loop
    execute format('alter table public.%I enable row level security;', t);
    execute format(
      'create policy %I on public.%I for select using (public.is_workspace_member(workspace_id) or public.is_super_admin());',
      t || '_sel', t);
    execute format(
      'create policy %I on public.%I for insert with check (public.is_workspace_member(workspace_id) or public.is_super_admin());',
      t || '_ins', t);
    execute format(
      'create policy %I on public.%I for update using (public.is_workspace_member(workspace_id) or public.is_super_admin()) with check (public.is_workspace_member(workspace_id) or public.is_super_admin());',
      t || '_upd', t);
    execute format(
      'create policy %I on public.%I for delete using (public.is_workspace_member(workspace_id) or public.is_super_admin());',
      t || '_del', t);
  end loop;
end $$;

-- webhook_events: RLS on, no policies => only the service-role worker touches it.
alter table public.webhook_events enable row level security;
