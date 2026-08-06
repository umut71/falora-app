'use strict';

const { randomUUID } = require('crypto');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { User } = require('../models');
const { hashPassword, comparePassword } = require('../utils/password');
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require('../utils/jwt');
const { t } = require('../i18n');
const config = require('../config');

function issueTokens(user) {
  const payload = { sub: user.id, tier: user.subscription_tier, isAdmin: user.is_admin };
  return {
    access_token: signAccessToken(payload),
    refresh_token: signRefreshToken({ sub: user.id, jti: randomUUID() }),
  };
}

const signup = asyncHandler(async (req, res) => {
  const {
    email,
    password,
    display_name,
    first_name,
    last_name,
    avatar_url,
    language,
    country,
    birth_date,
    birth_time,
    birth_time_known,
    birth_place,
    device_id,
  } = req.body;
  const resolvedLanguage = language || req.locale?.language || 'en';
  const resolvedCountry = country || req.locale?.country || 'US';

  const existing = await User.findOne({ where: { email } });
  if (existing) {
    throw ApiError.conflict(t(language, 'auth.email_in_use'));
  }

  const password_hash = await hashPassword(password);
  const tierConfig = config.tiers.FREE;

  const user = await User.create({
    email,
    password_hash,
    display_name,
    first_name,
    last_name,
    avatar_url,
    language: resolvedLanguage,
    country: resolvedCountry,
    currency: 'USD',
    device_id,
    birth_date: birth_date || null,
    birth_time: birth_time || null,
    birth_time_known: birth_time_known !== undefined ? birth_time_known : true,
    birth_place: birth_place || null,
    subscription_tier: 'FREE',
    remaining_credits: tierConfig.credits,
    remaining_questions: tierConfig.questions,
  });

  const tokens = issueTokens(user);

  res.status(201).json({
    success: true,
    message: t(resolvedLanguage, 'auth.signup_success'),
    data: { user: user.toSafeJSON(), ...tokens },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const language = req.locale?.language || 'en';

  const user = await User.findOne({ where: { email } });
  if (!user || !(await comparePassword(password, user.password_hash))) {
    throw ApiError.unauthorized(t(language, 'auth.invalid_credentials'));
  }

  const tokens = issueTokens(user);

  res.json({
    success: true,
    message: t(user.language, 'auth.login_success'),
    data: { user: user.toSafeJSON(), ...tokens },
  });
});

const refresh = asyncHandler(async (req, res) => {
  const { refresh_token } = req.body;

  let payload;
  try {
    payload = verifyRefreshToken(refresh_token);
  } catch {
    throw ApiError.unauthorized('Oturum yenileme anahtarı geçersiz veya süresi dolmuş. Lütfen tekrar giriş yapın.');
  }

  const user = await User.findByPk(payload.sub);
  if (!user || !user.is_active) throw ApiError.unauthorized('Kullanıcı bulunamadı.');

  const tokens = issueTokens(user);
  res.json({ success: true, data: tokens });
});

const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: req.user.toSafeJSON() } });
});

module.exports = { signup, login, refresh, me };
