'use strict';

const express = require('express');
const authMiddleware = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const { updateProfileSchema, deleteAccountSchema } = require('../validators/user.validator');
const userController = require('../controllers/user.controller');

const router = express.Router();

router.use(authMiddleware);

// Profil görüntüleme / güncelleme
router.get('/me', userController.getMe);
router.put('/me', validate(updateProfileSchema), userController.updateMe);

// Cüzdan: kredi bakiyesi + kredi hareketi geçmişi ve ödeme geçmişi
router.get('/me/credits', userController.getMyCredits);
router.get('/me/transactions', userController.getMyTransactions);
router.get('/me/history', userController.getMyHistory);

// Hesap silme (Google Play Console zorunluluğu): kullanıcı kendi hesabını
// ve tüm verilerini kalıcı olarak silebilmelidir. Şifre + yazılı onay ister.
router.delete('/me', validate(deleteAccountSchema), userController.deleteMe);

module.exports = router;
