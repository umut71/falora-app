'use strict';

const Joi = require('joi');
const { SUPPORTED_LANGUAGES } = require('../utils/languageMap');

const signupSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).max(128).required(),
  display_name: Joi.string().max(120).allow('', null),
  first_name: Joi.string().max(80).allow('', null),
  last_name: Joi.string().max(80).allow('', null),
  avatar_url: Joi.string().uri().max(500).allow('', null),
  birth_date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).allow('', null),
  birth_time: Joi.string().pattern(/^\d{2}:\d{2}$/).allow('', null),
  birth_time_known: Joi.boolean(),
  birth_place: Joi.string().max(200).allow('', null),
  language: Joi.string().valid(...SUPPORTED_LANGUAGES),
  country: Joi.string().length(2).uppercase(),
  device_id: Joi.string().max(255).allow('', null),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const refreshSchema = Joi.object({
  refresh_token: Joi.string().required(),
});

module.exports = { signupSchema, loginSchema, refreshSchema };
