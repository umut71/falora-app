'use strict';

const IORedis = require('ioredis');
const config = require('./index');
const logger = require('./logger');

let connection;

// Returns null when Redis is not configured (REDIS_URL unset) so callers
// can gracefully fall back to inline processing instead of crashing.
function getRedisConnection() {
  if (!config.redis.enabled) {
    return null;
  }

  if (!connection) {
    connection = new IORedis(config.redis.url, {
      maxRetriesPerRequest: null,
    });

    connection.on('error', (err) => {
      logger.error('Redis connection error', { error: err.message });
    });

    connection.on('connect', () => {
      logger.info('Redis connected');
    });
  }

  return connection;
}

module.exports = { getRedisConnection };
