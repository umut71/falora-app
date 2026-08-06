import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';

const SIGN_TR = {
  aries: 'Koç', taurus: 'Boğa', gemini: 'İkizler', cancer: 'Yengeç',
  leo: 'Aslan', virgo: 'Başak', libra: 'Terazi', scorpio: 'Akrep',
  sagittarius: 'Yay', capricorn: 'Oğlak', aquarius: 'Kova', pisces: 'Balık',
};

export default function StarMapPage() {
  const navigate = useNavigate();
  const [subjectName, setSubjectName] = useState('');
  const [relation, setRelation] = useState('SELF');
  const [birthDate, setBirthDate] = useState('');
  const [birthTime, setBirthTime] = useState('');
  const [timeUnknown, setTimeUnknown] = useState(false);
  const [birthPlace, setBirthPlace] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!subjectName || !birthDate || !birthPlace || (!timeUnknown && !birthTime)) {
      setError('Lütfen ad, doğum tarihi, doğum yeri ve (biliniyorsa) saat bilgisini gir.');
      return;
    }

    setLoading(true);
    setResult(null);
    try {
      const res = await apiClient.post('/star-map', {
        subject_name: subjectName,
        relation,
        birth_date: birthDate,
        birth_time: timeUnknown ? '12:00' : birthTime,
        birth_time_known: !timeUnknown,
        birth_place: birthPlace,
          language: 'tr',
      });
        navigate(`/star-map/${res.data.data.star_chart.id}`);
    } catch (err) {
      const data = err.response?.data;
      const detailMsg = Array.isArray(data?.details) ? data.details.join(' ') : '';
      setError([data?.message, detailMsg].filter(Boolean).join(' — ') || 'Yıldız haritası oluşturulamadı.');
    } finally {
      setLoading(false);
    }
  }

  const chart = result?.chart_json;

  return (
    <div className="max-w-2xl mx-auto mt-10 p-6">
      <h1 className="text-2xl font-bold text-gold-300 mb-2">Yıldız Haritası</h1>
      <p className="text-gold-100/80 mb-6">
        Doğum tarihi, saati ve yerine göre gerçek gezegen konumlarınla kişisel bir harita çıkar.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4 mb-8">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setRelation('SELF')}
            className={`px-4 py-2 rounded-full border ${relation === 'SELF' ? 'bg-gold-400 text-mystic-950 border-gold-400' : 'border-gold-500/30 text-gold-100'}`}
          >
            Kendim
          </button>
          <button
            type="button"
            onClick={() => setRelation('OTHER')}
            className={`px-4 py-2 rounded-full border ${relation === 'OTHER' ? 'bg-gold-400 text-mystic-950 border-gold-400' : 'border-gold-500/30 text-gold-100'}`}
          >
            Başkası İçin
          </button>
        </div>

        <input
          className="w-full border border-gold-500/30 bg-mystic-950/60 text-gold-100 rounded px-3 py-2"
          placeholder="Ad (örn. Ayşe)"
          value={subjectName}
          onChange={(e) => setSubjectName(e.target.value)}
        />
        <input
          type="date"
          className="w-full border border-gold-500/30 bg-mystic-950/60 text-gold-100 rounded px-3 py-2"
          placeholder="Doğum tarihi"
          value={birthDate}
          onChange={(e) => setBirthDate(e.target.value)}
        />
        <input
          type="time"
          className="w-full border border-gold-500/30 bg-mystic-950/60 text-gold-100 rounded px-3 py-2 disabled:opacity-40"
          placeholder="Doğum saati"
          value={birthTime}
          onChange={(e) => setBirthTime(e.target.value)}
          disabled={timeUnknown}
        />
        <label className="flex items-center gap-2 text-gold-100/80 text-sm">
          <input type="checkbox" checked={timeUnknown} onChange={(e) => setTimeUnknown(e.target.checked)} />
          Doğum saatini bilmiyorum
        </label>
        <input
          className="w-full border border-gold-500/30 bg-mystic-950/60 text-gold-100 rounded px-3 py-2"
          placeholder="Doğum yeri (örn. İstanbul, Türkiye)"
          value={birthPlace}
          onChange={(e) => setBirthPlace(e.target.value)}
        />

        {error && <p className="text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gold-400 text-mystic-950 font-bold rounded px-4 py-3 disabled:opacity-60"
        >
          {loading ? 'Hazırlanıyor...' : 'Haritamı Çıkar (1 kredi)'}
        </button>
      </form>

      {chart && (
        <div className="bg-mystic-900/70 border border-gold-500/20 shadow-lg rounded-xl p-6 leading-relaxed text-gold-100 backdrop-blur">
          <h2 className="text-lg font-bold text-gold-300 mb-3">{result.subject_name} için Yıldız Haritası</h2>
          <p>☀️ Güneş: {SIGN_TR[chart.sun.sign] || chart.sun.sign}</p>
          <p>🌙 Ay: {SIGN_TR[chart.moon.sign] || chart.moon.sign}</p>
          <p>⬆️ Yükselen: {SIGN_TR[chart.ascendant.sign] || chart.ascendant.sign}</p>
          <p className="mt-4 whitespace-pre-line">{result.interpretation_text}</p>
        </div>
      )}
    </div>
  );
}
