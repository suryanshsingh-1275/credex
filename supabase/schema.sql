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

-- Atomic counters. Run once in the Supabase SQL editor.
create or replace function hit_rate_limit(p_key text, p_max int, p_window_ms bigint)
returns bigint language plpgsql set search_path = public as $$
declare r rate_limits;
begin
  insert into rate_limits as t (key, count, reset_at)
  values (p_key, 1, now() + p_window_ms * interval '1 millisecond')
  on conflict (key) do update set
    count = case when t.reset_at <= now() then 1 else t.count + 1 end,
    reset_at = case when t.reset_at <= now() then excluded.reset_at else t.reset_at end
  returning * into r;
  if r.count <= p_max then return 0; end if;
  return greatest(1, (extract(epoch from r.reset_at - now()) * 1000)::bigint);
end $$;

create or replace function reserve_llm_budget(p_day date, p_reserve bigint, p_cap bigint)
returns bigint language plpgsql set search_path = public as $$
declare total bigint;
begin
  insert into llm_usage (day) values (p_day) on conflict (day) do nothing;
  update llm_usage set reserved_micro_usd = reserved_micro_usd + p_reserve, calls = calls + 1
  where day = p_day and reserved_micro_usd + p_reserve <= p_cap
  returning reserved_micro_usd into total;
  if total is null then return -1; end if;
  return p_cap - total;
end $$;

revoke execute on function hit_rate_limit(text, int, bigint) from public, anon, authenticated;
revoke execute on function reserve_llm_budget(date, bigint, bigint) from public, anon, authenticated;
grant execute on function hit_rate_limit(text, int, bigint) to service_role;
grant execute on function reserve_llm_budget(date, bigint, bigint) to service_role;