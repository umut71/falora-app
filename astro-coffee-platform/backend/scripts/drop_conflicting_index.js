'use strict';

// Simple helper to drop a possibly-existing index/constraint that blocks
// migrations. Loads DATABASE_URL from .env when present.
const dotenv = require('dotenv');
dotenv.config();

const { Client } = require('pg');

async function run() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error('DATABASE_URL not set in environment or .env');
    process.exit(2);
  }

  const client = new Client({ connectionString: databaseUrl });
  await client.connect();

  try {
    console.log('Connected to DB, attempting to drop conflicting relations if present...');

    // Common Sequelize index name created by addIndex('star_charts', ['user_id'])
    const candidates = [
      'star_charts_user_id',
      'star_charts_user_id_idx',
      'star_charts_user_id_key',
    ];

    for (const name of candidates) {
      try {
        const res = await client.query(`DROP INDEX IF EXISTS \"${name}\"`);
        console.log(`Attempted DROP INDEX IF EXISTS "${name}"`);
      } catch (err) {
        console.warn(`Could not drop index "${name}": ${err.message}`);
      }
    }

    // As a fallback, if an index exists in pg_indexes, drop it by name.
    const idxRows = await client.query(
      `SELECT indexname FROM pg_indexes WHERE tablename='star_charts' AND indexname ~ 'user_id'`);
    for (const r of idxRows.rows) {
      const iname = r.indexname;
      try {
        await client.query(`DROP INDEX IF EXISTS \"${iname}\"`);
        console.log(`Dropped index ${iname}`);
      } catch (err) {
        console.warn(`Failed to drop ${iname}: ${err.message}`);
      }
    }

    console.log('Done.');
  } finally {
    await client.end();
  }
}

run().catch((err) => {
  console.error('Script failed:', err);
  process.exit(1);
});
