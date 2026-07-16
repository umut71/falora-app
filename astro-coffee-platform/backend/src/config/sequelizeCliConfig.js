'use strict';

require('dotenv').config();

// Config file consumed by sequelize-cli for migrations (separate from the
// runtime Sequelize instance in config/database.js since the CLI expects a
// plain JS/JSON object, not a live connection).
const url = process.env.DATABASE_URL;

// Remote databases (Supabase, RDS, etc.) require SSL; local Docker/localhost
// Postgres does not. Applied to every env block so migrations work against
// Supabase even when NODE_ENV=development.
const isLocalDb = /localhost|127\.0\.0\.1/.test(url || '');
const dialectOptions = isLocalDb
  ? {}
  : { ssl: { require: true, rejectUnauthorized: false } };

module.exports = {
  development: { url, dialect: 'postgres', dialectOptions },
  test: { url, dialect: 'postgres', dialectOptions },
  production: { url, dialect: 'postgres', dialectOptions },
};
