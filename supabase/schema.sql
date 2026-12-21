-- Compatibility copy of supabase/migrations/0001_init.sql for the SQL editor.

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

create table if not exists llm_usage (
  day date primary key,
  spend_micro_usd bigint not null default 0,
  reserved_micro_usd bigint not null default 0,
  calls integer not null default 0
);

create table if not exists rate_limits (
  key text primary key,
  count integer not null default 0,
  reset_at timestamptz not null
);

alter table reports enable row level security;
alter table leads enable row level security;
alter table llm_usage enable row level security;
alter table rate_limits enable row level security;
