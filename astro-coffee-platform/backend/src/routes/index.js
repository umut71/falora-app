'use strict';

const express = require('express');
const authRoutes = require('./auth.routes');
const subscriptionRoutes = require('./subscription.routes');
const horoscopeRoutes = require('./horoscope.routes');
const fortuneRoutes = require('./fortune.routes');
const pricingRoutes = require('./pricing.routes');
const adminRoutes = require('./admin.routes');
const starMapRoutes = require('./starMap.routes');
const paymentRoutes = require('./payment.routes');
const userRoutes = require('./user.routes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/subscriptions', subscriptionRoutes);
router.use('/horoscopes', horoscopeRoutes);
router.use('/fortunes', fortuneRoutes);
router.use('/pricing', pricingRoutes);
router.use('/admin', adminRoutes);
router.use('/star-map', starMapRoutes);
router.use('/payments', paymentRoutes);
router.use('/users', userRoutes);

module.exports = router;
