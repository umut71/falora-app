'use strict';

const express = require('express');
const authMiddleware = require('../middleware/auth.middleware');
const localizationMiddleware = require('../middleware/localization.middleware');
const validate = require('../middleware/validate.middleware');
const paymentController = require('../controllers/payment.controller');
const { checkoutSchema } = require('../validators/payment.validator');

const router = express.Router();

// Webhooks are provider-to-server and unauthenticated by design (that's the
// whole point of a webhook) — trust is instead established by signature
// verification (Stripe) or server-to-server re-verification (iyzico), never
// by the caller's identity.
router.post('/webhook/stripe', paymentController.stripeWebhook);
router.post('/webhook/iyzico', paymentController.iyzicoCallback);
router.post('/webhook/google-play', paymentController.googlePlayWebhook);

router.post(
  '/checkout',
  authMiddleware,
  localizationMiddleware,
  validate(checkoutSchema),
  paymentController.checkout
);
router.get('/history', authMiddleware, paymentController.history);

module.exports = router;
