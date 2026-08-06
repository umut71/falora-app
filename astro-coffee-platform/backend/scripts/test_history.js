'use strict';

const dotenv = require('dotenv');
dotenv.config();
const axios = require('axios');

async function run() {
  const base = process.env.APP_BASE_URL || 'http://localhost:4000';
  try {
    const loginRes = await axios.post(`${base}/api/auth/login`, {
      email: process.env.ADMIN_BOOTSTRAP_EMAIL || 'admin@example.com',
      password: process.env.ADMIN_BOOTSTRAP_PASSWORD || 'ChangeMe123!',
    });
    const token = loginRes.data.data.access_token;
    console.log('Logged in, token length:', token.length);

    const histRes = await axios.get(`${base}/api/users/me/history`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    console.log('History response OK. Items:', histRes.data.data.history.length);
  } catch (err) {
    console.error('Test failed:', err.response ? err.response.data : err.message);
    process.exit(1);
  }
}

run();
