'use strict';

const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');

class User extends Model {
  toSafeJSON() {
    const { password_hash, refresh_token_hash, ...safe } = this.toJSON();
    return safe;
  }
}

User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
    },
    password_hash: { type: DataTypes.STRING(255), allowNull: false },
    first_name: { type: DataTypes.STRING(80) },
    last_name: { type: DataTypes.STRING(80) },
    display_name: { type: DataTypes.STRING(120) },
    avatar_url: { type: DataTypes.STRING(500) },
    bio: { type: DataTypes.STRING(500) },
    timezone: { type: DataTypes.STRING(64) },
    language: { type: DataTypes.STRING(10), allowNull: false, defaultValue: 'en' },
    birth_date: { type: DataTypes.DATEONLY, allowNull: true },
    birth_time: { type: DataTypes.STRING(8), allowNull: true },
    birth_time_known: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    birth_place: { type: DataTypes.STRING(200), allowNull: true },
    country: { type: DataTypes.STRING(2), allowNull: false, defaultValue: 'US' },
    currency: { type: DataTypes.STRING(3), allowNull: false, defaultValue: 'USD' },
    device_id: { type: DataTypes.STRING(255) },
    subscription_tier: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'FREE',
    },
    remaining_credits: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    remaining_questions: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    last_free_fortune_at: { type: DataTypes.DATE },
    is_admin: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    refresh_token_hash: { type: DataTypes.STRING(255) },
  },
  {
    sequelize,
    modelName: 'User',
    tableName: 'users',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

module.exports = User;
