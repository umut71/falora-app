'use strict';

const express = require('express');
const { sequelize } = require('../config/database');
const { getRedisConnection } = require('../config/redis');
const config = require('../config');
const authMiddleware = require('../middleware/auth.middleware');
const adminAuthMiddleware = require('../middleware/adminAuth.middleware');

const router = express.Router();

// GET /health — liveness/readiness probe. Reports DB, Redis (optional),
// storage mode and mock-mode so Render/uptime monitors and operators can
// see the real state of every dependency at a glance.
router.get('/health', async (req, res) => {
  const status = {
    server: 'ok',
    database: 'unknown',
    redis: config.redis.enabled ? 'unknown' : 'disabled',
    storage: config.supabase.configured ? 'supabase' : config.storage.accessKeyId ? 's3' : 'local',
    mock_mode: config.mockMode,
  };

  try {
    await sequelize.authenticate();
    status.database = 'ok';
  } catch {
    status.database = 'error';
  }

  if (config.redis.enabled) {
    try {
      await getRedisConnection().ping();
      status.redis = 'ok';
    } catch {
      status.redis = 'error';
    }
  }

  // Redis being intentionally disabled is NOT an unhealthy state — inline
  // processing is a supported fallback mode.
  const healthy = status.database === 'ok' && status.redis !== 'error';
  res.status(healthy ? 200 : 503).json({ success: healthy, data: status });
});

// GET /metrics — basic usage counters. Protected (admin-only) since counts
// can be considered sensitive business data.
router.get('/metrics', authMiddleware, adminAuthMiddleware, async (req, res) => {
  const { User, Fortune } = require('../models');

  const [userCount, fortuneCount] = await Promise.all([User.count(), Fortune.count()]);

  res.json({
    success: true,
    data: {
      uptime_seconds: process.uptime(),
      memory_usage: process.memoryUsage(),
      total_users: userCount,
      total_fortunes: fortuneCount,
    },
  });
});

module.exports = router;
