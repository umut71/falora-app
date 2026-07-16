'use strict';

const en = require('./en.json');
const tr = require('./tr.json');
const es = require('./es.json');

const dictionaries = { en, tr, es };

function t(language, keyPath) {
  const dict = dictionaries[language] || dictionaries.en;
  const parts = keyPath.split('.');
  let value = dict;
  for (const part of parts) {
    value = value?.[part];
  }
  if (value === undefined) {
    // fallback to English if key missing in target language
    value = parts.reduce((acc, part) => acc?.[part], dictionaries.en);
  }
  return value ?? keyPath;
}

module.exports = { t, dictionaries };
