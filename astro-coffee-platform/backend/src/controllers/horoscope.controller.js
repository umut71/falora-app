'use strict';

const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { Horoscope } = require('../models');
const { ZODIAC_SIGNS } = require('../utils/constants');

function todayUTC() {
  return new Date().toISOString().slice(0, 10);
}

// GET /api/horoscopes/:sign — returns today's cached horoscope for a sign,
// in the requester's detected/profile language. Cron job (jobs/horoscope.cron.js)
// pre-generates all 12 signs x languages nightly, so this is a pure cache read.
const getHoroscope = asyncHandler(async (req, res) => {
  const sign = req.params.sign.toLowerCase();
  const language = req.locale.language;

  if (!ZODIAC_SIGNS.includes(sign)) {
    throw ApiError.badRequest(`Invalid zodiac sign: ${sign}`);
  }

  const record = await Horoscope.findOne({
    where: { sign, language, for_date: todayUTC() },
  });

  if (!record) {
    throw ApiError.notFound('Bugünün burç yorumu henüz hazırlanmadı, lütfen kısa süre sonra tekrar deneyin.');
  }

  res.json({
    success: true,
    data: {
      sign,
      language,
      date: record.for_date,
      content: record.content,
    },
  });
});

// GET /api/horoscopes — returns today's horoscopes for all 12 signs.
const getAllHoroscopes = asyncHandler(async (req, res) => {
  const language = req.locale.language;

  const records = await Horoscope.findAll({
    where: { language, for_date: todayUTC() },
  });

  const bySign = Object.fromEntries(records.map((r) => [r.sign, r.content]));

  res.json({
    success: true,
    data: {
      date: todayUTC(),
      language,
      horoscopes: ZODIAC_SIGNS.map((sign) => ({ sign, content: bySign[sign] || null })),
    },
  });
});

module.exports = { getHoroscope, getAllHoroscopes };
