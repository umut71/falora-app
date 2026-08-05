'use strict';

const { AuditLog } = require('../models');
const logger = require('../config/logger');

// Admin aksiyonlarını audit_logs tablosuna yazar. Best-effort: bir audit
// kaydı başarısız olursa asıl işlem asla bozulmaz, yalnızca log'lanır.
async function recordAudit({ adminUserId, action, targetType, targetId, payload }) {
  try {
    await AuditLog.create({
      admin_user_id: adminUserId || null,
      action,
      target_type: targetType || null,
      target_id: targetId != null ? String(targetId) : null,
      payload: payload || null,
    });
  } catch (err) {
    logger.warn('Audit log yazılamadı', { action, error: err.message });
  }
}

module.exports = { recordAudit };
