'use strict';

const config = require('../../config');

const LEVEL_SCORES = {
  VERY_UNLIKELY: 0.05,
  UNLIKELY: 0.25,
  POSSIBLE: 0.5,
  LIKELY: 0.75,
  VERY_LIKELY: 0.95,
};

// Evaluates Google Vision's SafeSearch annotation (or mock) against the
// configured NSFW threshold. Returns { flagged, reasons, scores }.
function checkNsfw(visionJson) {
  const safeSearch = visionJson?.safeSearch;
  if (!safeSearch) {
    return { flagged: false, reasons: [], scores: {} };
  }

  const scores = {
    adult: LEVEL_SCORES[safeSearch.adult] ?? 0,
    violence: LEVEL_SCORES[safeSearch.violence] ?? 0,
    racy: LEVEL_SCORES[safeSearch.racy] ?? 0,
  };

  const reasons = Object.entries(scores)
    .filter(([, score]) => score >= config.nsfw.threshold)
    .map(([category]) => category);

  return { flagged: reasons.length > 0, reasons, scores };
}

module.exports = { checkNsfw };
