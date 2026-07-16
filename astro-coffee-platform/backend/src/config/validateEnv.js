'use strict';

const logger = require('./logger');
const config = require('./index');

// Startup validation: never crash in MOCK_MODE (the whole point is that the
// product must run with zero real API keys). In non-mock mode, log clear,
// actionable warnings for every missing integration so an operator knows
// what to configure — but never log secret values themselves.
function validateEnv() {
  if (!config.jwt.accessSecret || !config.jwt.refreshSecret) {
    logger.warn('JWT_ACCESS_SECRET / JWT_REFRESH_SECRET not set — using insecure defaults is NOT safe for production.');
  }

  if (!config.db.url) {
    logger.error('DATABASE_URL is not set. The server cannot start without a database connection string.');
  }

  if (config.mockMode) {
    logger.info('MOCK_MODE=true — running with mock AI/Vision/TTS/storage. No real API keys required.');
    return;
  }

  if (!config.abacus.apiKey) {
    logger.warn('MOCK_MODE=false but ABACUS_API_KEY is missing — LLM generation will fail. Set ABACUS_API_KEY or enable MOCK_MODE.');
  }
  if (!config.vision.apiKey) {
    logger.warn('MOCK_MODE=false but GOOGLE_VISION_API_KEY is missing — image analysis will use degraded mock output.');
  }
  if (config.tts.provider !== 'mock' && config.tts.provider) {
    logger.info(`TTS provider configured as "${config.tts.provider}".`);
  }
  if (!config.supabase.configured && !config.storage.accessKeyId) {
    logger.warn('Neither Supabase nor S3 storage is configured — falling back to local disk storage (backend/uploads). This is fine for a single instance but not durable on ephemeral hosts like Render.');
  }
  if (!config.redis.enabled) {
    logger.info('REDIS_URL not set — background jobs will run inline (synchronously) instead of via BullMQ.');
  }
}

module.exports = validateEnv;
