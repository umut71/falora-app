'use strict';

const express = require('express');
const localizationMiddleware = require('../middleware/localization.middleware');
const horoscopeController = require('../controllers/horoscope.controller');

const router = express.Router();

router.get('/', localizationMiddleware, horoscopeController.getAllHoroscopes);
router.get('/:sign', localizationMiddleware, horoscopeController.getHoroscope);

module.exports = router;
