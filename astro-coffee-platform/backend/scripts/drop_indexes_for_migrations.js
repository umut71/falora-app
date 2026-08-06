'use strict';

// Scan migration files for createTable('name') calls and drop non-primary
// indexes on those tables to allow migrations to create indexes cleanly.
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
dotenv.config();
const { Client } = require('pg');

const migrationsDir = path.join(__dirname, '..', 'src', 'db', 'migrations');

(async function () {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error('DATABASE_URL not set');
    process.exit(2);
  }

  const files = fs.readdirSync(migrationsDir).filter((f) => f.endsWith('.js'));
  const tables = new Set();

  for (const f of files) {
    const content = fs.readFileSync(path.join(migrationsDir, f), 'utf8');
    const m = content.match(/createTable\(['"`]([a-zA-Z0-9_]+)['"`]/i);
    if (m) tables.add(m[1]);
  }

  const client = new Client({ connectionString: databaseUrl });
  await client.connect();
  try {
    for (const table of tables) {
      const res = await client.query(`SELECT indexname FROM pg_indexes WHERE tablename = $1`, [table]);
      for (const r of res.rows) {
        const name = r.indexname;
        if (/pkey$/i.test(name)) continue;
        try {
          await client.query(`DROP INDEX IF EXISTS \"${name}\"`);
          console.log(`Dropped index ${name} on table ${table}`);
        } catch (err) {
          console.warn(`Failed to drop ${name} on ${table}: ${err.message}`);
        }
      }
    }
    console.log('Done dropping non-primary indexes for migration tables.');
  } finally {
    await client.end();
  }
})();
