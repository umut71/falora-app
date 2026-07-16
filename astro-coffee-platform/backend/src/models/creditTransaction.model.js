'use strict';

const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');

class CreditTransaction extends Model {}

CreditTransaction.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_id: { type: DataTypes.UUID, allowNull: false },
    type: { type: DataTypes.STRING(20), allowNull: false },
    amount: { type: DataTypes.INTEGER, allowNull: false },
    reason: { type: DataTypes.STRING(255) },
    balance_after: { type: DataTypes.INTEGER, allowNull: false },
    created_by: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'SYSTEM' },
  },
  {
    sequelize,
    modelName: 'CreditTransaction',
    tableName: 'credit_transactions',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
  }
);

module.exports = CreditTransaction;
