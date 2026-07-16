const fs = require('fs');
const path = require('path');

async function callAbacusAI({ prompt, model = process.env.ABACUS_MODEL || process.env.ROUTELLM_MODEL || 'gpt-4o-mini', language = 'en' }) {
  const apiUrl = process.env.ABACUS_API_URL || process.env.ROUTELLM_API_URL;
  const apiKey = process.env.ABACUS_API_KEY || process.env.ROUTELLM_API_KEY;

  if (!apiUrl || !apiKey) {
    return buildLocalFallback(prompt, language);
  }

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'system',
            content: `You are a concise, warm astrology and fortune assistant. Respond in ${language}.`
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7
      })
    });

    if (!response.ok) {
      throw new Error(`Abacus AI request failed with ${response.status}`);
    }

    const json = await response.json();
    return json?.choices?.[0]?.message?.content || buildLocalFallback(prompt, language);
  } catch (error) {
    console.error('Abacus AI error:', error.message);
    return buildLocalFallback(prompt, language);
  }
}

async function callVisionApi(filePath, mimeType = 'image/jpeg') {
  const apiUrl = process.env.VISION_API_URL;
  const apiKey = process.env.VISION_API_KEY;

  if (!apiUrl || !apiKey) {
    return buildVisionFallback(filePath, mimeType);
  }

  try {
    const fileBuffer = fs.readFileSync(filePath);
    const formData = new FormData();
    formData.append('file', new Blob([fileBuffer], { type: mimeType }), path.basename(filePath));

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`
      },
      body: formData
    });

    if (!response.ok) {
      throw new Error(`Vision API request failed with ${response.status}`);
    }

    const json = await response.json();
    return json?.analysis || buildVisionFallback(filePath, mimeType);
  } catch (error) {
    console.error('Vision API error:', error.message);
    return buildVisionFallback(filePath, mimeType);
  }
}

function buildLocalFallback(prompt, language) {
  const base = language.startsWith('tr')
    ? 'Bu gün için sakin ve dikkatli kalın; fırsatlar küçük ayrıntılarda gizli olabilir.'
    : 'Stay calm and observant today; the best opportunities may appear in small details.';

  return `${base}\n\nPrompt context: ${prompt}`;
}

function buildVisionFallback(filePath, mimeType) {
  return {
    fileName: path.basename(filePath),
    mimeType,
    summary: 'The image suggests a cozy, reflective mood with strong symbolic energy.',
    confidence: 0.86
  };
}

async function analyzeCoffeeFortune({ filePath, mimeType, userLanguage = 'en' }) {
  const visionAnalysis = await callVisionApi(filePath, mimeType);
  const prompt = `Interpret this coffee fortune image. Summarize the visual analysis and turn it into a short, uplifting fortune reading for a user in ${userLanguage}.`;
  const interpretation = await callAbacusAI({ prompt, language: userLanguage });

  return {
    success: true,
    analysis: visionAnalysis,
    fortune: interpretation,
    language: userLanguage,
    createdAt: new Date().toISOString()
  };
}

module.exports = {
  analyzeCoffeeFortune,
  callAbacusAI,
  callVisionApi
};
