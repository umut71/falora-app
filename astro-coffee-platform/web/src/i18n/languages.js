// Languages the platform can generate horoscope/fortune content in.
// Keep this list in sync with backend/src/utils/languageMap.js.
export const LANGUAGE_OPTIONS = [
  { code: 'en', label: 'English' },
  { code: 'tr', label: 'Türkçe' },
  { code: 'es', label: 'Español' },
  { code: 'de', label: 'Deutsch' },
  { code: 'fr', label: 'Français' },
  { code: 'it', label: 'Italiano' },
  { code: 'pt', label: 'Português' },
  { code: 'ru', label: 'Русский' },
  { code: 'ar', label: 'العربية' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'ja', label: '日本語' },
  { code: 'ko', label: '한국어' },
  { code: 'zh', label: '中文' },
  { code: 'nl', label: 'Nederlands' },
  { code: 'pl', label: 'Polski' },
  { code: 'el', label: 'Ελληνικά' },
  { code: 'sv', label: 'Svenska' },
  { code: 'id', label: 'Bahasa Indonesia' },
  { code: 'vi', label: 'Tiếng Việt' },
  { code: 'th', label: 'ไทย' },
];

const SUPPORTED_CODES = LANGUAGE_OPTIONS.map((o) => o.code);

// Best-effort default language + country detection from the browser's
// locale (e.g. "tr-TR", "de-DE"). Falls back to en/US when the browser's
// language isn't one we support.
export function detectDefaultLocale() {
  try {
    const raw = (navigator.language || navigator.languages?.[0] || 'en-US').toLowerCase();
    const [lang, region] = raw.split('-');
    const language = SUPPORTED_CODES.includes(lang) ? lang : 'en';
    const country = region ? region.toUpperCase() : 'US';
    return { language, country };
  } catch {
    return { language: 'en', country: 'US' };
  }
}
