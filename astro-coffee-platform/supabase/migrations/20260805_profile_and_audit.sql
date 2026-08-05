-- =============================================================================
-- Mevcut Supabase projeleri için ek migration (idempotent — tekrar
-- çalıştırılması güvenlidir). Supabase SQL Editor'da çalıştırın.
--
-- 1) users tablosuna profil alanları: avatar_url, bio, timezone
-- 2) audit_logs tablosunu Sequelize modeliyle uyumlu hale getirir
--    (admin_user_id, target_type, target_id, payload)
-- =============================================================================

alter table users add column if not exists avatar_url varchar(500);
alter table users add column if not exists bio varchar(500);
alter table users add column if not exists timezone varchar(64);

-- fortunes tablosunda eksik olabilen kredi kolonları (Sequelize modeli bekliyor)
alter table fortunes add column if not exists credit_charged boolean not null default false;
alter table fortunes add column if not exists credit_refunded boolean not null default false;

-- audit_logs yoksa oluştur
create table if not exists audit_logs (
  id uuid primary key default uuid_generate_v4(),
  admin_user_id uuid references users(id) on delete set null,
  action varchar(100) not null,
  target_type varchar(50),
  target_id varchar(255),
  payload jsonb,
  created_at timestamptz not null default now()
);

-- Eski şemadan (actor_user_id/details) gelen kurulumlar için kolonları hizala
alter table audit_logs add column if not exists admin_user_id uuid references users(id) on delete set null;
alter table audit_logs add column if not exists target_type varchar(50);
alter table audit_logs add column if not exists target_id varchar(255);
alter table audit_logs add column if not exists payload jsonb;

create index if not exists idx_audit_logs_admin_user_id on audit_logs(admin_user_id);
create index if not exists idx_audit_logs_action on audit_logs(action);
