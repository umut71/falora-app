'use strict';

const dotenv = require('dotenv');
dotenv.config();
const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

async function dump() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error('DATABASE_URL not set');
    process.exit(2);
  }

  const client = new Client({ connectionString: databaseUrl });
  await client.connect();
  try {
    const out = { tables: {} };

    const tablesRes = await client.query(`
      SELECT table_name FROM information_schema.tables
      WHERE table_schema='public' AND table_type='BASE TABLE'
    `);

    for (const row of tablesRes.rows) {
      const t = row.table_name;
      const cols = await client.query(
        `SELECT column_name, data_type, is_nullable, column_default
         FROM information_schema.columns
         WHERE table_name = $1`, [t]
      );
      const idx = await client.query(`SELECT indexname, indexdef FROM pg_indexes WHERE tablename=$1`, [t]);
      out.tables[t] = { columns: cols.rows, indexes: idx.rows };
    }

    const dir = path.join(__dirname, '..', 'backups');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
    const file = path.join(dir, `schema_metadata_${new Date().toISOString().slice(0,10)}.json`);
    fs.writeFileSync(file, JSON.stringify(out, null, 2));
    console.log('Wrote schema metadata to', file);
  } finally {
    await client.end();
  }
}

dump().catch((e)=>{ console.error(e); process.exit(1); });
