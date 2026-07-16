'use strict';

const express = require('express');
const authMiddleware = require('../middleware/auth.middleware');
const rateLimitMiddleware = require('../middleware/rateLimit.middleware');
const uploadMiddleware = require('../middleware/upload.middleware');
const validate = require('../middleware/validate.middleware');
const { uploadFortuneSchema } = require('../validators/fortune.validator');
const fortuneController = require('../controllers/fortune.controller');

const router = express.Router();

router.use(authMiddleware, rateLimitMiddleware);

router.post(
  '/upload',
  uploadMiddleware.single('image'),
  validate(uploadFortuneSchema),
  fortuneController.uploadFortune
);
router.get('/', fortuneController.listFortunes);
router.get('/:id', fortuneController.getFortune);
router.post('/:id/tts', fortuneController.requestTts);

module.exports = router;
