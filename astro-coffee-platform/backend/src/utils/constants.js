'use strict';

const ZODIAC_SIGNS = [
  'aries',
  'taurus',
  'gemini',
  'cancer',
  'leo',
  'virgo',
  'libra',
  'scorpio',
  'sagittarius',
  'capricorn',
  'aquarius',
  'pisces',
];

const SUBSCRIPTION_TIERS = ['FREE', 'STARTER', 'PREMIUM', 'VIP'];

const FORTUNE_DISCLAIMER = {
  en: 'This reading is for entertainment purposes only.',
  tr: 'Bu yorum eğlence amaçlıdır.',
  es: 'Esta lectura es solo con fines de entretenimiento.',
};

const FORTUNE_STATUS = {
  PENDING: 'PENDING',
  PROCESSING: 'PROCESSING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
  REJECTED_NSFW: 'REJECTED_NSFW',
};

module.exports = {
  ZODIAC_SIGNS,
  SUBSCRIPTION_TIERS,
  FORTUNE_DISCLAIMER,
  FORTUNE_STATUS,
};
