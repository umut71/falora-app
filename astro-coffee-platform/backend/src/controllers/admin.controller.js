'use strict';

const { Op } = require('sequelize');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { User, Fortune, CreditTransaction, Payment, sequelize } = require('../models');
const { addCredit, decrementCredit } = require('../services/credit.service');
const { fortuneQueue, queueEnabled } = require('../jobs/queues');
const { processFortuneJob } = require('../jobs/fortune.worker');
const { generateDailyHoroscopes } = require('../jobs/horoscope.cron');
const { FORTUNE_STATUS } = require('../utils/constants');
const logger = require('../config/logger');

// GET /api/admin/users — paginated user list with basic usage stats.
const listUsers = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page || '1', 10);
  const pageSize = Math.min(parseInt(req.query.page_size || '20', 10), 100);

  const { rows, count } = await User.findAndCountAll({
    order: [['created_at', 'DESC']],
    limit: pageSize,
    offset: (page - 1) * pageSize,
  });

  res.json({
    success: true,
    data: {
      users: rows.map((u) => u.toSafeJSON()),
      pagination: { page, pageSize, total: count },
    },
  });
});

// GET /api/admin/users/:id — single user detail incl. recent fortunes/credit history.
const getUser = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) throw ApiError.notFound('Kullanıcı bulunamadı.');

  const [fortunes, transactions] = await Promise.all([
    Fortune.findAll({ where: { user_id: user.id }, order: [['created_at', 'DESC']], limit: 20 }),
    CreditTransaction.findAll({ where: { user_id: user.id }, order: [['created_at', 'DESC']], limit: 20 }),
  ]);

  res.json({
    success: true,
    data: { user: user.toSafeJSON(), fortunes, transactions },
  });
});

// POST /api/admin/credits/adjust — admin adds or deducts credits/questions.
const adjustCredits = asyncHandler(async (req, res) => {
  const { user_id, type, amount, reason, direction } = req.body;

  const user =
    direction === 'deduct'
      ? await decrementCredit(user_id, { type, amount, reason })
      : await addCredit(user_id, { type, amount, reason, createdBy: 'ADMIN' });

  res.json({ success: true, data: { user: user.toSafeJSON() } });
});

// GET /api/admin/fortunes — view all generated content (paginated, filterable by status).
const listFortunes = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page || '1', 10);
  const pageSize = Math.min(parseInt(req.query.page_size || '20', 10), 100);
  const where = req.query.status ? { status: req.query.status } : {};

  const { rows, count } = await Fortune.findAndCountAll({
    where,
    order: [['created_at', 'DESC']],
    limit: pageSize,
    offset: (page - 1) * pageSize,
  });

  res.json({
    success: true,
    data: { fortunes: rows, pagination: { page, pageSize, total: count } },
  });
});

// POST /api/admin/fortunes/regenerate — force re-run pipeline (uses premium LLM tier).
const regenerateFortune = asyncHandler(async (req, res) => {
  const { fortune_id } = req.body;
  const fortune = await Fortune.findByPk(fortune_id);
  if (!fortune) throw ApiError.notFound('Fal kaydı bulunamadı.');

  fortune.status = FORTUNE_STATUS.PENDING;
  fortune.error_message = null;
  await fortune.save();

  const jobData = {
    fortuneId: fortune.id,
    userId: fortune.user_id,
    question: null,
    language: fortune.language,
    isPremiumUser: true, // admin regeneration always uses premium tier
  };

  if (queueEnabled) {
    await fortuneQueue.add('process-fortune', jobData, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 2000 },
    });
  } else {
    processFortuneJob({ data: jobData }).catch((err) =>
      logger.error('Inline fortune regeneration failed', { fortuneId: fortune.id, error: err.message })
    );
  }

  res.json({ success: true, message: 'Regeneration queued', data: { fortune_id: fortune.id } });
});

