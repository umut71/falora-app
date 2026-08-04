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
    // An explicit per-request override (query param or header) always wins,
    // even for authenticated users — this lets a client whose UI is only
    // available in one language (e.g. the current Turkish-only mobile app)
    // force consistent content language regardless of what was captured on
    // the user's profile at signup time.
    const explicitLang = (req.query.language || req.headers['x-user-language'] || '')
      .toString()
      .toLowerCase();
    const hasExplicitLang = config.supportedLanguages.includes(explicitLang);

    if (req.user) {
      req.locale = {
        language: hasExplicitLang ? explicitLang : req.user.language || 'en',
        country: req.user.country || 'US',
      };
      return next();
    }

    const headerLang = hasExplicitLang
      ? explicitLang
      : (req.headers['accept-language'] || '').split(',')[0].split('-')[0].toLowerCase();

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
