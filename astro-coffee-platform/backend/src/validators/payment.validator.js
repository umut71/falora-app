'use strict';

const Joi = require('joi');

const checkoutSchema = Joi.object({
  provider: Joi.string().valid('IYZICO', 'STRIPE').required(),
  package_code: Joi.string().valid('STARTER', 'PREMIUM', 'VIP').required(),
});

module.exports = { checkoutSchema };
