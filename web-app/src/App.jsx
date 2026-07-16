import React, { useState } from 'react';
import ZodiacSelector from './components/ZodiacSelector';
import FortuneResult from './components/FortuneResult';

export default function App() {
  const [selectedSign, setSelectedSign] = useState('aries');
  const [fortune, setFortune] = useState('');
  const [analysis, setAnalysis] = useState('');

  async function handleGenerate() {
    try {
      const response = await fetch('http://localhost:4000/api/horoscope', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': 'web-user',
          'x-language': 'en',
          'x-currency': 'USD'
        },
        body: JSON.stringify({ sign: selectedSign })
      });
      const data = await response.json();
      setFortune(data?.horoscope?.content || 'No fortune generated yet');
    } catch (error) {
      setFortune('Unable to connect to the backend.');
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 text-slate-800">
      <div className="mx-auto max-w-5xl rounded-[32px] bg-white p-8 shadow-xl">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-500">AI Astrology</p>
            <h1 className="mt-2 text-4xl font-semibold">Global fortune telling platform</h1>
            <p className="mt-3 max-w-2xl text-slate-600">Daily horoscopes, personal Q&A, coffee fortune, and subscription management in one experience.</p>
          </div>
          <div className="rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-600">AdSense placeholder</div>
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
            <h2 className="text-xl font-semibold">Choose your zodiac sign</h2>
            <div className="mt-4">
              <ZodiacSelector onSelect={setSelectedSign} />
            </div>
            <button onClick={handleGenerate} className="mt-6 rounded-2xl bg-indigo-600 px-4 py-3 font-medium text-white">Generate horoscope</button>
          </div>
          <div>
            <FortuneResult fortune={fortune} analysis={analysis} />
          </div>
        </div>
      </div>
    </div>
  );
}
