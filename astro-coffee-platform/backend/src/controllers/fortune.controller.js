'use strict';

const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { Fortune } = require('../models');
const { fortuneQueue, queueEnabled } = require('../jobs/queues');
const { processFortuneJob } = require('../jobs/fortune.worker');
const { decrementCredit, isFreeDailyFortuneAvailable } = require('../services/credit.service');
const { uploadImage } = require('../services/storage/storage.service');
const { t } = require('../i18n');
const { FORTUNE_STATUS } = require('../utils/constants');
const logger = require('../config/logger');

// POST /api/fortunes/upload — accepts a coffee-cup image, validates credits,
// uploads to storage, enqueues async processing (vision -> LLM -> quality
// check), and returns a job/fortune id the client can poll.
const uploadFortune = asyncHandler(async (req, res) => {
  const user = req.user;
  const language = req.body.language || user.language || 'en';

  if (!req.file) {
    throw ApiError.badRequest('Bir kahve fincanı fotoğrafı yüklemeniz gerekiyor.');
  }

  if (user.subscription_tier === 'FREE') {
    if (!isFreeDailyFortuneAvailable(user)) {
      throw ApiError.forbidden(t(language, 'fortune.no_credits'));
    }
  } else if (user.remaining_credits === 0) {
    throw ApiError.forbidden(t(language, 'fortune.no_credits'));
  }

  const imageUrl = await uploadImage(req.file.buffer, req.file.mimetype);

  const isFreeTier = user.subscription_tier === 'FREE';
  const fortune = await Fortune.create({
    user_id: user.id,
    image_url: imageUrl,
    status: FORTUNE_STATUS.PENDING,
    language,
    credit_charged: !isFreeTier,
  });

  if (isFreeTier) {
    user.last_free_fortune_at = new Date();
    await user.save();
  } else {
    await decrementCredit(user.id, { type: 'credit', amount: 1, reason: 'coffee_fortune' });
  }

  const jobData = {
    fortuneId: fortune.id,
    userId: user.id,
    question: req.body.question || null,
    language,
    isPremiumUser: ['PREMIUM', 'VIP'].includes(user.subscription_tier),
    creditCharged: !isFreeTier,
  };

  if (queueEnabled) {
    await fortuneQueue.add('process-fortune', jobData, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 2000 },
    });
  } else {
    // No Redis configured — process inline instead of crashing/queuing.
    processFortuneJob({ data: jobData }).catch((err) =>
      logger.error('Inline fortune processing failed', { fortuneId: fortune.id, error: err.message })
    );
  }

  res.status(202).json({
    success: true,
    message: t(language, 'fortune.uploaded'),
    data: { fortune_id: fortune.id, status: fortune.status },
  });
});

// GET /api/fortunes/:id — poll processing status / final result.
const getFortune = asyncHandler(async (req, res) => {
  const fortune = await Fortune.findOne({
    where: { id: req.params.id, user_id: req.user.id },
  });
  if (!fortune) throw ApiError.notFound('Fal kaydı bulunamadı.');
  res.json({ success: true, data: { fortune } });
});

// GET /api/fortunes — user's fortune history.
const listFortunes = asyncHandler(async (req, res) => {
  const fortunes = await Fortune.findAll({
    where: { user_id: req.user.id },
    order: [['created_at', 'DESC']],
    limit: 50,
  });
  res.json({ success: true, data: { fortunes } });
});

// POST /api/fortunes/:id/tts — re-generate / fetch TTS audio for a reading.
const requestTts = asyncHandler(async (req, res) => {
  const fortune = await Fortune.findOne({
    where: { id: req.params.id, user_id: req.user.id },
  });
  if (!fortune) throw ApiError.notFound('Fal kaydı bulunamadı.');
  if (fortune.status !== FORTUNE_STATUS.COMPLETED) {
    throw ApiError.badRequest('Falınız henüz hazırlanmadı, lütfen biraz bekleyin.');
  }

  const { synthesizeSpeech } = require('../services/tts/tts.service');
  const ttsUrl = await synthesizeSpeech(fortune.final_text, fortune.language);
  fortune.tts_url = ttsUrl;
  await fortune.save();

  res.json({ success: true, data: { tts_url: ttsUrl } });
});

module.exports = { uploadFortune, getFortune, listFortunes, requestTts };
