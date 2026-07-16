'use strict';

const { PricingTable } = require('../models');
const { getCurrencyForCountry } = require('./localization.service');

// Fallback pricing (USD) used when no country-specific row exists.
const DEFAULT_PRICES = {
  STARTER: 4.99,
  PREMIUM: 9.99,
  VIP: 19.99,
};

const DEFAULT_COMMISSION_RATE = 0.15; // store/platform fee
const DEFAULT_TAX_RATE = 0.2; // default tax applied when no country-specific rate exists

// Returns a fully computed price breakdown for a given tier + country,
// including tax and store/platform commission (useful for finance reporting).
// Net profit = basePrice - storeCommission - taxAmount (business logic rule:
// 15% store fee + 20% tax deducted from gross revenue).
async function getLocalizedPrice(tier, country) {
  const row = await PricingTable.findOne({ where: { tier, country } });

  const basePrice = row ? parseFloat(row.base_price) : DEFAULT_PRICES[tier];
  const currency = row ? row.currency : getCurrencyForCountry(country);
  const taxRate = row && row.tax_rate != null ? parseFloat(row.tax_rate) : DEFAULT_TAX_RATE;
  const commissionRate = row ? parseFloat(row.commission_rate) : DEFAULT_COMMISSION_RATE;

  const taxAmount = Math.round(basePrice * taxRate * 100) / 100;
  const totalPrice = Math.round((basePrice + taxAmount) * 100) / 100;
  const commissionAmount = Math.round(basePrice * commissionRate * 100) / 100;
  const netRevenue = Math.round((basePrice - commissionAmount - taxAmount) * 100) / 100;

  return {
    tier,
    country,
    currency,
    basePrice,
    taxRate,
    taxAmount,
    totalPrice,
    commissionRate,
    commissionAmount,
    netRevenue,
  };
}

module.exports = { getLocalizedPrice, DEFAULT_COMMISSION_RATE, DEFAULT_TAX_RATE };
