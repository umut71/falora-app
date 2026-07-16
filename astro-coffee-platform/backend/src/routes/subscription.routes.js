'use strict';

const express = require('express');
const Joi = require('joi');
const authMiddleware = require('../middleware/auth.middleware');
const localizationMiddleware = require('../middleware/localization.middleware');
const validate = require('../middleware/validate.middleware');
const subscriptionController = require('../controllers/subscription.controller');

const router = express.Router();

const purchaseSchema = Joi.object({
  tier: Joi.string().valid('STARTER', 'PREMIUM', 'VIP').required(),
});

router.get('/plans', localizationMiddleware, subscriptionController.listPlans);
router.post(
  '/purchase',
  authMiddleware,
  localizationMiddleware,
  validate(purchaseSchema),
  subscriptionController.purchase
);
router.get('/history', authMiddleware, subscriptionController.history);

module.exports = router;
