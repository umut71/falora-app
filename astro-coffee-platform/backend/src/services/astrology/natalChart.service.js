'use strict';

const axios = require('axios');
const Astronomy = require('astronomy-engine');

const ZODIAC_SIGNS = [
  'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo',
  'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces',
];

const PLANET_BODIES = {
  mercury: Astronomy.Body.Mercury,
  venus: Astronomy.Body.Venus,
  mars: Astronomy.Body.Mars,
  jupiter: Astronomy.Body.Jupiter,
  saturn: Astronomy.Body.Saturn,
  uranus: Astronomy.Body.Uranus,
  neptune: Astronomy.Body.Neptune,
  pluto: Astronomy.Body.Pluto,
};

// Free, key-less place lookup (city/country -> lat/lon + IANA timezone).
// Open-Meteo's geocoding API is not an astrology service, so it does not
// violate the "no paid astrology API" constraint — it is only used to turn
// a place name into coordinates + timezone for the astronomical calculation
// that happens locally below.
async function geocodeOnce(query) {
  const res = await axios.get('https://geocoding-api.open-meteo.com/v1/search', {
    params: { name: query, count: 1, language: 'en', format: 'json' },
    timeout: 8000,
  });
  return res.data?.results?.[0] || null;
}

// Open-Meteo's search only matches on a single place-name token (no "City,
// Country" combos), so we progressively try: the full string, then each
// comma-separated segment from the most specific (first) to the least.
async function geocodePlace(placeName) {
  const candidates = [placeName.trim()];
  placeName
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .forEach((part) => {
      if (!candidates.includes(part)) candidates.push(part);
    });

  let result = null;
  for (const candidate of candidates) {
    result = await geocodeOnce(candidate);
    if (result) break;
  }
  if (!result) return null;

  return {
    lat: result.latitude,
    lon: result.longitude,
    timezone: result.timezone,
    displayName: [result.name, result.admin1, result.country].filter(Boolean).join(', '),
  };
}

// Returns the UTC offset (in minutes) that `timeZone` observes at `date`.
function getOffsetMinutes(date, timeZone) {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const parts = dtf.formatToParts(date).reduce((acc, p) => {
    acc[p.type] = p.value;
    return acc;
  }, {});
  const asUtc = Date.UTC(
    Number(parts.year), Number(parts.month) - 1, Number(parts.day),
    Number(parts.hour), Number(parts.minute), Number(parts.second)
  );
  return (asUtc - date.getTime()) / 60000;
}

// Converts a local wall-clock birth date/time in a given IANA timezone into
// an absolute UTC Date, without needing moment-timezone/luxon (uses the
// Node/ICU built-in Intl API only). Converges in 2 iterations in practice.
function localBirthToUtc(dateStr, timeStr, timeZone) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = timeStr.split(':').map(Number);
  const utcGuessMs = Date.UTC(y, m - 1, d, hh, mm, 0);
  let date = new Date(utcGuessMs);

  for (let i = 0; i < 3; i++) {
    const offsetMinutes = getOffsetMinutes(date, timeZone);
    date = new Date(utcGuessMs - offsetMinutes * 60000);
  }
  return date;
}

function signFromLongitude(elonDeg) {
  const norm = ((elonDeg % 360) + 360) % 360;
  const index = Math.floor(norm / 30);
  return {
    sign: ZODIAC_SIGNS[index],
    degree: Math.round((norm - index * 30) * 100) / 100,
    longitude: Math.round(norm * 100) / 100,
  };
}

function calcChart({ date, time, lat, lon, timezone }) {
  const utcDate = localBirthToUtc(date, time, timezone);
  const astroTime = Astronomy.MakeTime(utcDate);

  const sunPos = Astronomy.SunPosition(utcDate);
  const moonPos = Astronomy.EclipticGeoMoon(utcDate);

  const planets = {};
  for (const [name, body] of Object.entries(PLANET_BODIES)) {
    const vector = Astronomy.GeoVector(body, utcDate, true);
    const ecl = Astronomy.Ecliptic(vector);
    planets[name] = signFromLongitude(ecl.elon);
  }

  // Ascendant (RAMC-based formula).
  const gstHours = Astronomy.SiderealTime(utcDate);
  const lstHours = gstHours + lon / 15;
  const ramcDeg = (((lstHours * 15) % 360) + 360) % 360;
  const obliquityDeg = Astronomy.e_tilt(astroTime).tobl;

  const ramcRad = ramcDeg * Astronomy.DEG2RAD;
  const epsRad = obliquityDeg * Astronomy.DEG2RAD;
  const latRad = lat * Astronomy.DEG2RAD;

  const y = Math.cos(ramcRad);
  const x = -(Math.sin(ramcRad) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad));
  let ascendantLon = Math.atan2(y, x) * Astronomy.RAD2DEG;
  ascendantLon = ((ascendantLon % 360) + 360) % 360;

  const ascendant = signFromLongitude(ascendantLon);

  // Equal-house system (simplified, whole-sign-adjacent houses starting at
  // the Ascendant). This intentionally avoids the far more complex
  // Placidus/Koch iterative house math, and is disclosed as a known
  // simplification rather than a full professional house system.
  const houses = Array.from({ length: 12 }, (_, i) => {
    const cuspLon = (ascendantLon + i * 30) % 360;
    return { house: i + 1, ...signFromLongitude(cuspLon) };
  });

  return {
    utc_datetime: utcDate.toISOString(),
    sun: signFromLongitude(sunPos.elon),
    moon: signFromLongitude(moonPos.lon),
    ascendant,
    planets,
    houses,
  };
}

module.exports = { geocodePlace, localBirthToUtc, calcChart, signFromLongitude };
