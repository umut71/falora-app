'use strict';

const { sequelize } = require('../config/database');
const { User, CreditTransaction } = require('../models');
const ApiError = require('../utils/ApiError');

const UNLIMITED = -1;

// Atomically decrements a user's fortune credits (or question credits),
// wrapped in a DB transaction with row locking to prevent race conditions
// under concurrent requests (e.g. double-submits).
async function decrementCredit(userId, { type = 'credit', amount = 1, reason } = {}) {
  return sequelize.transaction(async (t) => {
    const user = await User.findByPk(userId, { transaction: t, lock: t.LOCK.UPDATE });
    if (!user) throw ApiError.notFound('Kullanıcı bulunamadı.');

    const field = type === 'question' ? 'remaining_questions' : 'remaining_credits';
    const current = user[field];

    if (current !== UNLIMITED) {
      if (current < amount) {
        throw ApiError.forbidden('Yeterli krediniz bulunmuyor.');
      }
      user[field] = current - amount;
      await user.save({ transaction: t });
    }

    await CreditTransaction.create(
      {
        user_id: userId,
        type: type === 'question' ? 'QUESTION_DEDUCT' : 'CREDIT_DEDUCT',
        amount,
        reason,
        balance_after: user[field],
        created_by: 'SYSTEM',
      },
      { transaction: t }
    );

    return user;
  });
}

// Atomically adds credits/questions (used by admin endpoints and purchases).
async function addCredit(userId, { type = 'credit', amount, reason, createdBy = 'ADMIN' } = {}) {
  return sequelize.transaction(async (t) => {
    const user = await User.findByPk(userId, { transaction: t, lock: t.LOCK.UPDATE });
    if (!user) throw ApiError.notFound('Kullanıcı bulunamadı.');

    const field = type === 'question' ? 'remaining_questions' : 'remaining_credits';

    if (user[field] !== UNLIMITED) {
      user[field] = user[field] + amount;
      await user.save({ transaction: t });
    }

    await CreditTransaction.create(
      {
        user_id: userId,
        type: type === 'question' ? 'QUESTION_ADD' : 'CREDIT_ADD',
        amount,
        reason,
        balance_after: user[field],
        created_by: createdBy,
      },
      { transaction: t }
    );

    return user;
  });
}

// Checks whether a FREE-tier user is eligible for their one daily fortune.
function isFreeDailyFortuneAvailable(user) {
  if (!user.last_free_fortune_at) return true;
  const last = new Date(user.last_free_fortune_at);
  const now = new Date();
  return (
    last.getUTCFullYear() !== now.getUTCFullYear() ||
    last.getUTCMonth() !== now.getUTCMonth() ||
    last.getUTCDate() !== now.getUTCDate()
  );
}

module.exports = { decrementCredit, addCredit, isFreeDailyFortuneAvailable, UNLIMITED };
