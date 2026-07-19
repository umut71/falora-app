'use strict';

const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');

class StarChart extends Model {}

StarChart.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_id: { type: DataTypes.UUID, allowNull: false },
    subject_name: { type: DataTypes.STRING(120), allowNull: false },
    relation: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'SELF' },
    birth_date: { type: DataTypes.DATEONLY, allowNull: false },
    birth_time: { type: DataTypes.STRING(8), allowNull: false },
    birth_time_known: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    birth_place: { type: DataTypes.STRING(200), allowNull: false },
    birth_lat: { type: DataTypes.DECIMAL(9, 6), allowNull: false },
    birth_lon: { type: DataTypes.DECIMAL(9, 6), allowNull: false },
    birth_timezone: { type: DataTypes.STRING(60), allowNull: false },
    status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'PENDING' },
    chart_json: { type: DataTypes.JSONB },
    interpretation_text: { type: DataTypes.TEXT },
    language: { type: DataTypes.STRING(10), allowNull: false, defaultValue: 'en' },
    model_tier_used: { type: DataTypes.STRING(20), defaultValue: 'CHEAP' },
    error_message: { type: DataTypes.STRING(500) },
  },
  {
    sequelize,
    modelName: 'StarChart',
    tableName: 'star_charts',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

module.exports = StarChart;
