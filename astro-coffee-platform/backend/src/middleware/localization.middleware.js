'use strict';

const config = require('../config');
const { getCountryFromIp } = require('../services/localization.service');
const { getLanguageForCountry } = require('../utils/languageMap');

// Detects language & country for the current request:
// 1. Explicit user profile (if authenticated) takes priority.
// 2. Otherwise an explicit Accept-Language/X-User-Language header.
// 3. Otherwise the language is derived automatically from the request's
//    IP-geolocated (or X-User-Country header) country, so every country
//    gets content in its own language by default.
// Attaches req.locale = { language, country }.
async function localizationMiddleware(req, res, next) {
  try {
    if (req.user) {
      req.locale = {
        language: req.user.language || 'en',
        country: req.user.country || 'US',
      };
      return next();
    }

    const headerLang = (req.headers['x-user-language'] || req.headers['accept-language'] || '')
      .split(',')[0]
      .split('-')[0]
      .toLowerCase();

    const ip =
      req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket.remoteAddress;

    const country = req.headers['x-user-country'] || (await getCountryFromIp(ip)) || 'US';

    const language = config.supportedLanguages.includes(headerLang)
      ? headerLang
      : getLanguageForCountry(country);

    req.locale = { language, country };
    next();
  } catch (err) {
    req.locale = { language: 'en', country: 'US' };
    next();
  }
}

module.exports = localizationMiddleware;
