'use strict';

const express = require('express');
const localizationMiddleware = require('../middleware/localization.middleware');
const pricingController = require('../controllers/pricing.controller');

const router = express.Router();

router.get('/:tier', localizationMiddleware, pricingController.getPricing);

module.exports = router;
