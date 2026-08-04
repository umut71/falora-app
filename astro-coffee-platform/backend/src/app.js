'use strict';

const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const config = require('./config');
const logger = require('./config/logger');
const apiRoutes = require('./routes');
const healthRoutes = require('./routes/health.routes');
const errorHandlerMiddleware = require('./middleware/errorHandler.middleware');
const ApiError = require('./utils/ApiError');

const app = express();

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(
  cors({
    origin: config.cors.origins.length ? config.cors.origins : '*',
    credentials: true,
  })
);
app.use(compression());
// Capture the raw request body alongside the parsed JSON body. Stripe (and
// most webhook signature schemes) require the exact, unmodified byte stream
// to verify a signature — re-serializing the parsed JSON would not match.
app.use(
  express.json({
    limit: '2mb',
    verify: (req, res, buf) => {
      req.rawBody = buf;
    },
  })
);
app.use(express.urlencoded({ extended: true }));

// Lightweight request logging.
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.originalUrl}`);
  next();
});

app.use('/', healthRoutes);
app.use('/uploads', express.static(path.resolve(process.cwd(), config.storage.localUploadsDir)));
app.use('/api', apiRoutes);

// 404 handler for unmatched routes.
app.use((req, res, next) => {
  next(ApiError.notFound(`İstek yapılan adres bulunamadı: ${req.method} ${req.originalUrl}`));
});

app.use(errorHandlerMiddleware);

module.exports = app;
