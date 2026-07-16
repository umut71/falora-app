'use strict';

const config = require('../../config');
const logger = require('../../config/logger');
const { requestWithRetry } = require('../httpClient');

// Runs Google Cloud Vision's label + image-properties detection on a base64
// image buffer, returning a structured JSON summary used to ground the LLM's
// coffee-fortune interpretation. Falls back to a deterministic mock when no
// API key is configured, so the full pipeline is runnable locally for free.
async function analyzeImage(imageBuffer) {
  if (config.mockMode || !config.vision.apiKey) {
    logger.warn('Vision API running in mock mode (MOCK_MODE or missing GOOGLE_VISION_API_KEY)');
    return mockVisionAnalysis();
  }

  const base64Image = imageBuffer.toString('base64');

  try {
    const { data } = await requestWithRetry(
      {
        method: 'POST',
        url: `https://vision.googleapis.com/v1/images:annotate?key=${config.vision.apiKey}`,
        headers: { 'Content-Type': 'application/json' },
        data: {
          requests: [
            {
              image: { content: base64Image },
              features: [
                { type: 'LABEL_DETECTION', maxResults: 15 },
                { type: 'IMAGE_PROPERTIES' },
                { type: 'SAFE_SEARCH_DETECTION' },
              ],
            },
          ],
        },
        timeout: 15000,
      },
      { retries: 2 }
    );

    const result = data.responses?.[0] || {};

    return {
      labels: (result.labelAnnotations || []).map((l) => ({
        description: l.description,
        score: l.score,
      })),
      dominantColors: (result.imagePropertiesAnnotation?.dominantColors?.colors || [])
        .slice(0, 5)
        .map((c) => ({
          rgb: c.color,
          score: c.score,
        })),
      safeSearch: result.safeSearchAnnotation || null,
    };
  } catch (err) {
    logger.error('Vision API call failed', { error: err.message });
    throw err;
  }
}

function mockVisionAnalysis() {
  const shapes = ['bird', 'heart', 'mountain', 'spiral', 'ring', 'tree', 'star', 'wave'];
  const picked = shapes
    .sort(() => 0.5 - Math.random())
    .slice(0, 4)
    .map((s) => ({ description: s, score: (0.7 + Math.random() * 0.3).toFixed(2) }));

  return {
    labels: picked,
    dominantColors: [{ rgb: { red: 90, green: 60, blue: 40 }, score: 0.8 }],
    safeSearch: {
      adult: 'VERY_UNLIKELY',
      violence: 'VERY_UNLIKELY',
      racy: 'UNLIKELY',
    },
  };
}

module.exports = { analyzeImage };
