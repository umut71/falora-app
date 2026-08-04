'use strict';

const ApiError = require('../utils/ApiError');

// Generic Joi-schema validator factory. Usage: validate(schema, 'body'|'query'|'params')
function validate(schema, source = 'body') {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[source], {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const details = error.details.map((d) => d.message);
      return next(ApiError.badRequest('Girdi doğrulanamadı, lütfen bilgileri kontrol edin.', details));
    }

    req[source] = value;
    next();
  };
}

module.exports = validate;
