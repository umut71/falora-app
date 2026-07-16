'use strict';

const config = require('../../config');
const logger = require('../../config/logger');
const { requestWithRetry } = require('../httpClient');

// Cheap-tier LLM call via Abacus RouteLLM (OpenAI-compatible chat completions).
// Used as the default for ALL routine generation (horoscopes, free/starter
// coffee fortunes) to minimize cost.
async function generateCheap(messages, { maxTokens = 350, temperature = 0.9 } = {}) {
  return callRouteLLM(config.abacus.cheapModel, messages, { maxTokens, temperature });
}

async function callRouteLLM(model, messages, { maxTokens, temperature }) {
  if (config.mockMode || !config.abacus.apiKey) {
    logger.warn('RouteLLM running in mock mode (MOCK_MODE or missing ABACUS_API_KEY)');
    return mockCompletion(messages);
  }

  try {
    const { data } = await requestWithRetry(
      {
        method: 'POST',
        url: `${config.abacus.baseUrl}/chat/completions`,
        headers: {
          Authorization: `Bearer ${config.abacus.apiKey}`,
          'Content-Type': 'application/json',
        },
        data: {
          model,
          messages,
          max_tokens: maxTokens,
          temperature,
        },
        timeout: 20000,
      },
      { retries: 2 }
    );

    return data.choices?.[0]?.message?.content?.trim() || '';
  } catch (err) {
    logger.error('RouteLLM call failed', { model, error: err.message });
    throw err;
  }
}

// Deterministic fallback so the app runs end-to-end without a real API key.
function mockCompletion(messages) {
  const lastUserMsg = messages.filter((m) => m.role === 'user').pop();
  return (
    `(mock ai) Based on your input, wonderful things are on the horizon. ` +
    `Trust your intuition, stay open to new connections, and embrace the coming days with confidence. ` +
    `[prompt: ${lastUserMsg?.content?.slice(0, 60)}...]`
  );
}

module.exports = { generateCheap, callRouteLLM };
