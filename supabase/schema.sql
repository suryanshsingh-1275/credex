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