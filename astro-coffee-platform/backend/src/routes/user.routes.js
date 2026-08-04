'use strict';

const express = require('express');
const authMiddleware = require('../middleware/auth.middleware');
const userController = require('../controllers/user.controller');

const router = express.Router();

// Hesap silme (Google Play Console zorunluluğu): kullanıcı kendi hesabını
// ve tüm verilerini kalıcı olarak silebilmelidir.
router.delete('/me', authMiddleware, userController.deleteMe);

module.exports = router;
