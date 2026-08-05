'use strict';

const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');

// Admin işlem denetim kaydı. Her yönetici aksiyonu (kredi ayarı, ban/unban,
// fal yeniden üretimi, gelir raporu görüntüleme vb.) buraya yazılır.
// Kayıt yazımı best-effort'tur: audit log hatası asıl işlemi asla bozmaz.
class AuditLog extends Model {}

AuditLog.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    admin_user_id: { type: DataTypes.UUID, allowNull: true },
    action: { type: DataTypes.STRING(100), allowNull: false },
    target_type: { type: DataTypes.STRING(50) },
    target_id: { type: DataTypes.STRING(255) },
    payload: { type: DataTypes.JSONB },
  },
  {
    sequelize,
    modelName: 'AuditLog',
    tableName: 'audit_logs',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
  }
);

module.exports = AuditLog;
