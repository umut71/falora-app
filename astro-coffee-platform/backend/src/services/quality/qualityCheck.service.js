'use strict';

const BANNED_WORDS = ['kill', 'suicide', 'die', 'terror', 'hate', 'racist'];

const MIN_LENGTH = 80;
const MAX_LENGTH = 1200;

// Lightweight automated quality gate run on every LLM-generated fortune:
//  - length check (too short/too long => low quality)
//  - naive toxicity/banned-word screen
//  - basic language sanity check (non-empty, not mostly non-alphabetic)
// Returns { score (0-1), passed, reasons[] }.
function runQualityCheck(text) {
  const reasons = [];
  let score = 1;

  if (!text || text.trim().length === 0) {
    return { score: 0, passed: false, reasons: ['empty_output'] };
  }

  const length = text.trim().length;
  if (length < MIN_LENGTH) {
    reasons.push('too_short');
    score -= 0.4;
  }
  if (length > MAX_LENGTH) {
    reasons.push('too_long');
    score -= 0.2;
  }

  const lower = text.toLowerCase();
  const toxicHits = BANNED_WORDS.filter((word) => lower.includes(word));
  if (toxicHits.length > 0) {
    reasons.push('toxicity_flagged');
    score -= 0.6;
  }

  const alphaRatio = (text.match(/[a-zA-ZçğıöşüÇĞİÖŞÜñáéíóúÁÉÍÓÚ\s]/g) || []).length / length;
  if (alphaRatio < 0.6) {
    reasons.push('language_anomaly');
    score -= 0.3;
  }

  score = Math.max(0, Math.min(1, score));

  return {
    score: Number(score.toFixed(2)),
    passed: score >= 0.6,
    reasons,
  };
}

module.exports = { runQualityCheck };
