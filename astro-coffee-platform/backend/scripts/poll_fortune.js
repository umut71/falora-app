'use strict';

const dotenv = require('dotenv');
dotenv.config();
const axios = require('axios');

async function run(id, token) {
  const base = process.env.APP_BASE_URL || 'http://localhost:4000';
  for (let i = 0; i < 12; i++) {
    try {
      const res = await axios.get(`${base}/api/fortunes/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      const fortune = res.data.data.fortune;
      console.log(new Date().toISOString(), 'status=', fortune.status);
      if (fortune.status === 'COMPLETED' || fortune.status === 'FAILED') return fortune;
    } catch (err) {
      console.error('poll error', err.response ? err.response.data : err.message);
    }
    await new Promise((r) => setTimeout(r, 2000));
  }
  throw new Error('Timeout waiting for fortune');
}

if (process.argv.length < 4) {
  console.error('Usage: node poll_fortune.js <fortune_id> <access_token>');
  process.exit(2);
}

run(process.argv[2], process.argv[3]).then((f) => console.log('Finished poll:', f.status)).catch((e) => { console.error(e.message); process.exit(1); });
