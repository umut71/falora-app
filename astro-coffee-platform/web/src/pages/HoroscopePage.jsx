import React, { useEffect, useState } from 'react';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';

const SIGNS = [
  'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo',
  'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces',
];

const SIGN_TR = {
  aries: 'Koç',
  taurus: 'Boğa',
  gemini: 'İkizler',
  cancer: 'Yengeç',
  leo: 'Aslan',
  virgo: 'Başak',
  libra: 'Terazi',
  scorpio: 'Akrep',
  sagittarius: 'Yay',
  capricorn: 'Oğlak',
  aquarius: 'Kova',
  pisces: 'Balık',
};

export default function HoroscopePage() {
  const { user } = useAuth();
  const [sign, setSign] = useState('aries');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function fetchHoroscope(selectedSign) {
    setLoading(true);
    setError('');
    try {
      const res = await apiClient.get(`/horoscopes/${selectedSign}`);
      setContent(res.data.data.content);
    } catch (err) {
      setError(err.response?.data?.message || 'Burç yorumu yüklenemedi');
      setContent('');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchHoroscope(sign);
  }, [sign]);

  return (
    <div className="max-w-2xl mx-auto mt-10 p-6">
      <h1 className="text-2xl font-bold text-gold-300 mb-4">Günlük Burç Yorumun</h1>
      <select
        value={sign}
        onChange={(e) => setSign(e.target.value)}
        className="border border-gold-500/30 bg-mystic-950/60 text-gold-100 rounded px-3 py-2 mb-4"
      >
        {SIGNS.map((s) => (
          <option key={s} value={s}>
            {SIGN_TR[s]}
          </option>
        ))}
      </select>

      {loading && <p className="text-gold-100/80">Yükleniyor...</p>}
      {error && <p className="text-red-400">{error}</p>}
      {!loading && content && (
        <div className="bg-mystic-900/70 border border-gold-500/20 shadow-lg rounded-xl p-6 leading-relaxed text-gold-100 backdrop-blur">{content}</div>
      )}
    </div>
  );
}
