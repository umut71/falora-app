'use strict';

const cron = require('node-cron');
const { Op } = require('sequelize');
const logger = require('../config/logger');
const { Fortune, User } = require('../models');
const { synthesizeSpeech } = require('../services/tts/tts.service');
const { FORTUNE_STATUS } = require('../utils/constants');

// Nightly batch job: pre-generates TTS audio for PREMIUM/VIP users' recent
// completed fortunes that don't have audio yet. Batching overnight (instead
// of on-demand for every user) keeps TTS provider costs predictable and low.
async function generateNightlyTts() {
  logger.info('Starting nightly TTS batch generation');

  const premiumUserIds = (
    await User.findAll({
      where: { subscription_tier: { [Op.in]: ['PREMIUM', 'VIP'] } },
      attributes: ['id'],
    })
  ).map((u) => u.id);

  const pending = await Fortune.findAll({
    where: {
      user_id: { [Op.in]: premiumUserIds },
      status: FORTUNE_STATUS.COMPLETED,
      tts_url: null,
    },
    limit: 200,
  });

  for (const fortune of pending) {
    try {
      fortune.tts_url = await synthesizeSpeech(fortune.final_text, fortune.language);
      await fortune.save();
    } catch (err) {
      logger.error('Nightly TTS generation failed for fortune', {
        fortuneId: fortune.id,
        error: err.message,
      });
    }
  }

  logger.info('Nightly TTS batch generation complete', { processed: pending.length });
}

// Runs daily at 04:00 UTC (after horoscope generation).
function scheduleTtsCron() {
  cron.schedule(
    '0 4 * * *',
    () => {
      generateNightlyTts().catch((err) =>
        logger.error('TTS cron run failed', { error: err.message })
      );
    },
    { timezone: 'UTC' }
  );

  logger.info('TTS cron scheduled for 04:00 UTC daily');
}

module.exports = { scheduleTtsCron, generateNightlyTts };
