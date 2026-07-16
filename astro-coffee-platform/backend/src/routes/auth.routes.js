'use strict';

const express = require('express');
const validate = require('../middleware/validate.middleware');
const authMiddleware = require('../middleware/auth.middleware');
const localizationMiddleware = require('../middleware/localization.middleware');
const { signupSchema, loginSchema, refreshSchema } = require('../validators/auth.validator');
const authController = require('../controllers/auth.controller');

const router = express.Router();

router.post('/signup', localizationMiddleware, validate(signupSchema), authController.signup);
router.post('/login', localizationMiddleware, validate(loginSchema), authController.login);
router.post('/refresh', validate(refreshSchema), authController.refresh);
router.get('/me', authMiddleware, authController.me);

module.exports = router;
