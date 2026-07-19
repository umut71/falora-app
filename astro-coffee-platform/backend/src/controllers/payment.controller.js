'use strict';

const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const logger = require('../config/logger');
const config = require('../config');
const { Payment } = require('../models');
const paymentService = require('../services/payment.service');
const stripeService = require('../services/payments/stripe.service');
const iyzicoService = require('../services/payments/iyzico.service');
const googlePlayService = require('../services/payments/googlePlay.service');

// POST /api/payments/checkout — starts a hosted checkout with the provider
// chosen by the user (iyzico for Turkey, Stripe otherwise). Sandbox/test
// only — no real money ever moves.
const checkout = asyncHandler(async (req, res) => {
  const { provider, package_code } = req.body;
  const user = req.user;
  const country = req.locale?.country || user.country;

  const result = await paymentService.initiateCheckout({ user, provider, packageCode: package_code, country });

  res.status(201).json({
    success: true,
    data: {
      payment_id: result.payment.id,
      provider,
      checkout_url: result.checkoutUrl,
      checkout_form_content: result.checkoutFormContent || undefined,
      mock: Boolean(result.mock),
    },
  });
});

// POST /api/payments/webhook/stripe — verifies the Stripe signature using
// the raw request body BEFORE trusting anything in the payload.
const stripeWebhook = asyncHandler(async (req, res) => {
  const signature = req.headers['stripe-signature'];

  if (stripeService.isMockMode()) {
    // Local/dev mock: only reachable when STRIPE_SECRET_KEY is unset, and
    // even then requires a body shaped like a real Stripe event.
    const event = req.body;
    if (event?.type === 'checkout.session.completed') {
      await paymentService.completePaymentSuccess({
        provider: 'STRIPE',
        providerTransactionId: event.data.object.id,
        rawPayload: event.data.object,
      });
    }
    return res.json({ received: true, mock: true });
  }

  let event;
  try {
    event = stripeService.constructEvent(req.rawBody, signature);
  } catch (err) {
    logger.warn('Stripe webhook signature verification failed');
    throw ApiError.badRequest('Invalid Stripe webhook signature');
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    await paymentService.completePaymentSuccess({
      provider: 'STRIPE',
      providerTransactionId: session.id,
      rawPayload: { id: session.id, amount_total: session.amount_total, currency: session.currency, payment_status: session.payment_status },
    });
  } else if (event.type === 'checkout.session.expired' || event.type === 'payment_intent.payment_failed') {
    const obj = event.data.object;
    await paymentService.markPaymentFailed({ provider: 'STRIPE', providerTransactionId: obj.id, reason: event.type });
  }

  res.json({ received: true });
});

// POST /api/payments/webhook/iyzico — iyzico's Checkout Form callback posts
// a `token`. There is no HMAC signature to verify here; instead we treat
// the token as untrusted input and re-fetch the authoritative result
// directly from iyzico's API using our own secret key. Only THAT
// server-to-server response can ever grant credits.
const iyzicoCallback = asyncHandler(async (req, res) => {
  const token = req.body?.token || req.query?.token;
  if (!token) {
    throw ApiError.badRequest('Missing iyzico token');
  }

  const result = await iyzicoService.retrieveCheckoutResult(token);

  const succeeded = result.mock ? true : result.status === 'success' && result.paymentStatus === 'SUCCESS';

  if (succeeded) {
    await paymentService.completePaymentSuccess({
      provider: 'IYZICO',
      providerTransactionId: token,
      rawPayload: { paymentId: result.paymentId, paidPrice: result.paidPrice, currency: result.currency, paymentStatus: result.paymentStatus },
    });
  } else {
    await paymentService.markPaymentFailed({ provider: 'IYZICO', providerTransactionId: token, reason: result.errorMessage || 'iyzico payment not successful' });
  }

  const redirectBase = `${config.payments.frontendUrl}/subscription`;
  res.redirect(`${redirectBase}?provider=iyzico&status=${succeeded ? 'success' : 'failed'}`);
});

// POST /api/payments/webhook/google-play — architecture/endpoint placeholder
// for Google Play Real-time Developer Notifications (Pub/Sub push). Always
// acknowledges the Pub/Sub push (so Google does not retry indefinitely) but
// NEVER grants credits without a real, verified purchaseToken — which today
// is impossible because no Play Console credentials exist.
const googlePlayWebhook = asyncHandler(async (req, res) => {
  const notification = googlePlayService.parseRtdnMessage(req.body);
  if (!notification) {
    return res.status(204).end();
  }

  logger.info(`Google Play RTDN received (architecture placeholder, not verified): ${JSON.stringify({ packageName: notification.packageName })}`);

  // Real flow would extract purchaseToken from
  // notification.subscriptionNotification / .oneTimeProductNotification and
  // call googlePlayService.verifyPurchaseToken(...) before ever touching
  // paymentService.completePaymentSuccess. We intentionally stop here.
  res.status(204).end();
});

// GET /api/payments/history — the authenticated user's own payment history.
const history = asyncHandler(async (req, res) => {
  const payments = await Payment.findAll({
    where: { user_id: req.user.id },
    order: [['created_at', 'DESC']],
  });
  res.json({ success: true, data: { payments } });
});

module.exports = { checkout, stripeWebhook, iyzicoCallback, googlePlayWebhook, history };
