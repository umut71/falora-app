'use strict';

const ApiError = require('../utils/ApiError');
const { verifyAccessToken } = require('../utils/jwt');
const { User } = require('../models');

// Authenticates the request using a Bearer access token and attaches the
// full user record to req.user for downstream handlers.
async function authMiddleware(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');

    if (scheme !== 'Bearer' || !token) {
      throw ApiError.unauthorized('Oturum bilgisi eksik veya hatalı. Lütfen tekrar giriş yapın.');
    }

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch (err) {
      throw ApiError.unauthorized('Oturum süreniz doldu. Lütfen tekrar giriş yapın.');
    }

    const user = await User.findByPk(payload.sub);
    if (!user || !user.is_active) {
      throw ApiError.unauthorized('Kullanıcı bulunamadı veya hesap aktif değil.');
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = authMiddleware;
