'use strict';

const Joi = require('joi');

const adjustCreditsSchema = Joi.object({
  user_id: Joi.string().uuid().required(),
  type: Joi.string().valid('credit', 'question').default('credit'),
  amount: Joi.number().integer().min(1).max(1000).required(),
  reason: Joi.string().max(255).allow('', null),
  direction: Joi.string().valid('add', 'deduct').default('add'),
});

const regenerateFortuneSchema = Joi.object({
  fortune_id: Joi.string().uuid().required(),
});

const revenueQuerySchema = Joi.object({
  from: Joi.string().isoDate().allow('', null),
  to: Joi.string().isoDate().allow('', null),
  provider: Joi.string().valid('IYZICO', 'STRIPE', 'GOOGLE_PLAY').allow('', null),
  currency: Joi.string().length(3).uppercase().allow('', null),
});

const updateUserStatusSchema = Joi.object({
  is_active: Joi.boolean().required(),
});

module.exports = {
  adjustCreditsSchema,
  regenerateFortuneSchema,
  revenueQuerySchema,
  updateUserStatusSchema,
};
