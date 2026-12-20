create table if not exists leads (
  id bigint generated always as identity primary key,
  email text not null,
  company text,
  kind text not null default 'price_drop',
  created_at timestamptz not null default now()
);

create unique index if not exists leads_email_kind_unique
  on leads (lower(email), kind);