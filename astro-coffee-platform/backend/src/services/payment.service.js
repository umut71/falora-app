'use strict';

const { sequelize } = require('../config/database');
const { Payment, Subscription } = require('../models');
const ApiError = require('../utils/ApiError');
const config = require('../config');
const logger = require('../config/logger');
const { getLocalizedPrice } = require('./pricing.service');
const { addCredit, UNLIMITED } = require('./credit.service');
const stripeService = require('./payments/stripe.service');
const iyzicoService = require('./payments/iyzico.service');

const PROVIDERS = ['IYZICO', 'STRIPE', 'GOOGLE_PLAY'];
const PACKAGE_CODES = ['STARTER', 'PREMIUM', 'VIP'];

function assertValidPackage(packageCode) {
  if (!PACKAGE_CODES.includes(packageCode)) {
    throw ApiError.badRequest(`Unknown package_code: ${packageCode}`);
  }
}

// Starts a checkout with the requested provider for the given user/package.
// Creates a PENDING Payment row up front so every attempt — even abandoned
// ones — is auditable, then asks the provider for a hosted checkout
// URL/form. Nothing is granted yet; that only happens once the provider
// confirms success (see completePaymentSuccess).
async function initiateCheckout({ user, provider, packageCode, country }) {
  if (!PROVIDERS.includes(provider) || provider === 'GOOGLE_PLAY') {
    throw ApiError.badRequest(`Unsupported checkout provider: ${provider}`);
  }
  assertValidPackage(packageCode);

  const pricing = await getLocalizedPrice(packageCode, country || user.country);
  const tierConfig = config.tiers[packageCode];

  const payment = await Payment.create({
    user_id: user.id,
    provider,
    package_code: packageCode,
    credits_granted: tierConfig.credits,
    questions_granted: tierConfig.questions,
    amount_gross: pricing.totalPrice,
    amount_net: pricing.netRevenue,
    commission_amount: pricing.commissionAmount,
    tax_amount: pricing.taxAmount,
    currency: pricing.currency,
    status: 'PENDING',
  });

  const successUrl = `${config.payments.frontendUrl}/subscription`;
  const cancelUrl = `${config.payments.frontendUrl}/subscription`;

  if (provider === 'STRIPE') {
    const session = await stripeService.createCheckoutSession({
      paymentId: payment.id,
      packageCode,
      amount: pricing.totalPrice,
      currency: pricing.currency,
      successUrl,
      cancelUrl,
      customerEmail: user.email,
    });
    payment.provider_transaction_id = session.providerTransactionId;
    await payment.save();
    return { payment, checkoutUrl: session.checkoutUrl, mock: session.mock };
  }

  // IYZICO
  const callbackUrl = `${config.appBaseUrl}/api/payments/webhook/iyzico`;
  const form = await iyzicoService.createCheckoutForm({
    paymentId: payment.id,
    packageCode,
    amount: pricing.totalPrice,
    currency: pricing.currency,
    callbackUrl,
  });
  payment.provider_transaction_id = form.token;
  await payment.save();
  return {
    payment,
    checkoutUrl: form.paymentPageUrl,
    checkoutFormContent: form.checkoutFormContent,
    mock: form.mock,
  };
}

