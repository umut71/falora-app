'use strict';

// Payment flow smoke tests using Node's built-in test runner + supertest,
// against the same real (test/dev) database sanity.test.js uses. Covers:
//   - starting a checkout (mock mode, no real Stripe/iyzico secrets needed)
//   - webhook idempotency: replaying the same successful event twice must
//     only grant credits once.

const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');

process.env.NODE_ENV = 'test';

const app = require('../src/app');
const { User, Payment } = require('../src/models');

async function signupAndLogin() {
  const email = `payment_test_${Date.now()}@example.com`;
  const signupRes = await request(app)
    .post('/api/auth/signup')
    .send({ email, password: 'TestPass123!', language: 'en', country: 'US' });
  return { email, token: signupRes.body.data.access_token, userId: signupRes.body.data.user.id };
}

test('POST /api/payments/checkout starts a mock Stripe checkout and creates a PENDING payment', async () => {
  const { token, userId } = await signupAndLogin();

  const res = await request(app)
    .post('/api/payments/checkout')
    .set('Authorization', `Bearer ${token}`)
    .send({ provider: 'STRIPE', package_code: 'STARTER' });

  assert.strictEqual(res.status, 201);
  assert.ok(res.body.data.payment_id);
  assert.ok(res.body.data.checkout_url);

  const payment = await Payment.findByPk(res.body.data.payment_id);
  assert.strictEqual(payment.status, 'PENDING');
  assert.strictEqual(payment.user_id, userId);
  assert.strictEqual(payment.provider, 'STRIPE');
});

test('Stripe webhook replay is idempotent: credits are granted exactly once', async () => {
  const { token, userId } = await signupAndLogin();

  const checkoutRes = await request(app)
    .post('/api/payments/checkout')
    .set('Authorization', `Bearer ${token}`)
    .send({ provider: 'STRIPE', package_code: 'STARTER' });

  const paymentId = checkoutRes.body.data.payment_id;
  const payment = await Payment.findByPk(paymentId);
  const sessionId = payment.provider_transaction_id;

  const event = {
    type: 'checkout.session.completed',
    data: { object: { id: sessionId, amount_total: 499, currency: 'usd', payment_status: 'paid' } },
  };

  const userBefore = await User.findByPk(userId);
  const creditsBefore = userBefore.remaining_credits;

  const first = await request(app).post('/api/payments/webhook/stripe').send(event);
  assert.strictEqual(first.status, 200);

  const userAfterFirst = await User.findByPk(userId);
  assert.strictEqual(userAfterFirst.remaining_credits, creditsBefore + 10); // STARTER = 10 credits

  const second = await request(app).post('/api/payments/webhook/stripe').send(event);
  assert.strictEqual(second.status, 200);

  const userAfterSecond = await User.findByPk(userId);
  assert.strictEqual(
    userAfterSecond.remaining_credits,
    userAfterFirst.remaining_credits,
    'replayed webhook must not grant credits twice'
  );

  const paymentAfter = await Payment.findByPk(paymentId);
  assert.strictEqual(paymentAfter.status, 'SUCCEEDED');
});

test('GET /api/admin/revenue requires admin auth', async () => {
  const { token } = await signupAndLogin();
  const res = await request(app).get('/api/admin/revenue').set('Authorization', `Bearer ${token}`);
  assert.strictEqual(res.status, 403);
});
