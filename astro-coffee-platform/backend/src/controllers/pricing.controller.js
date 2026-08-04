'use strict';

const asyncHandler = require('../utils/asyncHandler');
const { getLocalizedPrice } = require('../services/pricing.service');
const ApiError = require('../utils/ApiError');

// GET /api/pricing/:tier — localized price breakdown (base, tax, total,
// commission) for the requester's detected/profile country.
const getPricing = asyncHandler(async (req, res) => {
  const tier = req.params.tier.toUpperCase();
  if (!['STARTER', 'PREMIUM', 'VIP'].includes(tier)) {
    throw ApiError.badRequest('Geçersiz paket seçildi.');
  }

  const pricing = await getLocalizedPrice(tier, req.locale.country);
  res.json({ success: true, data: { pricing } });
});

module.exports = { getPricing };