// Idempotently marks a payment as SUCCEEDED and grants the corresponding
// credits/questions exactly once, no matter how many times the underlying
// provider replays its webhook/callback for the same transaction.
//
// Strategy: step 1 is a single, small transaction that atomically flips
// PENDING -> SUCCEEDED for this (provider, providerTransactionId) row and
// returns whether *this* call was the one that made the transition. Only
// the caller that wins that race proceeds to step 2 (granting credits).
// Any later replay finds the row already SUCCEEDED and is a safe no-op.
async function completePaymentSuccess({ provider, providerTransactionId, rawPayload = {} }) {
  if (!providerTransactionId) {
    throw ApiError.badRequest('Missing provider transaction id');
  }

  const transitioned = await sequelize.transaction(async (t) => {
    const payment = await Payment.findOne({
      where: { provider, provider_transaction_id: providerTransactionId },
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (!payment) return null;
    if (payment.status === 'SUCCEEDED') return { payment, alreadyProcessed: true };
    if (payment.status !== 'PENDING') return { payment, alreadyProcessed: true };

    payment.status = 'SUCCEEDED';
    payment.raw_payload = sanitizePayload(rawPayload);
    await payment.save({ transaction: t });

    return { payment, alreadyProcessed: false };
  });

  if (!transitioned) {
    logger.warn(`Webhook received for unknown payment: ${provider} ${providerTransactionId}`);
    return { granted: false, reason: 'PAYMENT_NOT_FOUND' };
  }

  if (transitioned.alreadyProcessed) {
    return { granted: false, reason: 'ALREADY_PROCESSED', payment: transitioned.payment };
  }

  const payment = transitioned.payment;

  if (payment.credits_granted === UNLIMITED || payment.questions_granted === UNLIMITED) {
    // VIP-style unlimited tiers: set the flag directly instead of an
    // incremental add, then still record a CreditTransaction of amount 0
    // for a visible audit trail (addCredit already handles the UNLIMITED
    // sentinel by skipping the numeric increment).
    if (payment.credits_granted === UNLIMITED) {
      await addCredit(payment.user_id, { type: 'credit', amount: UNLIMITED, reason: `purchase:${payment.package_code}:${provider}`, createdBy: 'SYSTEM' });
    } else {
      await addCredit(payment.user_id, { type: 'credit', amount: payment.credits_granted, reason: `purchase:${payment.package_code}:${provider}`, createdBy: 'SYSTEM' });
    }
    if (payment.questions_granted === UNLIMITED) {
      await addCredit(payment.user_id, { type: 'question', amount: UNLIMITED, reason: `purchase:${payment.package_code}:${provider}`, createdBy: 'SYSTEM' });
    } else if (payment.questions_granted) {
      await addCredit(payment.user_id, { type: 'question', amount: payment.questions_granted, reason: `purchase:${payment.package_code}:${provider}`, createdBy: 'SYSTEM' });
    }
  } else {
    if (payment.credits_granted) {
      await addCredit(payment.user_id, { type: 'credit', amount: payment.credits_granted, reason: `purchase:${payment.package_code}:${provider}`, createdBy: 'SYSTEM' });
    }
    if (payment.questions_granted) {
      await addCredit(payment.user_id, { type: 'question', amount: payment.questions_granted, reason: `purchase:${payment.package_code}:${provider}`, createdBy: 'SYSTEM' });
    }
  }

  await Subscription.create({
    user_id: payment.user_id,
    tier: payment.package_code,
    status: 'ACTIVE',
    price_local: payment.amount_gross,
    currency: payment.currency,
    tax_amount: payment.tax_amount,
    commission_amount: payment.commission_amount,
    payment_provider: provider,
    provider_ref: providerTransactionId,
    starts_at: new Date(),
    ends_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  });

  return { granted: true, payment };
}

async function markPaymentFailed({ provider, providerTransactionId, reason }) {
  const payment = await Payment.findOne({ where: { provider, provider_transaction_id: providerTransactionId } });
  if (!payment) return null;
  if (payment.status === 'SUCCEEDED') return payment; // never downgrade a completed payment
  payment.status = 'FAILED';
  payment.failure_reason = String(reason || '').slice(0, 500);
  await payment.save();
  return payment;
}

// Strips anything that could remotely resemble a secret before persisting a
// provider payload snapshot (defense in depth — providers should not send
// secrets in webhook bodies anyway, but never trust that blindly).
function sanitizePayload(payload) {
  const SENSITIVE_KEYS = /secret|password|api_key|apikey|token(?!_type)|authorization/i;
  const clean = {};
  for (const [key, value] of Object.entries(payload || {})) {
    if (SENSITIVE_KEYS.test(key)) continue;
    clean[key] = typeof value === 'object' ? JSON.parse(JSON.stringify(value)) : value;
  }
  return clean;
}

module.exports = { initiateCheckout, completePaymentSuccess, markPaymentFailed, PACKAGE_CODES, PROVIDERS };
