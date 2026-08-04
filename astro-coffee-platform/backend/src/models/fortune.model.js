'use strict';

const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');

class Fortune extends Model {}

Fortune.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_id: { type: DataTypes.UUID, allowNull: false },
    image_url: { type: DataTypes.STRING(500), allowNull: false },
    status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'PENDING' },
    vision_json: { type: DataTypes.JSONB },
    draft_text: { type: DataTypes.TEXT },
    final_text: { type: DataTypes.TEXT },
    language: { type: DataTypes.STRING(10), allowNull: false, defaultValue: 'en' },
    model_tier_used: { type: DataTypes.STRING(20), defaultValue: 'CHEAP' },
    quality_score: { type: DataTypes.DECIMAL(4, 2) },
    quality_meta: { type: DataTypes.JSONB },
    tts_url: { type: DataTypes.STRING(500) },
    error_message: { type: DataTypes.STRING(500) },
    credit_charged: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    credit_refunded: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  },
  {
    sequelize,
    modelName: 'Fortune',
    tableName: 'fortunes',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

module.exports = Fortune;
