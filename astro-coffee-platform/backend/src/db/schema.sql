-- ============================================================
-- Astro & Coffee Fortune Platform - PostgreSQL Schema
-- Run manually for quick bootstrap, or rely on Sequelize migrations
-- in src/db/migrations/ for versioned deploys.
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ---------------------------------------------------------------
-- USERS
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email               VARCHAR(255) UNIQUE NOT NULL,
    password_hash       VARCHAR(255) NOT NULL,
    display_name        VARCHAR(120),
    language            VARCHAR(10)  NOT NULL DEFAULT 'en',
    country             VARCHAR(2)   NOT NULL DEFAULT 'US',
    currency            VARCHAR(3)   NOT NULL DEFAULT 'USD',
    device_id           VARCHAR(255),
    subscription_tier   VARCHAR(20)  NOT NULL DEFAULT 'FREE'
                         CHECK (subscription_tier IN ('FREE','STARTER','PREMIUM','VIP')),
    remaining_credits    INTEGER NOT NULL DEFAULT 1,
    remaining_questions  INTEGER NOT NULL DEFAULT 0,
    last_free_fortune_at TIMESTAMPTZ,
    is_admin            BOOLEAN NOT NULL DEFAULT FALSE,
    is_active           BOOLEAN NOT NULL DEFAULT TRUE,
    refresh_token_hash   VARCHAR(255),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- ---------------------------------------------------------------
-- SUBSCRIPTIONS (purchase history / active plan)
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS subscriptions (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    tier            VARCHAR(20) NOT NULL CHECK (tier IN ('STARTER','PREMIUM','VIP')),
    status          VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'
                    CHECK (status IN ('ACTIVE','CANCELLED','EXPIRED')),
    price_local     NUMERIC(10,2) NOT NULL,
    currency        VARCHAR(3) NOT NULL,
    tax_amount      NUMERIC(10,2) NOT NULL DEFAULT 0,
    commission_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
    payment_provider VARCHAR(30) NOT NULL DEFAULT 'MOCK',
    provider_ref    VARCHAR(255),
    starts_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ends_at         TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_user ON subscriptions(user_id);

-- ---------------------------------------------------------------
-- CREDIT TRANSACTIONS (audit trail for credits/questions)
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS credit_transactions (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type          VARCHAR(20) NOT NULL CHECK (type IN ('CREDIT_ADD','CREDIT_DEDUCT','QUESTION_ADD','QUESTION_DEDUCT')),
    amount        INTEGER NOT NULL,
    reason        VARCHAR(255),
    balance_after INTEGER NOT NULL,
    created_by    VARCHAR(20) NOT NULL DEFAULT 'SYSTEM' CHECK (created_by IN ('SYSTEM','ADMIN','USER')),
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_credit_tx_user ON credit_transactions(user_id);

-- ---------------------------------------------------------------
-- HOROSCOPES (cached per day / sign / language)
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS horoscopes (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sign        VARCHAR(20) NOT NULL,
    language    VARCHAR(10) NOT NULL,
    for_date    DATE NOT NULL,
    content     TEXT NOT NULL,
    model_used  VARCHAR(50) NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(sign, language, for_date)
);

CREATE INDEX IF NOT EXISTS idx_horoscopes_lookup ON horoscopes(for_date, sign, language);

-- ---------------------------------------------------------------
-- FORTUNES (coffee cup readings pipeline results)
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS fortunes (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    image_url       VARCHAR(500) NOT NULL,
    status          VARCHAR(20) NOT NULL DEFAULT 'PENDING'
                    CHECK (status IN ('PENDING','PROCESSING','COMPLETED','FAILED','REJECTED_NSFW')),
    vision_json     JSONB,
    draft_text      TEXT,
    final_text      TEXT,
    language        VARCHAR(10) NOT NULL DEFAULT 'en',
    model_tier_used VARCHAR(20) DEFAULT 'CHEAP' CHECK (model_tier_used IN ('CHEAP','PREMIUM')),
    quality_score   NUMERIC(4,2),
    quality_meta    JSONB,
    tts_url         VARCHAR(500),
    error_message   VARCHAR(500),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_fortunes_user ON fortunes(user_id);
CREATE INDEX IF NOT EXISTS idx_fortunes_status ON fortunes(status);

-- ---------------------------------------------------------------
-- PRICING TABLE (localized price per tier per country)
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pricing_table (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tier          VARCHAR(20) NOT NULL CHECK (tier IN ('STARTER','PREMIUM','VIP')),
    country       VARCHAR(2) NOT NULL,
    currency      VARCHAR(3) NOT NULL,
    base_price    NUMERIC(10,2) NOT NULL,
    tax_rate      NUMERIC(5,4) NOT NULL DEFAULT 0,
    commission_rate NUMERIC(5,4) NOT NULL DEFAULT 0.30,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(tier, country)
);

CREATE INDEX IF NOT EXISTS idx_pricing_lookup ON pricing_table(tier, country);
