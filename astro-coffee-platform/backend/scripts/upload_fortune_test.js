'use strict';

const dotenv = require('dotenv');
dotenv.config();
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

// Tiny 1x1 PNG
const pngBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGNgYAAAAAMAASsJTYQAAAAASUVORK5CYII=';

async function run() {
  const tmp = path.join(__dirname, 'temp.png');
  fs.writeFileSync(tmp, Buffer.from(pngBase64, 'base64'));

  try {
    const base = process.env.APP_BASE_URL || 'http://localhost:4000';
    const email = `upload_test_${Date.now()}@example.com`;
    const signup = await axios.post(`${base}/api/auth/signup`, { email, password: 'Test12345!', language: 'tr' });
    const token = signup.data.data.access_token;

    const form = new FormData();
    form.append('image', fs.createReadStream(tmp), { filename: 'cup.png', contentType: 'image/png' });
    form.append('language', 'tr');

    const res = await axios.post(`${base}/api/fortunes/upload`, form, {
      headers: { Authorization: `Bearer ${token}`, ...form.getHeaders() },
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
    });

    console.log('Upload response:', res.status, res.data.message, 'id=', res.data.data.fortune_id);
  } catch (err) {
    console.error('Upload failed:', err.response ? err.response.data : err.message);
    process.exit(1);
  } finally {
    try { fs.unlinkSync(tmp); } catch (e) {}
  }
}

run();
