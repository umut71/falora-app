'use strict';

const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');

// Centralized payment ledger shared by every provider (iyzico, Stripe,
// Google Play Billing in the future). One row per payment attempt/event.
// Idempotency is enforced at the DB level via a unique index on
// (provider, provider_transaction_id) so a webhook that is retried/replayed
// can never grant credits twice for the same underlying transaction.
class Payment extends Model {}

Payment.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_id: { type: DataTypes.UUID, allowNull: false },
    // Payment provider identifier.
    provider: { type: DataTypes.STRING(20), allowNull: false }, // IYZICO | STRIPE | GOOGLE_PLAY
    // What is being purchased: a subscription tier code (STARTER/PREMIUM/VIP)
    // today; kept as a generic string so one-off credit packs can be added
    // later without a schema change.
    package_code: { type: DataTypes.STRING(30), allowNull: false },
    credits_granted: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    questions_granted: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    // Money. Gross = what the customer paid. Net = gross - commission - tax
    // (what the platform actually keeps). Commission = provider/store fee.
    amount_gross: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    amount_net: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
    commission_amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
    tax_amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
    currency: { type: DataTypes.STRING(3), allowNull: false },
    // Provider-side identifier for this transaction (Stripe session/payment
    // intent id, iyzico paymentId/token, Google Play purchaseToken). Used
    // together with `provider` as the idempotency key.
    provider_transaction_id: { type: DataTypes.STRING(255) },
    status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'PENDING' },
    // Minimal, secret-free snapshot of the provider payload for audit/debug.
    raw_payload: { type: DataTypes.JSONB },
    failure_reason: { type: DataTypes.STRING(500) },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    modelName: 'Payment',
    tableName: 'payments',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [{ unique: true, fields: ['provider', 'provider_transaction_id'], name: 'uniq_payments_provider_txn' }],
  }
);

module.exports = Payment;
