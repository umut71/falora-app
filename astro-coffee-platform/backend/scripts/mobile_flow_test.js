'use strict';

const dotenv = require('dotenv');
dotenv.config();
const axios = require('axios');

async function run() {
  const base = process.env.APP_BASE_URL || 'http://localhost:4000';
  const email = `test_user_${Date.now()}@example.com`;
  const password = 'TestPass123!';

  console.log('Signing up user', email);
  const signup = await axios.post(`${base}/api/auth/signup`, {
    email,
    password,
    display_name: 'Test User',
    language: 'tr',
    birth_date: '1990-01-01',
    birth_time: '12:34',
    birth_time_known: true,
    birth_place: 'Istanbul, Turkey',
  });

  const token = signup.data.data.access_token;
  console.log('Signup ok, token length:', token.length);

  console.log('Creating star map...');
  const create = await axios.post(
    `${base}/api/star-map`,
    {
      subject_name: 'Test Self',
      birth_date: '1990-01-01',
      birth_time: '12:34',
      birth_time_known: true,
      birth_place: 'Istanbul, Turkey',
      language: 'tr',
    },
    { headers: { Authorization: `Bearer ${token}` } }
  );

  console.log('Star map created, id:', create.data.data.star_chart.id);

  console.log('Fetching history...');
  const hist = await axios.get(`${base}/api/users/me/history`, { headers: { Authorization: `Bearer ${token}` } });
  console.log('History items:', hist.data.data.history.length);

  if (hist.data.data.history.length > 0) {
    const item = hist.data.data.history[0];
    console.log('First item type:', item.type, 'id:', item.id);
    const detail = await axios.get(`${base}/api/star-map/${item.id}`, { headers: { Authorization: `Bearer ${token}` } });
    console.log('Detail fetched, status:', detail.data.success);
  }
}

run().catch((e)=>{
  console.error('Mobile flow test failed:', e.response ? e.response.data : e.message);
  process.exit(1);
});
