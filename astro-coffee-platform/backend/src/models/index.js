'use strict';

const { sequelize } = require('../config/database');
const User = require('./user.model');
const Subscription = require('./subscription.model');
const CreditTransaction = require('./creditTransaction.model');
const Horoscope = require('./horoscope.model');
const Fortune = require('./fortune.model');
const PricingTable = require('./pricingTable.model');
const StarChart = require('./starChart.model');
const Payment = require('./payment.model');
const AuditLog = require('./auditLog.model');

User.hasMany(Subscription, { foreignKey: 'user_id' });
Subscription.belongsTo(User, { foreignKey: 'user_id' });

User.hasMany(CreditTransaction, { foreignKey: 'user_id' });
CreditTransaction.belongsTo(User, { foreignKey: 'user_id' });

User.hasMany(Fortune, { foreignKey: 'user_id' });
Fortune.belongsTo(User, { foreignKey: 'user_id' });

User.hasMany(StarChart, { foreignKey: 'user_id' });
StarChart.belongsTo(User, { foreignKey: 'user_id' });

User.hasMany(Payment, { foreignKey: 'user_id' });
Payment.belongsTo(User, { foreignKey: 'user_id' });

AuditLog.belongsTo(User, { foreignKey: 'admin_user_id', as: 'admin' });

module.exports = {
  sequelize,
  User,
  Subscription,
  CreditTransaction,
  Horoscope,
  Fortune,
  PricingTable,
  StarChart,
  Payment,
  AuditLog,
};
