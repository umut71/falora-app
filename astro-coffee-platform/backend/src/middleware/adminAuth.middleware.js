'use strict';

const ApiError = require('../utils/ApiError');

// Must run after authMiddleware. Restricts access to admin users only.
function adminAuthMiddleware(req, res, next) {
  if (!req.user || !req.user.is_admin) {
    return next(ApiError.forbidden('Bu işlem için yönetici yetkisi gereklidir.'));
  }
  next();
}

module.exports = adminAuthMiddleware;
