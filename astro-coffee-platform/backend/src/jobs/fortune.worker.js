'use strict';

const { Worker } = require('bullmq');
const { connection, queueEnabled } = require('./queues');
const logger = require('../config/logger');
const { Fortune } = require('../models');
const { analyzeImage } = require('../services/vision/vision.service');
const { checkNsfw } = require('../services/vision/nsfw.service');
const { generateCheap } = require('../services/llm/routellm.service');
const { generatePremium } = require('../services/llm/premiumLlm.service');
const { buildCoffeeFortunePrompt } = require('../services/llm/prompts');
const { runQualityCheck } = require('../services/quality/qualityCheck.service');
const { FORTUNE_STATUS, FORTUNE_DISCLAIMER } = require('../utils/constants');
const { addCredit } = require('../services/credit.service');
const { sequelize } = require('../config/database');

// Refunds the credit charged for a fortune that ultimately failed to
// process. Guarded by the `credit_refunded` flag (checked/set inside a
// row-locked transaction) so retries or duplicate job runs can never refund
// the same fortune twice.
async function refundFortuneCreditIfNeeded(fortuneId, userId) {
  const refunded = await sequelize.transaction(async (t) => {
    const fresh = await Fortune.findByPk(fortuneId, { transaction: t, lock: t.LOCK.UPDATE });
    if (!fresh || !fresh.credit_charged || fresh.credit_refunded) return false;
    fresh.credit_refunded = true;
    await fresh.save({ transaction: t });
    return true;
  });

  if (refunded) {
    await addCredit(userId, { type: 'credit', amount: 1, reason: 'coffee_fortune_failed_refund', createdBy: 'SYSTEM' });
    logger.info('Refunded credit for failed fortune', { fortuneId, userId });
  }
}

// Fetches the raw image bytes referenced by a Fortune record so Vision API
// can analyze them. Supports both inline data URIs (dev fallback) and remote
// HTTP(S) URLs (real S3 storage).
async function fetchImageBuffer(imageUrl) {
  if (imageUrl.startsWith('data:')) {
    const base64 = imageUrl.split(',')[1];
    return Buffer.from(base64, 'base64');
  }
  const axios = require('axios');
  const { data } = await axios.get(imageUrl, { responseType: 'arraybuffer' });
  return Buffer.from(data);
}

function appendDisclaimer(text, language) {
  const disclaimer = FORTUNE_DISCLAIMER[language] || FORTUNE_DISCLAIMER.en;
  if (text.trim().endsWith(disclaimer)) return text;
  return `${text.trim()}\n\n${disclaimer}`;
}

// Core pipeline: image -> vision analysis -> NSFW gate -> cheap LLM draft ->
// quality check -> (conditionally) premium LLM regeneration -> persist.
async function processFortuneJob(job) {
  const { fortuneId, question, language, isPremiumUser, userId, creditCharged } = job.data;

  const fortune = await Fortune.findByPk(fortuneId);
  if (!fortune) {
    logger.error('Fortune record not found for job', { fortuneId });
    return;
  }

  fortune.status = FORTUNE_STATUS.PROCESSING;
  await fortune.save();

  try {
    const imageBuffer = await fetchImageBuffer(fortune.image_url);
    const visionJson = await analyzeImage(imageBuffer);

    const nsfwResult = checkNsfw(visionJson);
    if (nsfwResult.flagged) {
      fortune.status = FORTUNE_STATUS.REJECTED_NSFW;
      fortune.vision_json = visionJson;
      fortune.quality_meta = { nsfw: nsfwResult };
      fortune.error_message = 'Image rejected by NSFW safety filter';
      await fortune.save();
      logger.warn('Fortune rejected due to NSFW content', { fortuneId, reasons: nsfwResult.reasons });
      return;
    }

    const messages = buildCoffeeFortunePrompt(visionJson, language, question);

    let modelTierUsed = 'CHEAP';
    let draftText = await generateCheap(messages);
    let quality = runQualityCheck(draftText);

    // Escalate to premium model when: user is premium/VIP, OR quality gate failed.
    if (isPremiumUser || !quality.passed) {
      const premiumText = await generatePremium(messages);
      const premiumQuality = runQualityCheck(premiumText);

      if (premiumQuality.score >= quality.score) {
        draftText = premiumText;
        quality = premiumQuality;
        modelTierUsed = 'PREMIUM';
      }
    }

    const finalText = appendDisclaimer(draftText, language);

    fortune.vision_json = visionJson;
    fortune.draft_text = draftText;
    fortune.final_text = finalText;
    fortune.model_tier_used = modelTierUsed;
    fortune.quality_score = quality.score;
    fortune.quality_meta = { ...quality, nsfw: nsfwResult };
    fortune.status = FORTUNE_STATUS.COMPLETED;
    await fortune.save();

    logger.info('Fortune processed successfully', { fortuneId, modelTierUsed, score: quality.score });
  } catch (err) {
    logger.error('Fortune processing failed', { fortuneId, error: err.message });
    fortune.status = FORTUNE_STATUS.FAILED;
    fortune.error_message = err.message;
    await fortune.save();

    const attempts = job.opts && job.opts.attempts;
    const isFinalAttempt = !attempts || job.attemptsMade === undefined || job.attemptsMade + 1 >= attempts;
    if (creditCharged && isFinalAttempt) {
      await refundFortuneCreditIfNeeded(fortuneId, userId).catch((refundErr) =>
        logger.error('Failed to refund fortune credit', { fortuneId, error: refundErr.message })
      );
    }
    throw err;
  }
}

function startFortuneWorker() {
  if (!queueEnabled) {
    logger.info('Fortune worker not started (Redis disabled) — jobs process inline instead.');
    return null;
  }

  const worker = new Worker('fortune-processing', processFortuneJob, {
    connection,
    concurrency: 4,
  });

  worker.on('failed', (job, err) => {
    logger.error('Fortune job failed permanently', { jobId: job.id, error: err.message });
  });

  worker.on('completed', (job) => {
    logger.info('Fortune job completed', { jobId: job.id });
  });

  return worker;
}

module.exports = { startFortuneWorker, processFortuneJob };
