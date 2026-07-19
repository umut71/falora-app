'use strict';

const express = require('express');
const authMiddleware = require('../middleware/auth.middleware');
const rateLimitMiddleware = require('../middleware/rateLimit.middleware');
const validate = require('../middleware/validate.middleware');
const { createStarChartSchema } = require('../validators/starMap.validator');
const starMapController = require('../controllers/starMap.controller');

const router = express.Router();

router.use(authMiddleware, rateLimitMiddleware);

router.post('/', validate(createStarChartSchema), starMapController.createStarChart);
router.get('/', starMapController.listStarCharts);
router.get('/:id', starMapController.getStarChart);

module.exports = router;
