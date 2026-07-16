'use strict';

const rateLimit = require('express-rate-limit');
const config = require('../config');

// Per-user (falls back to per-IP) sliding window rate limiter. The request
// ceiling scales with the authenticated user's subscription tier so paying
// customers are not throttled as aggressively as free users.
const rateLimitMiddleware = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: (req) => {
    const tier = req.user?.subscription_tier;
    return config.rateLimit.tierMax[tier] || config.rateLimit.tierMax.FREE;
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => (req.user ? `user:${req.user.id}` : `ip:${req.ip}`),
  message: {
    success: false,
    message: 'Too many requests, please slow down and try again shortly.',
  },
});

module.exports = rateLimitMiddleware;

