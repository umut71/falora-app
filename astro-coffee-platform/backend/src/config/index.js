'use strict';

require('dotenv').config();

const { SUPPORTED_LANGUAGES } = require('../utils/languageMap');

function required(name, fallback = undefined) {
  const value = process.env[name] ?? fallback;
  return value;
}

module.exports = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '4000', 10),
  appBaseUrl: process.env.APP_BASE_URL || 'http://localhost:4000',

  // When true, ALL external providers (RouteLLM, Google Vision, S3, TTS)
  // are forced into mock mode regardless of whether API keys are set.
  // Lets the whole platform run end-to-end with zero real credentials.
  mockMode: process.env.MOCK_MODE === 'true',

  db: {
    url: required('DATABASE_URL'),
    logging: process.env.DB_LOGGING === 'true',
  },

  redis: {
    // Redis/BullMQ are OPTIONAL. Only enabled when REDIS_URL is explicitly
    // set. When absent, the app falls back to inline (synchronous) job
    // processing so it still runs fully on platforms without Redis (e.g.
    // Render free tier without a Redis add-on).
    url: process.env.REDIS_URL || '',
    enabled: Boolean(process.env.REDIS_URL),
  },

  jwt: {
    accessSecret: required('JWT_ACCESS_SECRET'),
    refreshSecret: required('JWT_REFRESH_SECRET'),
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  },

  admin: {
    bootstrapEmail: process.env.ADMIN_BOOTSTRAP_EMAIL,
    bootstrapPassword: process.env.ADMIN_BOOTSTRAP_PASSWORD,
  },

  abacus: {
    apiKey: process.env.ABACUS_API_KEY,
    // ABACUS_BASE_URL is the documented variable name; ROUTELLM_BASE_URL is
    // kept as a backward-compatible alias for existing deployments.
    baseUrl:
      process.env.ABACUS_BASE_URL ||
      process.env.ROUTELLM_BASE_URL ||
      'https://routellm.abacus.ai/v1',
    // 'route-llm' auto-routes to a cost-appropriate model (Sonnet/GPT/Gemini)
    // and is used as the cheap default; premium escalates to a stronger
    // named model. See https://abacus.ai/help/developer-platform/route-llm
    // for the full, up-to-date model list (GET /v1/models).
    cheapModel: process.env.ROUTELLM_CHEAP_MODEL || 'route-llm',
    premiumModel: process.env.ROUTELLM_PREMIUM_MODEL || 'claude-sonnet-5',
  },

  vision: {
    apiKey: process.env.GOOGLE_VISION_API_KEY || '',
  },

  nsfw: {
    threshold: parseFloat(process.env.NSFW_CONFIDENCE_THRESHOLD || '0.75'),
  },

  storage: {
    endpoint: process.env.S3_ENDPOINT || undefined,
    region: process.env.S3_REGION || 'us-east-1',
    bucket: process.env.S3_BUCKET || 'astro-coffee-uploads',
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === 'true',
    publicBaseUrl: process.env.S3_PUBLIC_BASE_URL || '',
    // Local fallback used whenever MOCK_MODE=true or no S3 credentials are
    // configured, so uploads work with zero cloud dependency.
    localUploadsDir: process.env.LOCAL_UPLOADS_DIR || 'uploads',
  },

  tts: {
    provider: process.env.TTS_PROVIDER || 'mock',
  },

  // Supabase is the production Postgres + storage provider. Backend-only —
  // SUPABASE_SERVICE_ROLE_KEY must never be exposed to web/mobile clients.
  supabase: {
    url: process.env.SUPABASE_URL || '',
    anonKey: process.env.SUPABASE_ANON_KEY || '',
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
    storageBucket: process.env.SUPABASE_STORAGE_BUCKET || 'fortune-images',
    get configured() {
      return Boolean(this.url && this.serviceRoleKey);
    },
  },

  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10),
    max: parseInt(process.env.RATE_LIMIT_MAX || '10', 10),
    // Per-tier request ceilings within the same window. Anonymous/unknown
    // users get the FREE ceiling.
    tierMax: {
      FREE: parseInt(process.env.RATE_LIMIT_MAX_FREE || '10', 10),
      STARTER: parseInt(process.env.RATE_LIMIT_MAX_STARTER || '30', 10),
      PREMIUM: parseInt(process.env.RATE_LIMIT_MAX_PREMIUM || '60', 10),
      VIP: parseInt(process.env.RATE_LIMIT_MAX_VIP || '120', 10),
    },
  },

  ipGeo: {
    apiUrl: process.env.IP_GEO_API_URL || 'http://ip-api.com/json',
  },

  cors: {
    origins: (process.env.CORS_ORIGINS || '').split(',').filter(Boolean),
  },

  // Central, multi-provider payment configuration. Every secret is read
  // strictly from environment variables — never hard-coded, never logged.
  // A provider is only "enabled" (real sandbox calls) when its secret keys
  // are actually present; otherwise it silently falls back to a local mock
  // simulation so the checkout flow still works end-to-end in dev/CI.
  payments: {
    frontendUrl: process.env.FRONTEND_URL || process.env.APP_BASE_URL || 'http://localhost:5173',
    iyzico: {
      apiKey: process.env.IYZICO_API_KEY || '',
      secretKey: process.env.IYZICO_SECRET_KEY || '',
      baseUrl: process.env.IYZICO_BASE_URL || 'https://sandbox-api.iyzipay.com',
      get enabled() {
        return Boolean(this.apiKey && this.secretKey);
      },
    },
    stripe: {
      secretKey: process.env.STRIPE_SECRET_KEY || '',
      publishableKey: process.env.STRIPE_PUBLISHABLE_KEY || '',
      webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
      get enabled() {
        return Boolean(this.secretKey);
      },
    },
    googlePlay: {
      packageName: process.env.GOOGLE_PLAY_PACKAGE_NAME || '',
      // Path to a service-account JSON file OR the raw JSON string. Left
      // unset in every environment today — no real Play Console credentials
      // exist yet, so this provider only ever reaches an "architecture only"
      // placeholder path (see services/payments/googlePlay.service.js).
      serviceAccountJson: process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON || '',
      get enabled() {
        return Boolean(this.packageName && this.serviceAccountJson);
      },
    },
  },

  supportedLanguages: SUPPORTED_LANGUAGES,

  tiers: {
    FREE: { credits: 1, questions: 0, dailyReset: true },
    STARTER: { credits: 10, questions: 5, dailyReset: false },
    PREMIUM: { credits: 30, questions: 20, dailyReset: false },
    VIP: { credits: 100, questions: 100, dailyReset: false }, // 100 fal / 100 soru
  },
};
