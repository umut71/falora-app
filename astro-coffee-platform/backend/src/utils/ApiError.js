'use strict';

class ApiError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message, details) {
    return new ApiError(400, message, details);
  }

  static unauthorized(message = 'Bu işlem için giriş yapmanız gerekiyor.') {
    return new ApiError(401, message);
  }

  static forbidden(message = 'Bu işlem için yetkiniz bulunmuyor.') {
    return new ApiError(403, message);
  }

  static notFound(message = 'Aradığınız kayıt bulunamadı.') {
    return new ApiError(404, message);
  }

  static conflict(message = 'Bu kayıt zaten mevcut.') {
    return new ApiError(409, message);
  }

  static tooManyRequests(message = 'Çok fazla istek gönderildi. Lütfen biraz bekleyip tekrar deneyin.') {
    return new ApiError(429, message);
  }

  static internal(message = 'Sunucuda beklenmedik bir hata oluştu. Lütfen daha sonra tekrar deneyin.') {
    return new ApiError(500, message);
  }
}

module.exports = ApiError;