// POST /api/admin/horoscopes/regenerate — manually (re)run the daily
// horoscope generation job. Idempotent: existing (sign, language, date)
// rows are left untouched, only missing ones are created.
const regenerateHoroscopes = asyncHandler(async (req, res) => {
  await generateDailyHoroscopes();
  res.json({ success: true, message: 'Daily horoscope generation triggered' });
});

// GET /api/admin/revenue — unified revenue report across all payment
// providers/currencies, with optional date range + provider/currency
// filters. Only counts SUCCEEDED payments (verified, credited transactions).
const getRevenueReport = asyncHandler(async (req, res) => {
  const { from, to, provider, currency } = req.query;

  const where = { status: 'SUCCEEDED' };
  if (provider) where.provider = provider;
  if (currency) where.currency = currency;
  if (from || to) {
    where.created_at = {};
    if (from) where.created_at[Op.gte] = new Date(from);
    if (to) where.created_at[Op.lte] = new Date(to);
  }

  const [totals, byProvider, byCurrency, byPackage] = await Promise.all([
    Payment.findOne({
      where,
      attributes: [
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('COALESCE', sequelize.fn('SUM', sequelize.col('amount_gross')), 0), 'gross'],
        [sequelize.fn('COALESCE', sequelize.fn('SUM', sequelize.col('amount_net')), 0), 'net'],
        [sequelize.fn('COALESCE', sequelize.fn('SUM', sequelize.col('commission_amount')), 0), 'commission'],
        [sequelize.fn('COALESCE', sequelize.fn('SUM', sequelize.col('tax_amount')), 0), 'tax'],
        [sequelize.fn('COALESCE', sequelize.fn('SUM', sequelize.col('credits_granted')), 0), 'credits_sold'],
      ],
      raw: true,
    }),
    Payment.findAll({
      where,
      attributes: [
        'provider',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('COALESCE', sequelize.fn('SUM', sequelize.col('amount_gross')), 0), 'gross'],
        [sequelize.fn('COALESCE', sequelize.fn('SUM', sequelize.col('amount_net')), 0), 'net'],
      ],
      group: ['provider'],
      raw: true,
    }),
    Payment.findAll({
      where,
      attributes: [
        'currency',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('COALESCE', sequelize.fn('SUM', sequelize.col('amount_gross')), 0), 'gross'],
        [sequelize.fn('COALESCE', sequelize.fn('SUM', sequelize.col('amount_net')), 0), 'net'],
      ],
      group: ['currency'],
      raw: true,
    }),
    Payment.findAll({
      where,
      attributes: [
        'package_code',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('COALESCE', sequelize.fn('SUM', sequelize.col('amount_gross')), 0), 'gross'],
      ],
      group: ['package_code'],
      raw: true,
    }),
  ]);

  res.json({
    success: true,
    data: {
      filters: { from: from || null, to: to || null, provider: provider || null, currency: currency || null },
      totals,
      byProvider,
      byCurrency,
      byPackage,
    },
  });
});

// GET /api/admin/stats — high-level usage metrics for a quick dashboard.
const getStats = asyncHandler(async (req, res) => {
  const [totalUsers, totalFortunes, byTier, byStatus] = await Promise.all([
    User.count(),
    Fortune.count(),
    User.findAll({
      attributes: [
        'subscription_tier',
        [User.sequelize.fn('COUNT', User.sequelize.col('id')), 'count'],
      ],
      group: ['subscription_tier'],
    }),
    Fortune.findAll({
      attributes: [
        'status',
        [Fortune.sequelize.fn('COUNT', Fortune.sequelize.col('id')), 'count'],
      ],
      group: ['status'],
    }),
  ]);

  res.json({
    success: true,
    data: {
      totalUsers,
      totalFortunes,
      usersByTier: byTier,
      fortunesByStatus: byStatus,
    },
  });
});

module.exports = {
  listUsers,
  getUser,
  adjustCredits,
  listFortunes,
  regenerateFortune,
  regenerateHoroscopes,
  getStats,
  getRevenueReport,
};
