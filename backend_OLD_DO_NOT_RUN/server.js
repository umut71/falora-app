require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const cron = require('node-cron');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const sequelize = require('./config/database');
const { User, Horoscope, Question, FortuneRequest } = require('./models');
const usageTracker = require('./middleware/usageTracker');
const { analyzeCoffeeFortune, callAbacusAI } = require('./services/fortuneService');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(helmet());
app.use(compression());
app.use(morgan('combined'));
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 300 }));

const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: function (_req, _file, cb) {
    cb(null, uploadDir);
  },
  filename: function (_req, file, cb) {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});
const upload = multer({ storage });

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.post('/api/horoscope', usageTracker('horoscope'), async (req, res) => {
  try {
    const sign = (req.body.sign || 'aries').toLowerCase();
    const language = req.headers['x-language'] || req.body.language || 'en';
    const prompt = `Write a concise daily horoscope for ${sign} in ${language}. Include guidance for love, work, and mood.`;
    const content = await callAbacusAI({ prompt, language });

    const horoscope = await Horoscope.create({
      sign,
      content,
      date: new Date().toISOString().slice(0, 10),
      language
    });

    res.json({ success: true, horoscope });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to generate horoscope.' });
  }
});

app.post('/api/question', usageTracker('question'), async (req, res) => {
  try {
    const { sign, question, userId, language = 'en' } = req.body;
    const prompt = `Answer this horoscope question for ${sign}: ${question}`;
    const response = await callAbacusAI({ prompt, language });

    const record = await Question.create({
      userId: userId || req.user?.id || 'anonymous',
      sign,
      question,
      response,
      language
    });

    res.json({ success: true, record });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to answer question.' });
  }
});

app.post('/api/fortune', usageTracker('coffee'), upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Image is required.' });
    }

    const result = await analyzeCoffeeFortune({
      filePath: req.file.path,
      mimeType: req.file.mimetype,
      userLanguage: req.headers['x-language'] || req.body.language || 'en'
    });

    await FortuneRequest.create({
      userId: req.body.userId || req.user?.id || 'anonymous',
      imagePath: req.file.path,
      analysis: JSON.stringify(result.analysis),
      fortune: result.fortune,
      language: result.language
    });

    res.json({ success: true, ...result });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to generate fortune.' });
  }
});

app.post('/admin/trigger-daily-generation', async (req, res) => {
  try {
    const secret = req.headers['x-admin-secret'];
    if (secret !== process.env.ADMIN_SECRET) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    await generateDailyHoroscopes();
    res.json({ success: true, message: 'Daily horoscope generation triggered.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to trigger generation.' });
  }
});

async function generateDailyHoroscopes() {
  const signs = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];
  const languages = ['en', 'tr', 'es', 'de'];
  const today = new Date().toISOString().slice(0, 10);

  for (const sign of signs) {
    for (const language of languages) {
      const prompt = `Write a concise daily horoscope for ${sign} in ${language}. Include guidance for love, work, and mood.`;
      const content = await callAbacusAI({ prompt, language });
      await Horoscope.create({ sign, content, date: today, language });
    }
  }
}

cron.schedule('0 3 * * *', () => {
  generateDailyHoroscopes().catch(console.error);
}, {
  timezone: 'UTC'
});

async function startServer() {
  await sequelize.authenticate();
  await sequelize.sync({ alter: true });
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}

startServer().catch((error) => {
  console.error('Startup error:', error);
  process.exit(1);
});
