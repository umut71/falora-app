'use strict';

const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sequelize } = require('../config/database');
const { User, Subscription } = require('../models');
const { getLocalizedPrice } = require('../services/pricing.service');
const config = require('../config');
const { t } = require('../i18n');

// GET /api/subscriptions/plans — returns all tiers with localized pricing.
const listPlans = asyncHandler(async (req, res) => {
  const { country } = req.locale;
  const tiers = ['STARTER', 'PREMIUM', 'VIP'];

  const plans = await Promise.all(
    tiers.map(async (tier) => ({
      tier,
      credits: config.tiers[tier].credits,
      questions: config.tiers[tier].questions,
      pricing: await getLocalizedPrice(tier, country),
    }))
  );

  res.json({ success: true, data: { plans } });
});

// POST /api/subscriptions/purchase — mock payment flow.
// In production, replace the "MOCK" payment confirmation with a real Stripe
// PaymentIntent / webhook confirmation before crediting the account.
const purchase = asyncHandler(async (req, res) => {
  const { tier } = req.body;
  const user = req.user;
  const { country } = req.locale;

  if (!config.tiers[tier] || tier === 'FREE') {
    throw ApiError.badRequest(t(user.language, 'subscription.invalid_tier'));
  }

  const pricing = await getLocalizedPrice(tier, country);
  const tierConfig = config.tiers[tier];

  const result = await sequelize.transaction(async (tx) => {
    const subscription = await Subscription.create(
      {
        user_id: user.id,
        tier,
        status: 'ACTIVE',
        price_local: pricing.totalPrice,
        currency: pricing.currency,
        tax_amount: pricing.taxAmount,
        commission_amount: pricing.commissionAmount,
        payment_provider: 'MOCK',
        provider_ref: `mock_${Date.now()}`,
        starts_at: new Date(),
        ends_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
      { transaction: tx }
    );

    user.subscription_tier = tier;
    user.remaining_credits = tierConfig.credits;
    user.remaining_questions = tierConfig.questions;
    user.currency = pricing.currency;
    await user.save({ transaction: tx });

    return subscription;
  });

  res.status(201).json({
    success: true,
    message: t(user.language, 'subscription.purchase_success'),
    data: { subscription: result, user: user.toSafeJSON() },
  });
});

// GET /api/subscriptions/history — user's own subscription/purchase history.
const history = asyncHandler(async (req, res) => {
  const subscriptions = await Subscription.findAll({
    where: { user_id: req.user.id },
    order: [['created_at', 'DESC']],
  });
  res.json({ success: true, data: { subscriptions } });
});

module.exports = { listPlans, purchase, history };
