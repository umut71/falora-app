'use strict';

const { LANGUAGE_NAMES } = require('../../utils/languageMap');

// Prompt for daily zodiac horoscope generation.
function buildHoroscopePrompt(sign, language) {
  const langName = LANGUAGE_NAMES[language] || 'English';
  return [
    {
      role: 'system',
      content:
        'You are a professional astrologer writing short, positive, engaging daily horoscopes. ' +
        'Keep it tasteful, avoid medical/financial/legal advice, and avoid making definitive predictions of death, disease, or disaster.',
    },
    {
      role: 'user',
      content: `Write today's horoscope for the zodiac sign "${sign}" in ${langName}. ` +
        'Keep it between 60-100 words, warm and motivating tone, cover love/career/energy briefly.',
    },
  ];
}

// Prompt for coffee cup fortune-telling, grounded in the Vision API's
// structured label/shape output so the LLM "sees" the cup patterns.
function buildCoffeeFortunePrompt(visionJson, language, userQuestion) {
  const langName = LANGUAGE_NAMES[language] || 'English';
  const visionSummary = JSON.stringify(visionJson);

  const questionPart = userQuestion
    ? `The user specifically asks: "${userQuestion}". Address this in the reading.`
    : 'Give a general life/love/career reading.';

  return [
    {
      role: 'system',
      content:
        'You are a warm, imaginative Turkish-coffee-cup fortune teller. You interpret shapes and ' +
        'symbols described in structured vision data as if reading coffee grounds. Always keep the tone ' +
        'positive, fun and mystical. Never give medical, legal, or financial advice, and never make ' +
        'definitive claims about death or serious illness. This is entertainment only.',
    },
    {
      role: 'user',
      content:
        `Here is structured visual analysis of a coffee cup photo (detected shapes/labels/regions): ${visionSummary}. ` +
        `${questionPart} Write the fortune reading in ${langName}, 120-180 words, in second person ("you").`,
    },
  ];
}

// Prompt for a natal/star-map interpretation, grounded in real, locally
// computed planetary positions (sun/moon/ascendant/planets/houses) so the
// LLM only writes the narrative — it never invents astronomical positions.
function buildNatalChartPrompt(chartData, language, subjectName) {
  const langName = LANGUAGE_NAMES[language] || 'English';
  const chartSummary = JSON.stringify(chartData);

  // Türkçe yorumlarda astrolojik teknik terimlerin doğru Türkçe
  // karşılıklarının kullanılmasını garanti altına alan ek talimat.
  // Örn. "Sun sign" yerine "Güneş burcu", "Ascendant" yerine "Yükselen burç".
  const turkishGlossary =
    language === 'tr'
      ? ' IMPORTANT — Turkish terminology: Always use the proper Turkish astrological terms, never English ones: ' +
        '"Sun sign" -> "Güneş burcu", "Moon sign" -> "Ay burcu", "Ascendant/Rising sign" -> "Yükselen burç", ' +
        '"natal chart" -> "doğum haritası", "house" -> "ev", "planet placement" -> "gezegen yerleşimi", ' +
        '"retrograde" -> "retro (geri hareket)", "aspect" -> "açı", "conjunction" -> "kavuşum", ' +
        '"element" -> "element (ateş/toprak/hava/su)". Zodiac sign names must be in Turkish: ' +
        'Koç, Boğa, İkizler, Yengeç, Aslan, Başak, Terazi, Akrep, Yay, Oğlak, Kova, Balık.'
      : '';

  return [
    {
      role: 'system',
      content:
        'You are a warm, insightful astrologer writing a personalized natal chart (star map) reading. ' +
        'You are given real, precomputed astronomical data (sun sign, moon sign, ascendant, planet positions, ' +
        'house cusps) — treat these as ground truth and never contradict or recompute them. ' +
        'Keep the tone positive, tasteful and mystical. Never give medical, legal, or financial advice, and ' +
        'never make definitive claims about death or serious illness. This is entertainment only.' +
        turkishGlossary,
    },
    {
      role: 'user',
      content:
        `Here is the precomputed natal chart data for "${subjectName}": ${chartSummary}. ` +
        `Write a natal chart / star map reading in ${langName}, 220-320 words. Structure it with short ` +
        'sections covering: personality (sun sign), inner emotional world (moon sign), outward first ' +
        'impression (ascendant/rising sign), and one or two notable planet placements. Address the person ' +
        'directly in second person ("you").',
    },
  ];
}

module.exports = { buildHoroscopePrompt, buildCoffeeFortunePrompt, buildNatalChartPrompt };
