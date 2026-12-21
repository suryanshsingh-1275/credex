-- Spendtrim schema. Run this in the Supabase SQL editor (or `supabase db push`).
-- Service-role key is used only on the server. Enable RLS; the service role bypasses it.

create table if not exists reports (
  id text primary key,
  engine_version text not null,
  current_total_micros bigint not null,
  optimized_total_micros bigint not null,
  total_savings_micros bigint not null,
  annual_savings_micros bigint not null,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists reports_created_at_idx on reports (created_at desc);

-- Leads are stored separately from public reports. Never expose this table on the public URL.
create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  company text,
  role text,
  spend_band text,
  kind text not null default 'save_report',
  price_drop boolean not null default false,
  report_id text references reports (id),
  created_at timestamptz not null default now()
);

create index if not exists leads_created_at_idx on leads (created_at desc);

-- Daily LLM spend reservation. spend_micro_usd is reserved-then-reconciled.
create table if not exists llm_usage (
  day date primary key,
  spend_micro_usd bigint not null default 0,
  reserved_micro_usd bigint not null default 0,
  calls integer not null default 0
);

-- Per-IP hashed rate-limit counters (IP is hashed with IP_HASH_SALT before insert).
create table if not exists rate_limits (
  key text primary key,
  count integer not null default 0,
  reset_at timestamptz not null
);

alter table reports enable row level security;
alter table leads enable row level security;
alter table llm_usage enable row level security;
alter table rate_limits enable row level security;
