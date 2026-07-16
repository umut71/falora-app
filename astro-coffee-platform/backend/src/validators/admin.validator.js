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

module.exports = { adjustCreditsSchema, regenerateFortuneSchema };
