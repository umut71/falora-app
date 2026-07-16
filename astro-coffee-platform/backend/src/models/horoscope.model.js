'use strict';

const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');

class Horoscope extends Model {}

Horoscope.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    sign: { type: DataTypes.STRING(20), allowNull: false },
    language: { type: DataTypes.STRING(10), allowNull: false },
    for_date: { type: DataTypes.DATEONLY, allowNull: false },
    content: { type: DataTypes.TEXT, allowNull: false },
    model_used: { type: DataTypes.STRING(50), allowNull: false },
  },
  {
    sequelize,
    modelName: 'Horoscope',
    tableName: 'horoscopes',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
    indexes: [{ unique: true, fields: ['sign', 'language', 'for_date'] }],
  }
);

module.exports = Horoscope;
