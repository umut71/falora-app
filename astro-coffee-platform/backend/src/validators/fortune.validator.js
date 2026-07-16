'use strict';

const Joi = require('joi');

const uploadFortuneSchema = Joi.object({
  question: Joi.string().max(500).allow('', null),
  language: Joi.string().valid('en', 'tr', 'es').optional(),
});

module.exports = { uploadFortuneSchema };
