'use strict';

const app = require('./app');
const config = require('./config');
const logger = require('./config/logger');
const validateEnv = require('./config/validateEnv');
const { connectDatabase } = require('./config/database');
const { startFortuneWorker } = require('./jobs/fortune.worker');
const { scheduleHoroscopeCron, generateDailyHoroscopes } = require('./jobs/horoscope.cron');
const { scheduleTtsCron } = require('./jobs/tts.cron');
const { bootstrapAdmin } = require('./bootstrap/adminBootstrap');

async function start() {
  validateEnv();

  await connectDatabase();

  // Schema is managed exclusively via `npx sequelize-cli db:migrate`.
  // No sequelize.sync() here — migrations are the single source of truth.

  await bootstrapAdmin();

  // Ensure today's horoscopes exist even if the server was just deployed
  // (in case the 03:00 UTC cron window was missed).
  generateDailyHoroscopes().catch((err) =>
    logger.warn('Initial horoscope generation skipped/failed', { error: err.message })
  );

  scheduleHoroscopeCron();
  scheduleTtsCron();
  startFortuneWorker();

  app.listen(config.port, () => {
    logger.info(`Server listening on port ${config.port} [${config.env}]`);
  });
}

start().catch((err) => {
  logger.error('Fatal startup error', { error: err.message, stack: err.stack });
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled promise rejection', { reason: reason?.message || reason });
});

process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  process.exit(0);
});
