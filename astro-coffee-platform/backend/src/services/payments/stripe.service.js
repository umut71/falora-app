'use strict';

const config = require('../../config');

let stripeClient = null;
function getClient() {
  if (!config.payments.stripe.enabled) return null;
  if (!stripeClient) {
    const Stripe = require('stripe');
    stripeClient = new Stripe(config.payments.stripe.secretKey, {
      apiVersion: '2024-06-20',
    });
  }
  return stripeClient;
}

// Creates a Stripe Checkout Session (TEST mode) for the given package.
// Returns { checkoutUrl, providerTransactionId, mock } — mock=true when no
// Stripe secret key is configured, in which case a fake session id is
// returned so the surrounding flow can still be exercised end-to-end.
async function createCheckoutSession({ paymentId, packageCode, amount, currency, successUrl, cancelUrl, customerEmail }) {
  const client = getClient();
  if (!client) {
    return {
      mock: true,
      providerTransactionId: `mock_stripe_${paymentId}`,
      checkoutUrl: `${successUrl}?mock=1&status=success&payment_id=${paymentId}`,
    };
  }

  const session = await client.checkout.sessions.create({
    mode: 'payment',
    payment_method_types: ['card'],
    customer_email: customerEmail || undefined,
    line_items: [
      {
        price_data: {
          currency: String(currency).toLowerCase(),
          unit_amount: Math.round(Number(amount) * 100),
          product_data: { name: `FALORA ${packageCode} package` },
        },
        quantity: 1,
      },
    ],
    metadata: { payment_id: paymentId, package_code: packageCode },
    success_url: `${successUrl}?status=success&session_id={CHECKOUT_SESSION_ID}&payment_id=${paymentId}`,
    cancel_url: `${cancelUrl}?status=cancelled&payment_id=${paymentId}`,
  });

  return { mock: false, providerTransactionId: session.id, checkoutUrl: session.url };
}

// Verifies the webhook signature using the raw request body and returns the
// parsed event. Throws if the signature is missing/invalid — callers must
// NEVER grant credits without this succeeding.
function constructEvent(rawBody, signatureHeader) {
  const client = getClient();
  if (!client || !config.payments.stripe.webhookSecret) {
    throw new Error('Stripe webhook secret not configured');
  }
  return client.webhooks.constructEvent(rawBody, signatureHeader, config.payments.stripe.webhookSecret);
}

function isMockMode() {
  return !config.payments.stripe.enabled;
}

module.exports = { createCheckoutSession, constructEvent, isMockMode };
