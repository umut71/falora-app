'use strict';

const { User } = require('../models');
const { hashPassword } = require('../utils/password');
const config = require('../config');
const logger = require('../config/logger');

// Ensures a default admin account exists on first boot, based on
// ADMIN_BOOTSTRAP_EMAIL / ADMIN_BOOTSTRAP_PASSWORD env vars. Safe to run on
// every startup — it's a no-op if the admin already exists.
async function bootstrapAdmin() {
  const { bootstrapEmail, bootstrapPassword } = config.admin;
  if (!bootstrapEmail || !bootstrapPassword) return;

  const existing = await User.findOne({ where: { email: bootstrapEmail } });
  if (existing) {
    if (!existing.is_admin) {
      existing.is_admin = true;
      await existing.save();
    }
    return;
  }

  const password_hash = await hashPassword(bootstrapPassword);
  await User.create({
    email: bootstrapEmail,
    password_hash,
    display_name: 'Admin',
    subscription_tier: 'VIP',
    remaining_credits: -1,
    remaining_questions: -1,
    is_admin: true,
  });

  logger.info('Bootstrap admin user created', { email: bootstrapEmail });
}

module.exports = { bootstrapAdmin };
