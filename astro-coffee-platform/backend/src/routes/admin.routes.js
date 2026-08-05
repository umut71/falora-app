'use strict';

const express = require('express');
const authMiddleware = require('../middleware/auth.middleware');
const adminAuthMiddleware = require('../middleware/adminAuth.middleware');
const validate = require('../middleware/validate.middleware');
const {
  adjustCreditsSchema,
  regenerateFortuneSchema,
  revenueQuerySchema,
  updateUserStatusSchema,
} = require('../validators/admin.validator');
const adminController = require('../controllers/admin.controller');

const router = express.Router();

router.use(authMiddleware, adminAuthMiddleware);

router.get('/stats', adminController.getStats);
router.get('/revenue', validate(revenueQuerySchema, 'query'), adminController.getRevenueReport);
router.get('/users', adminController.listUsers);
router.get('/users/:id', adminController.getUser);
router.patch('/users/:id', validate(updateUserStatusSchema), adminController.updateUserStatus);
router.get('/payments', adminController.listPayments);
router.get('/audit-logs', adminController.listAuditLogs);
router.post('/credits/adjust', validate(adjustCreditsSchema), adminController.adjustCredits);
router.get('/fortunes', adminController.listFortunes);
router.post(
  '/fortunes/regenerate',
  validate(regenerateFortuneSchema),
  adminController.regenerateFortune
);
router.post('/horoscopes/regenerate', adminController.regenerateHoroscopes);

module.exports = router;
