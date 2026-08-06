'use strict';

// Drops all non-primary indexes on the star_charts table to allow migrations
// which recreate indexes to run without conflicts.
const dotenv = require('dotenv');
dotenv.config();
const { Client } = require('pg');

(async function () {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error('DATABASE_URL not set');
    process.exit(2);
  }

  const client = new Client({ connectionString: databaseUrl });
  await client.connect();
  try {
    const res = await client.query(`
      SELECT indexname, indexdef
      FROM pg_indexes
      WHERE tablename = 'star_charts'
    `);

    for (const row of res.rows) {
      const name = row.indexname;
      // Skip primary key index (usually starts with star_charts_pkey)
      if (/pkey$/i.test(name)) continue;
      try {
        await client.query(`DROP INDEX IF EXISTS \"${name}\"`);
        console.log(`Dropped index ${name}`);
      } catch (err) {
        console.warn(`Failed to drop ${name}: ${err.message}`);
      }
    }

    console.log('Finished dropping non-primary star_charts indexes.');
  } finally {
    await client.end();
  }
})();
