import React, { useState } from 'react';

const zodiacSigns = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];

export default function ZodiacSelector({ onSelect }) {
  const [selected, setSelected] = useState('Aries');

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {zodiacSigns.map((sign) => (
          <button
            key={sign}
            onClick={() => {
              setSelected(sign);
              onSelect(sign.toLowerCase());
            }}
            className={`rounded-2xl border p-3 text-left transition ${selected === sign ? 'border-indigo-500 bg-indigo-500 text-white' : 'border-slate-200 bg-white text-slate-700'}`}
          >
            {sign}
          </button>
        ))}
      </div>
      <div className="rounded-2xl bg-slate-100 p-4 text-sm text-slate-600">
        Pick your sign to receive a personalized daily fortune and guidance.
      </div>
    </div>
  );
}
