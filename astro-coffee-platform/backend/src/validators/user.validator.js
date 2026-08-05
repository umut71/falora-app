'use strict';

const Joi = require('joi');
const { SUPPORTED_LANGUAGES } = require('../utils/languageMap');

// PUT /api/users/me — profil güncelleme. Tüm alanlar opsiyoneldir; yalnızca
// gönderilen alanlar güncellenir. E-posta/şifre/kredi gibi hassas alanlar
// bu endpoint üzerinden ASLA değiştirilemez.
const updateProfileSchema = Joi.object({
  display_name: Joi.string().max(120).allow('', null),
  avatar_url: Joi.string().uri().max(500).allow('', null),
  bio: Joi.string().max(500).allow('', null),
  timezone: Joi.string().max(64).allow('', null),
  language: Joi.string().valid(...SUPPORTED_LANGUAGES),
  country: Joi.string().length(2).uppercase(),
}).min(1);

// DELETE /api/users/me — hesap silme onayı. Kullanıcının mevcut şifresini
// doğrulayarak kazara/istem dışı silmeleri engeller.
const deleteAccountSchema = Joi.object({
  password: Joi.string().required().messages({
    'any.required': 'Hesabınızı silmek için şifrenizi girmeniz gerekiyor.',
    'string.empty': 'Hesabınızı silmek için şifrenizi girmeniz gerekiyor.',
  }),
  confirmation: Joi.string().valid('HESABIMI SIL').required().messages({
    'any.only': 'Onay metni hatalı. Lütfen büyük harflerle "HESABIMI SIL" yazın.',
    'any.required': 'Onay metni gereklidir. Lütfen büyük harflerle "HESABIMI SIL" yazın.',
  }),
});

module.exports = { updateProfileSchema, deleteAccountSchema };
