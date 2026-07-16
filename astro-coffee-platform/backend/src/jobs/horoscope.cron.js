'use strict';

const cron = require('node-cron');
const logger = require('../config/logger');
const { Horoscope } = require('../models');
const { generateCheap } = require('../services/llm/routellm.service');
const { buildHoroscopePrompt } = require('../services/llm/prompts');
const config = require('../config');
const { ZODIAC_SIGNS } = require('../utils/constants');

function todayUTC() {
  return new Date().toISOString().slice(0, 10);
}

// Generates & caches today's horoscope for every zodiac sign x supported
// language combo. Uses the cheap LLM tier exclusively (routine content) and
// upserts so re-runs are idempotent. Designed to be triggered by the 03:00
// UTC cron below, or manually via scripts/regenerate-horoscopes.
async function generateDailyHoroscopes() {
  const date = todayUTC();
  logger.info('Starting daily horoscope generation', { date });

  for (const language of config.supportedLanguages) {
    for (const sign of ZODIAC_SIGNS) {
      const existing = await Horoscope.findOne({ where: { sign, language, for_date: date } });
      if (existing) continue; // reuse cached text for same-day requests

      try {
        const messages = buildHoroscopePrompt(sign, language);
        const content = await generateCheap(messages, { maxTokens: 200, temperature: 0.85 });

        // findOrCreate (backed by the unique index on sign+language+for_date)
        // makes this safe against concurrent cron runs / manual re-triggers
        // racing on the same day: only one row is ever created per combo.
        await Horoscope.findOrCreate({
          where: { sign, language, for_date: date },
          defaults: { content, model_used: config.abacus.cheapModel },
        });
      } catch (err) {
        logger.error('Failed to generate horoscope', { sign, language, error: err.message });
      }
    }
  }

  logger.info('Daily horoscope generation complete', { date });
}

// Schedules the job for 03:00 UTC every day.
function scheduleHoroscopeCron() {
  cron.schedule(
    '0 3 * * *',
    () => {
      generateDailyHoroscopes().catch((err) =>
        logger.error('Horoscope cron run failed', { error: err.message })
      );
    },
    { timezone: 'UTC' }
  );

  logger.info('Horoscope cron scheduled for 03:00 UTC daily');
}

module.exports = { scheduleHoroscopeCron, generateDailyHoroscopes };
