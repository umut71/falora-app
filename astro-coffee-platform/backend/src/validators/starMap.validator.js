'use strict';

const Joi = require('joi');

const createStarChartSchema = Joi.object({
  subject_name: Joi.string().trim().min(1).max(120).required(),
  relation: Joi.string().valid('SELF', 'OTHER').default('SELF'),
  birth_date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(),
  birth_time: Joi.string().pattern(/^\d{2}:\d{2}$/).default('12:00'),
  birth_time_known: Joi.boolean().default(true),
  birth_place: Joi.string().trim().min(1).max(200).required(),
  language: Joi.string().valid('en', 'tr', 'es').optional(),
});

module.exports = { createStarChartSchema };
