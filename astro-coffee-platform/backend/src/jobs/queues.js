'use strict';

const { Queue } = require('bullmq');
const config = require('../config');
const logger = require('../config/logger');
const { getRedisConnection } = require('../config/redis');

const connection = getRedisConnection();

// fortuneQueue is null when Redis is not configured. All callers must check
// for this and fall back to inline processing (see fortune.controller.js /
// admin.controller.js).
const fortuneQueue = config.redis.enabled ? new Queue('fortune-processing', { connection }) : null;

if (!fortuneQueue) {
  logger.info('BullMQ disabled (no REDIS_URL) — fortune jobs will process inline.');
}

module.exports = { fortuneQueue, connection, queueEnabled: Boolean(fortuneQueue) };

