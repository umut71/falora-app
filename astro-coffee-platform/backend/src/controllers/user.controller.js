'use strict';

const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const {
  sequelize,
  User,
  Fortune,
  StarChart,
  Subscription,
  CreditTransaction,
  Payment,
} = require('../models');
const { comparePassword } = require('../utils/password');
const logger = require('../config/logger');

// GET /api/users/me — oturumlu kullanıcının profilini döndürür.
const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: req.user.toSafeJSON() } });
});

// PUT /api/users/me — profil güncelleme. Yalnızca beyaz-listedeki alanlar
// güncellenebilir; e-posta, şifre, kredi, abonelik gibi hassas alanlar bu
// endpoint üzerinden değiştirilemez.
const UPDATABLE_FIELDS = [
  'first_name',
  'last_name',
  'display_name',
  'avatar_url',
  'bio',
  'timezone',
  'language',
  'country',
  'birth_date',
  'birth_time',
  'birth_time_known',
  'birth_place',
];

const updateMe = asyncHandler(async (req, res) => {
  const user = req.user;

  for (const field of UPDATABLE_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(req.body, field)) {
      user[field] = req.body[field] === '' ? null : req.body[field];
    }
  }

  await user.save();

  res.json({
    success: true,
    message: 'Profiliniz başarıyla güncellendi.',
    data: { user: user.toSafeJSON() },
  });
});

// GET /api/users/me/credits — bakiye + sayfalanmış kredi hareketi geçmişi.
const getMyCredits = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page || '1', 10), 1);
  const pageSize = Math.min(Math.max(parseInt(req.query.page_size || '20', 10), 1), 100);

  const { rows, count } = await CreditTransaction.findAndCountAll({
    where: { user_id: req.user.id },
    order: [['created_at', 'DESC']],
    limit: pageSize,
    offset: (page - 1) * pageSize,
  });

  res.json({
    success: true,
    data: {
      balance: {
        remaining_credits: req.user.remaining_credits,
        remaining_questions: req.user.remaining_questions,
        subscription_tier: req.user.subscription_tier,
      },
      transactions: rows,
      pagination: { page, pageSize, total: count },
    },
  });
});

// GET /api/users/me/transactions — kullanıcının ödeme geçmişi (payments
// tablosundan, sayfalanmış). Hassas provider payload'ları gizlenir.
const getMyTransactions = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page || '1', 10), 1);
  const pageSize = Math.min(Math.max(parseInt(req.query.page_size || '20', 10), 1), 100);

  const { rows, count } = await Payment.findAndCountAll({
    where: { user_id: req.user.id },
    attributes: [
      'id',
      'provider',
      'package_code',
      'credits_granted',
      'questions_granted',
      'amount_gross',
      'currency',
      'status',
      'created_at',
    ],
    order: [['created_at', 'DESC']],
    limit: pageSize,
    offset: (page - 1) * pageSize,
  });

  res.json({
    success: true,
    data: {
      payments: rows,
      pagination: { page, pageSize, total: count },
    },
  });
});

// GET /api/users/me/history — kullanıcının geçmiş kahve falı ve yıldız haritası
// kayıtları. Hem falları hem yıldız haritalarını tek cevapta döndürür.
const getMyHistory = asyncHandler(async (req, res) => {
  const [fortunes, starCharts] = await Promise.all([
    Fortune.findAll({
      where: { user_id: req.user.id },
      order: [['created_at', 'DESC']],
      limit: 50,
    }),
    StarChart.findAll({
      where: { user_id: req.user.id },
      order: [['created_at', 'DESC']],
      limit: 50,
    }),
  ]);

  const history = [
    ...fortunes.map((fortune) => ({
      id: fortune.id,
      type: 'fortune',
      created_at: fortune.created_at,
      status: fortune.status,
      preview_text: fortune.final_text || fortune.draft_text || '',
      data: fortune,
      summary: {
        credits_used: fortune.credits_used ?? (fortune.credit_charged ? 1 : 0),
        questions_used: fortune.questions_used ?? null,
        image_url: fortune.image_url || null,
      },
    })),
    ...starCharts.map((chart) => ({
      id: chart.id,
      type: 'star_chart',
      created_at: chart.created_at,
      status: chart.status,
      preview_text: chart.interpretation_text || '',
      data: chart,
      summary: {
        subject_name: chart.subject_name || null,
        birth_date: chart.birth_date || null,
        birth_place: chart.birth_place || null,
      },
    })),
  ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  res.json({ success: true, data: { history } });
});

// DELETE /api/users/me — Google Play Store'un hesap silme zorunluluğu gereği,
// kullanıcının tüm verilerini (fallar, yıldız haritaları, abonelikler, kredi
// hareketleri, ödeme kayıtları ve profil) tek bir veritabanı işlemi içinde
// KALICI olarak siler. İşlem atomiktir: herhangi bir adım başarısız olursa
// hiçbir veri silinmez. Güvenlik: mevcut şifre + yazılı onay metni zorunludur.
const deleteMe = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { password } = req.body;

  const passwordOk = await comparePassword(password, req.user.password_hash);
  if (!passwordOk) {
    throw ApiError.unauthorized('Şifreniz hatalı. Hesap silme işlemi iptal edildi.');
  }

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

module.exports = { getMe, updateMe, getMyCredits, getMyTransactions, getMyHistory, deleteMe };
