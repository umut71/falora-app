'use strict';

const config = require('../config');
const logger = require('../config/logger');
const { requestWithRetry } = require('./httpClient');

// Best-effort IP -> country lookup. Falls back gracefully to null so callers
// can default to 'US'. Uses a free tier API (ip-api.com) by default; swap the
// IP_GEO_API_URL env var for any compatible provider in production.
async function getCountryFromIp(ip) {
  try {
    if (!ip || ip === '127.0.0.1' || ip === '::1') return null;

    const { data } = await requestWithRetry(
      { method: 'GET', url: `${config.ipGeo.apiUrl}/${ip}`, timeout: 3000 },
      { retries: 1 }
    );

    return data?.countryCode || null;
  } catch (err) {
    logger.warn('IP geolocation lookup failed', { error: err.message });
    return null;
  }
}

// Simple country -> default currency mapping used when a user hasn't set one.
const COUNTRY_CURRENCY_MAP = {
  US: 'USD',
  TR: 'TRY',
  DE: 'EUR',
  FR: 'EUR',
  ES: 'EUR',
  GB: 'GBP',
};

function getCurrencyForCountry(country) {
  return COUNTRY_CURRENCY_MAP[country] || 'USD';
}

module.exports = { getCountryFromIp, getCurrencyForCountry };
