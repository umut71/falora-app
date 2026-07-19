'use strict';

const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { StarChart } = require('../models');
const { decrementCredit } = require('../services/credit.service');
const { geocodePlace, calcChart } = require('../services/astrology/natalChart.service');
const { generateCheap } = require('../services/llm/routellm.service');
const { buildNatalChartPrompt } = require('../services/llm/prompts');
const { t } = require('../i18n');
const logger = require('../config/logger');

const UNLIMITED = -1;

// POST /api/star-map — creates a natal chart for the logged-in user OR for
// someone else (relation: "OTHER", e.g. a friend/family member's birth
// data). Each successful chart costs 1 credit; credits are only deducted
// once the chart + interpretation were generated successfully.
const createStarChart = asyncHandler(async (req, res) => {
  const user = req.user;
  const language = req.body.language || user.language || 'en';
  const {
    subject_name: subjectName,
    relation,
    birth_date: birthDate,
    birth_time: birthTime,
    birth_time_known: birthTimeKnown,
    birth_place: birthPlace,
  } = req.body;

  if (user.remaining_credits !== UNLIMITED && user.remaining_credits <= 0) {
    throw ApiError.forbidden(t(language, 'star_map.no_credits'));
  }

  const geo = await geocodePlace(birthPlace);
  if (!geo) {
    throw ApiError.badRequest(t(language, 'star_map.geocode_failed'));
  }

  const chart = calcChart({
    date: birthDate,
    time: birthTimeKnown ? birthTime : '12:00',
    lat: geo.lat,
    lon: geo.lon,
    timezone: geo.timezone,
  });

  let interpretationText = '';
  try {
    const messages = buildNatalChartPrompt(chart, language, subjectName);
    interpretationText = await generateCheap(messages, { maxTokens: 500 });
  } catch (err) {
    logger.error('Natal chart LLM generation failed', { error: err.message });
    throw ApiError.internal('Star map interpretation could not be generated. Please try again.');
  }

  const starChart = await StarChart.create({
    user_id: user.id,
    subject_name: subjectName,
    relation: relation || 'SELF',
    birth_date: birthDate,
    birth_time: birthTimeKnown ? birthTime : '12:00',
    birth_time_known: birthTimeKnown !== false,
    birth_place: geo.displayName || birthPlace,
    birth_lat: geo.lat,
    birth_lon: geo.lon,
    birth_timezone: geo.timezone,
    status: 'COMPLETED',
    chart_json: chart,
    interpretation_text: interpretationText,
    language,
  });

  await decrementCredit(user.id, { type: 'credit', amount: 1, reason: 'star_map' });

  res.status(201).json({
    success: true,
    message: t(language, 'star_map.created'),
    data: { star_chart: starChart },
  });
});

// GET /api/star-map — list charts created by the logged-in user (for
// themselves or for others).
const listStarCharts = asyncHandler(async (req, res) => {
  const starCharts = await StarChart.findAll({
    where: { user_id: req.user.id },
    order: [['created_at', 'DESC']],
    limit: 50,
  });
  res.json({ success: true, data: { star_charts: starCharts } });
});

// GET /api/star-map/:id — fetch a single chart.
const getStarChart = asyncHandler(async (req, res) => {
  const starChart = await StarChart.findOne({
    where: { id: req.params.id, user_id: req.user.id },
  });
  if (!starChart) throw ApiError.notFound(t(req.user.language || 'en', 'star_map.not_found'));
  res.json({ success: true, data: { star_chart: starChart } });
});

module.exports = { createStarChart, listStarCharts, getStarChart };
