'use strict';

const config = require('../../config');
const { callRouteLLM } = require('./routellm.service');

// Premium-tier LLM call, reserved for:
//  - PREMIUM/VIP user coffee-fortune generations
//  - Regenerations after a failed automated quality check
//  - Admin-triggered manual regeneration
// Slightly higher token budget & temperature for richer, more nuanced output.
async function generatePremium(messages, { maxTokens = 500, temperature = 0.95 } = {}) {
  return callRouteLLM(config.abacus.premiumModel, messages, { maxTokens, temperature });
}

module.exports = { generatePremium };
