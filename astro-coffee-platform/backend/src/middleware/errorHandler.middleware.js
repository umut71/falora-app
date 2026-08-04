'use strict';

const ApiError = require('../utils/ApiError');
const logger = require('../config/logger');

// Centralized error handler. Any error thrown/passed via next(err) lands here.
function errorHandlerMiddleware(err, req, res, next) {
  let error = err;

  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || 500;
    error = new ApiError(statusCode, error.message || 'Sunucuda beklenmedik bir hata oluştu. Lütfen daha sonra tekrar deneyin.');
  }

  if (error.statusCode >= 500) {
    logger.error('Unhandled error', {
      message: err.message,
      stack: err.stack,
      path: req.originalUrl,
    });
  } else {
    logger.warn('Handled API error', {
      message: err.message,
      statusCode: error.statusCode,
      path: req.originalUrl,
    });
  }

  res.status(error.statusCode).json({
    success: false,
    message: error.message,
    details: error.details || undefined,
  });
}

module.exports = errorHandlerMiddleware;
