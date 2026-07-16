'use strict';

const { Sequelize } = require('sequelize');
const config = require('./index');
const logger = require('./logger');

// Remote databases (Supabase, RDS, etc.) require SSL; local Docker/localhost
// Postgres does not support it. Detect automatically from the host so this
// works in development too (e.g. pointing DATABASE_URL at Supabase locally),
// not just when NODE_ENV=production.
const isLocalDb = /localhost|127\.0\.0\.1/.test(config.db.url || '');

const sequelize = new Sequelize(config.db.url, {
  dialect: 'postgres',
  logging: config.db.logging ? (msg) => logger.debug(msg) : false,
  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
  dialectOptions: isLocalDb
    ? {}
    : { ssl: { require: true, rejectUnauthorized: false } },
});

async function connectDatabase() {
  try {
    await sequelize.authenticate();
    logger.info('Database connection established');
  } catch (err) {
    logger.error('Unable to connect to the database', { error: err.message });
    throw err;
  }
}

module.exports = { sequelize, connectDatabase };
