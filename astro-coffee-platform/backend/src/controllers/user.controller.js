'use strict';

const asyncHandler = require('../utils/asyncHandler');
const {
  sequelize,
  User,
  Fortune,
  StarChart,
  Subscription,
  CreditTransaction,
  Payment,
} = require('../models');
const logger = require('../config/logger');

// DELETE /api/users/me — Google Play Store'un hesap silme zorunluluğu gereği,
// kullanıcının tüm verilerini (fallar, yıldız haritaları, abonelikler, kredi
// hareketleri, ödeme kayıtları ve profil) tek bir veritabanı işlemi içinde
// KALICI olarak siler. İşlem atomiktir: herhangi bir adım başarısız olursa
// hiçbir veri silinmez.
const deleteMe = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  await sequelize.transaction(async (t) => {
    await Fortune.destroy({ where: { user_id: userId }, transaction: t });
    await StarChart.destroy({ where: { user_id: userId }, transaction: t });
    await Subscription.destroy({ where: { user_id: userId }, transaction: t });
    await CreditTransaction.destroy({ where: { user_id: userId }, transaction: t });
    await Payment.destroy({ where: { user_id: userId }, transaction: t });
    await User.destroy({ where: { id: userId }, transaction: t });
  });

  logger.info('Kullanıcı hesabı kalıcı olarak silindi', { userId });

  res.json({
    success: true,
    message: 'Hesabınız ve tüm verileriniz kalıcı olarak silindi. Bizi tercih ettiğiniz için teşekkür ederiz.',
  });
});

module.exports = { deleteMe };
