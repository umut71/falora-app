'use strict';

// Central list of languages the platform can generate horoscope/fortune
// content in. The LLM is prompted with the human-readable language name
// (e.g. "Write in German"), so adding a language here is enough to make
// the content pipeline (horoscope cron + fortune worker) produce it -
// no translation files needed for LLM-generated content.
//
// UI strings (buttons, menus, error messages) are a separate concern -
// see backend/src/i18n/*.json - and currently only exist for en/tr/es.
// Any language below without a UI translation file falls back to English
// UI text automatically (see backend/src/i18n/index.js).
const LANGUAGE_NAMES = {
  en: 'English',
  tr: 'Turkish',
  es: 'Spanish',
  de: 'German',
  fr: 'French',
  it: 'Italian',
  pt: 'Portuguese',
  ru: 'Russian',
  ar: 'Arabic',
  hi: 'Hindi',
  ja: 'Japanese',
  ko: 'Korean',
  zh: 'Chinese',
  nl: 'Dutch',
  pl: 'Polish',
  el: 'Greek',
  sv: 'Swedish',
  id: 'Indonesian',
  vi: 'Vietnamese',
  th: 'Thai',
};

// Best-effort country (ISO 3166-1 alpha-2) -> default language mapping.
// Used to auto-select a language for a user/request based on their
// country when no explicit language preference is available (e.g. a
// guest request identified only by IP geolocation).
const COUNTRY_LANGUAGE_MAP = {
  US: 'en', GB: 'en', CA: 'en', AU: 'en', NZ: 'en', IE: 'en', ZA: 'en', IN: 'hi',
  TR: 'tr',
  ES: 'es', MX: 'es', AR: 'es', CO: 'es', CL: 'es', PE: 'es', VE: 'es', EC: 'es', UY: 'es', GT: 'es', CR: 'es', PA: 'es', DO: 'es', BO: 'es', PY: 'es', SV: 'es', HN: 'es', NI: 'es',
  DE: 'de', AT: 'de', CH: 'de', LI: 'de',
  FR: 'fr', BE: 'fr', LU: 'fr', MC: 'fr',
  IT: 'it', SM: 'it', VA: 'it',
  PT: 'pt', BR: 'pt', AO: 'pt', MZ: 'pt',
  RU: 'ru', BY: 'ru', KZ: 'ru', KG: 'ru',
  SA: 'ar', AE: 'ar', EG: 'ar', QA: 'ar', KW: 'ar', OM: 'ar', BH: 'ar', JO: 'ar', LB: 'ar', IQ: 'ar', MA: 'ar', TN: 'ar', DZ: 'ar', LY: 'ar',
  JP: 'ja',
  KR: 'ko',
  CN: 'zh', TW: 'zh', HK: 'zh', SG: 'zh',
  NL: 'nl',
  PL: 'pl',
  GR: 'el', CY: 'el',
  SE: 'sv',
  ID: 'id',
  VN: 'vi',
  TH: 'th',
};

function getLanguageForCountry(country) {
  return COUNTRY_LANGUAGE_MAP[(country || '').toUpperCase()] || 'en';
}

module.exports = {
  LANGUAGE_NAMES,
  COUNTRY_LANGUAGE_MAP,
  SUPPORTED_LANGUAGES: Object.keys(LANGUAGE_NAMES),
  getLanguageForCountry,
};
