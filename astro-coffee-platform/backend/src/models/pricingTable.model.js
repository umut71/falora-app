'use strict';

const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');

class PricingTable extends Model {}

PricingTable.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    tier: { type: DataTypes.STRING(20), allowNull: false },
    country: { type: DataTypes.STRING(2), allowNull: false },
    currency: { type: DataTypes.STRING(3), allowNull: false },
    base_price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    tax_rate: { type: DataTypes.DECIMAL(5, 4), allowNull: false, defaultValue: 0 },
    commission_rate: { type: DataTypes.DECIMAL(5, 4), allowNull: false, defaultValue: 0.3 },
  },
  {
    sequelize,
    modelName: 'PricingTable',
    tableName: 'pricing_table',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
    indexes: [{ unique: true, fields: ['tier', 'country'] }],
  }
);

module.exports = PricingTable;
