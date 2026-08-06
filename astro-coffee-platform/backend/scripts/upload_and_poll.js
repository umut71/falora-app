'use strict';

const dotenv = require('dotenv');
dotenv.config();
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const pngBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGNgYAAAAAMAASsJTYQAAAAASUVORK5CYII=';

async function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function run() {
  const tmp = path.join(__dirname, 'temp2.png');
  fs.writeFileSync(tmp, Buffer.from(pngBase64, 'base64'));
  const base = process.env.APP_BASE_URL || 'http://localhost:4000';
  const email = `upload_poll_${Date.now()}@example.com`;
  try {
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

    const id = res.data.data.fortune_id;
    console.log('Uploaded, id=', id);

    for (let i = 0; i < 15; i++) {
      const r = await axios.get(`${base}/api/fortunes/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      const status = r.data.data.fortune.status;
      console.log(new Date().toISOString(), 'status=', status);
      if (status === 'COMPLETED' || status === 'FAILED') {
        console.log('Final fortune:', r.data.data.fortune.final_text ? r.data.data.fortune.final_text.slice(0,200) : '(no final_text)');
        break;
      }
      await sleep(2000);
    }
  } catch (err) {
    console.error('Error', err.response ? err.response.data : err.message);
    process.exit(1);
  } finally {
    try { fs.unlinkSync(tmp); } catch (e) {}
  }
}

run();
