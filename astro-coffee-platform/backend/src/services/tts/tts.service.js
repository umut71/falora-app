'use strict';

const config = require('../../config');
const logger = require('../../config/logger');

// Pluggable TTS provider interface. Default 'mock' provider returns a stub
// URL immediately (no cost). Swap TTS_PROVIDER env var + implement a real
// branch here (e.g. ElevenLabs, Google Cloud TTS) when ready for production.
// Intended usage: nightly batch job (jobs/tts.cron.js) pre-generates audio
// for premium users' recent fortunes to control cost.
async function synthesizeSpeech(text, language) {
  if (config.mockMode || config.tts.provider === 'mock') {
    logger.info('Using mock TTS provider (MOCK_MODE or TTS_PROVIDER=mock)');
    return `https://mock-tts.local/audio/${Buffer.from(text.slice(0, 20)).toString('hex')}.mp3`;
  }

  // Example extension point for a real provider:
  // if (config.tts.provider === 'elevenlabs') { ... call ElevenLabs API ... }

  throw new Error(`Unsupported TTS provider: ${config.tts.provider}`);
}

module.exports = { synthesizeSpeech };
