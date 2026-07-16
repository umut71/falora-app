'use strict';

// Basic sanity tests using Node's built-in test runner + supertest.
// Run with: npm test (inside backend/), after `docker compose up -d` for
// Postgres/Redis and setting a valid .env.
//
// These are smoke tests, not exhaustive coverage: they verify the server
// boots, health check responds, and the signup/login/plans endpoints work
// end-to-end against a real (test) database.

const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');

process.env.NODE_ENV = 'test';

const app = require('../src/app');

test('GET /health returns server status', async () => {
  const res = await request(app).get('/health');
  assert.ok([200, 503].includes(res.status));
  assert.strictEqual(res.body.data.server, 'ok');
});

test('GET /api/subscriptions/plans returns 3 paid tiers', async () => {
  const res = await request(app).get('/api/subscriptions/plans');
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.data.plans.length, 3);
});

test('POST /api/auth/signup creates a user and returns tokens', async () => {
  const email = `sanity_${Date.now()}@example.com`;
  const res = await request(app)
    .post('/api/auth/signup')
    .send({ email, password: 'TestPass123!', language: 'en', country: 'US' });

  assert.strictEqual(res.status, 201);
  assert.ok(res.body.data.access_token);
  assert.strictEqual(res.body.data.user.email, email);
});

test('POST /api/auth/login rejects invalid credentials', async () => {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: 'nobody@example.com', password: 'wrong' });

  assert.strictEqual(res.status, 401);
  assert.strictEqual(res.body.success, false);
});

test('GET /api/fortunes without auth returns 401', async () => {
  const res = await request(app).get('/api/fortunes');
  assert.strictEqual(res.status, 401);
});
