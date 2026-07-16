'use strict';

const axios = require('axios');
const logger = require('../config/logger');

// Generic HTTP client wrapper with exponential-backoff retries for transient
// failures (network errors, 429, 5xx). Used by all external API integrations
// (Abacus RouteLLM, Google Vision, IP geolocation, etc.).
async function requestWithRetry(config, { retries = 3, baseDelayMs = 500 } = {}) {
  let attempt = 0;
  let lastError;

  while (attempt <= retries) {
    try {
      const response = await axios(config);
      return response;
    } catch (err) {
      lastError = err;
      const status = err.response?.status;
      const isRetryable = !status || status === 429 || status >= 500;

      if (!isRetryable || attempt === retries) {
        break;
      }

      const delay = baseDelayMs * Math.pow(2, attempt);
      logger.warn('External request failed, retrying', {
        url: config.url,
        attempt: attempt + 1,
        delay,
        status,
      });
      await new Promise((resolve) => setTimeout(resolve, delay));
      attempt += 1;
    }
  }

  throw lastError;
}

module.exports = { requestWithRetry };
