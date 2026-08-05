-- =============================================================================
-- Astro & Coffee Fortune — Supabase Postgres Schema
-- =============================================================================
-- Paste this entire file into the Supabase SQL Editor (Project > SQL Editor >
-- New query) and click "Run". It is idempotent — safe to re-run.
--
-- This schema mirrors the existing Sequelize models exactly (see
-- backend/src/models/*.model.js) so the Node backend's ORM queries continue
-- to work unchanged against Supabase Postgres. `sequelize.sync()` /
-- `sequelize-cli db:migrate` will detect these tables already exist and will
-- not conflict with them.
-- =============================================================================

create extension if not exists "uuid-ossp";
create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- users
-- ---------------------------------------------------------------------------
create table if not exists users (
  id uuid primary key default uuid_generate_v4(),
  email varchar(255) not null unique,
  password_hash varchar(255) not null,
  display_name varchar(120),
  avatar_url varchar(500),
  bio varchar(500),
  timezone varchar(64),
  language varchar(10) not null default 'en',
  country varchar(2) not null default 'US',
  currency varchar(3) not null default 'USD',
  device_id varchar(255),
  subscription_tier varchar(20) not null default 'FREE',
  remaining_credits integer not null default 1,
  remaining_questions integer not null default 0,
  last_free_fortune_at timestamptz,
  is_admin boolean not null default false,
  is_active boolean not null default true,
  refresh_token_hash varchar(255),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Mevcut kurulumlar için eksik kolonları tamamla (idempotent)
alter table users add column if not exists avatar_url varchar(500);
alter table users add column if not exists bio varchar(500);
alter table users add column if not exists timezone varchar(64);

-- ---------------------------------------------------------------------------
-- subscriptions
-- ---------------------------------------------------------------------------
create table if not exists subscriptions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  tier varchar(20) not null,
  status varchar(20) not null default 'ACTIVE',
  price_local numeric(10, 2) not null,
  currency varchar(3) not null,
  tax_amount numeric(10, 2) not null default 0,
  commission_amount numeric(10, 2) not null default 0,
  payment_provider varchar(30) not null default 'MOCK',
  provider_ref varchar(255),
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists idx_subscriptions_user_id on subscriptions(user_id);

-- ---------------------------------------------------------------------------
-- credit_transactions (usage-credit ledger)
-- ---------------------------------------------------------------------------
create table if not exists credit_transactions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  type varchar(20) not null,
  amount integer not null,
  reason varchar(255),
  balance_after integer not null,
  created_by varchar(20) not null default 'SYSTEM',
  created_at timestamptz not null default now()
);
create index if not exists idx_credit_transactions_user_id on credit_transactions(user_id);

-- ---------------------------------------------------------------------------
-- horoscopes — unique per (sign, language, for_date) so the daily cron
-- (and any manual admin re-trigger) can never create duplicates.
-- ---------------------------------------------------------------------------
create table if not exists horoscopes (
  id uuid primary key default uuid_generate_v4(),
  sign varchar(20) not null,
  language varchar(10) not null,
  for_date date not null,
  content text not null,
  model_used varchar(50) not null,
  created_at timestamptz not null default now()
);
create unique index if not exists uq_horoscopes_sign_lang_date
  on horoscopes(sign, language, for_date);

-- ---------------------------------------------------------------------------
-- fortunes — coffee-cup readings. image_url may point to a local /uploads
-- URL (mock mode) or a Supabase Storage public URL (fortune-images bucket).
-- ---------------------------------------------------------------------------
create table if not exists fortunes (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  image_url varchar(500) not null,
  status varchar(20) not null default 'PENDING',
  vision_json jsonb,
  draft_text text,
  final_text text,
  language varchar(10) not null default 'en',
  model_tier_used varchar(20) default 'CHEAP',
  quality_score numeric(4, 2),
  quality_meta jsonb,
  tts_url varchar(500),
  error_message varchar(500),
  credit_charged boolean not null default false,
  credit_refunded boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_fortunes_user_id on fortunes(user_id);
create index if not exists idx_fortunes_status on fortunes(status);

-- Mevcut kurulumlar için eksik kolonları tamamla (idempotent)
alter table fortunes add column if not exists credit_charged boolean not null default false;
alter table fortunes add column if not exists credit_refunded boolean not null default false;

-- ---------------------------------------------------------------------------
-- star_charts — natal/star chart readings.
-- ---------------------------------------------------------------------------
create table if not exists star_charts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  birth_date date not null,
  birth_time varchar(10),
  birth_place varchar(255),
  latitude numeric(9, 6),
  longitude numeric(9, 6),
  status varchar(20) not null default 'PENDING',
  chart_json jsonb,
  interpretation text,
  language varchar(10) not null default 'en',
  error_message varchar(500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_star_charts_user_id on star_charts(user_id);

-- ---------------------------------------------------------------------------
-- payments — one row per payment attempt across all providers.
-- ---------------------------------------------------------------------------
create table if not exists payments (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  provider varchar(30) not null,
  provider_ref varchar(255),
  package_code varchar(50),
  credits_granted integer not null default 0,
  questions_granted integer not null default 0,
  amount_gross numeric(10, 2) not null default 0,
  amount_net numeric(10, 2) not null default 0,
  commission_amount numeric(10, 2) not null default 0,
  tax_amount numeric(10, 2) not null default 0,
  currency varchar(3) not null default 'USD',
  status varchar(20) not null default 'PENDING',
  raw_payload jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_payments_user_id on payments(user_id);
create index if not exists idx_payments_status on payments(status);

-- ---------------------------------------------------------------------------
-- pricing_table — per tier/country pricing (tax + commission rates included).
-- ---------------------------------------------------------------------------
create table if not exists pricing_table (
  id uuid primary key default uuid_generate_v4(),
  tier varchar(20) not null,
  country varchar(2) not null,
  currency varchar(3) not null,
  base_price numeric(10, 2) not null,
  tax_rate numeric(5, 4) not null default 0,
  commission_rate numeric(5, 4) not null default 0.3,
  created_at timestamptz not null default now()
);
create unique index if not exists uq_pricing_tier_country on pricing_table(tier, country);

-- ---------------------------------------------------------------------------
-- audit_logs — additive table for admin action auditing (does not replace
-- or conflict with any existing model; the backend may write to it
-- opportunistically, but its absence never breaks core functionality).
-- ---------------------------------------------------------------------------
create table if not exists audit_logs (
  id uuid primary key default uuid_generate_v4(),
  admin_user_id uuid references users(id) on delete set null,
  action varchar(100) not null,
  target_type varchar(50),
  target_id varchar(255),
  payload jsonb,
  created_at timestamptz not null default now()
);
create index if not exists idx_audit_logs_admin_user_id on audit_logs(admin_user_id);
create index if not exists idx_audit_logs_action on audit_logs(action);

-- ---------------------------------------------------------------------------
-- Seed default pricing (matches backend/src/db/seed.sql — safe if it
-- already ran via psql; ON CONFLICT keeps this idempotent).
-- ---------------------------------------------------------------------------
insert into pricing_table (tier, country, currency, base_price, tax_rate, commission_rate) values
('STARTER', 'US', 'USD', 4.99,  0.20, 0.15),
('PREMIUM', 'US', 'USD', 9.99,  0.20, 0.15),
('VIP',     'US', 'USD', 19.99, 0.20, 0.15),
('STARTER', 'TR', 'TRY', 49.99,  0.20, 0.15),
('PREMIUM', 'TR', 'TRY', 129.99, 0.20, 0.15),
('VIP',     'TR', 'TRY', 299.99, 0.20, 0.15),
('STARTER', 'DE', 'EUR', 4.49,  0.19, 0.15),
('PREMIUM', 'DE', 'EUR', 8.99,  0.19, 0.15),
('VIP',     'DE', 'EUR', 17.99, 0.19, 0.15),
('STARTER', 'GB', 'GBP', 3.99,  0.20, 0.15),
('PREMIUM', 'GB', 'GBP', 7.99,  0.20, 0.15),
('VIP',     'GB', 'GBP', 15.99, 0.20, 0.15)
on conflict (tier, country) do nothing;

-- =============================================================================
-- Storage bucket (fortune-images)
-- =============================================================================
-- Run once. Creates a PUBLIC bucket so generated fortune images can be
-- displayed directly by the web/mobile apps without a signed-URL round trip.
insert into storage.buckets (id, name, public)
values ('fortune-images', 'fortune-images', true)
on conflict (id) do nothing;

-- NOT: Postgres "create policy if not exists" desteklemez; idempotentlik
-- için önce drop policy if exists, sonra create policy kullanıyoruz.
drop policy if exists "fortune-images public read" on storage.objects;
create policy "fortune-images public read"
  on storage.objects for select
  using (bucket_id = 'fortune-images');

drop policy if exists "fortune-images service role write" on storage.objects;
create policy "fortune-images service role write"
  on storage.objects for insert
  with check (bucket_id = 'fortune-images' and auth.role() = 'service_role');

-- =============================================================================
-- Row Level Security (RLS)
-- =============================================================================
-- The backend connects to Supabase Postgres directly via DATABASE_URL using
-- Sequelize with a privileged role, so RLS does not block normal app
-- operation. These policies matter only if Supabase Auth / PostgREST /
-- anon-key access is enabled later for direct client queries — they ensure
-- users can only ever see their own rows, and all administrative writes
-- require the service-role key (never exposed to web/mobile clients).

alter table users enable row level security;
alter table subscriptions enable row level security;
alter table credit_transactions enable row level security;
alter table fortunes enable row level security;
alter table star_charts enable row level security;
alter table payments enable row level security;
alter table horoscopes enable row level security;
alter table pricing_table enable row level security;
alter table audit_logs enable row level security;

drop policy if exists "users select own row" on users;
create policy "users select own row"
  on users for select using (auth.uid() = id);
drop policy if exists "users service role full access" on users;
create policy "users service role full access"
  on users for all using (auth.role() = 'service_role');

drop policy if exists "subscriptions select own rows" on subscriptions;
create policy "subscriptions select own rows"
  on subscriptions for select using (auth.uid() = user_id);
drop policy if exists "subscriptions service role full access" on subscriptions;
create policy "subscriptions service role full access"
  on subscriptions for all using (auth.role() = 'service_role');

drop policy if exists "credit_transactions select own rows" on credit_transactions;
create policy "credit_transactions select own rows"
  on credit_transactions for select using (auth.uid() = user_id);
drop policy if exists "credit_transactions service role full access" on credit_transactions;
create policy "credit_transactions service role full access"
  on credit_transactions for all using (auth.role() = 'service_role');

drop policy if exists "fortunes select own rows" on fortunes;
create policy "fortunes select own rows"
  on fortunes for select using (auth.uid() = user_id);
drop policy if exists "fortunes service role full access" on fortunes;
create policy "fortunes service role full access"
  on fortunes for all using (auth.role() = 'service_role');

drop policy if exists "star_charts select own rows" on star_charts;
create policy "star_charts select own rows"
  on star_charts for select using (auth.uid() = user_id);
drop policy if exists "star_charts service role full access" on star_charts;
create policy "star_charts service role full access"
  on star_charts for all using (auth.role() = 'service_role');

drop policy if exists "payments select own rows" on payments;
create policy "payments select own rows"
  on payments for select using (auth.uid() = user_id);
drop policy if exists "payments service role full access" on payments;
create policy "payments service role full access"
  on payments for all using (auth.role() = 'service_role');

-- Horoscopes and pricing are public reference data (no per-user ownership).
drop policy if exists "horoscopes public read" on horoscopes;
create policy "horoscopes public read"
  on horoscopes for select using (true);
drop policy if exists "horoscopes service role write" on horoscopes;
create policy "horoscopes service role write"
  on horoscopes for all using (auth.role() = 'service_role');

drop policy if exists "pricing_table public read" on pricing_table;
create policy "pricing_table public read"
  on pricing_table for select using (true);
drop policy if exists "pricing_table service role write" on pricing_table;
create policy "pricing_table service role write"
  on pricing_table for all using (auth.role() = 'service_role');

drop policy if exists "audit_logs service role only" on audit_logs;
create policy "audit_logs service role only"
  on audit_logs for all using (auth.role() = 'service_role');
