import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import apiClient from '../api/client';
import AdBanner from '../components/AdBanner';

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

export default function StarMapResultPage() {
  const { id } = useParams();
  const [starChart, setStarChart] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiClient
      .get(`/star-map/${id}`)
      .then((res) => setStarChart(res.data.data.star_chart))
      .catch((err) => setError(err.response?.data?.message || 'Yıldız haritası yüklenemedi.'));
  }, [id]);

  if (error) {
    return <p className="text-red-400 text-center mt-10">{error}</p>;
  }

  if (!starChart) {
    return <p className="text-gold-100 text-center mt-10">Haritan yükleniyor...</p>;
  }

  return (
    <div className="max-w-3xl mx-auto mt-10 p-6">
      <AdBanner user={null} />
      <div className="bg-mystic-900/70 border border-gold-500/20 rounded-3xl p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-3xl font-bold text-gold-300">Yıldız Haritası Detayı</h1>
          <span className="inline-flex items-center rounded-full bg-gold-500/10 px-3 py-1 text-sm text-gold-200">{starChart.status}</span>
        </div>
        <p className="text-gold-100/80 mb-6">{starChart.subject_name || 'Kişisel Harita'}</p>

        <div className="grid sm:grid-cols-2 gap-4 mb-6">
          <div className="rounded-2xl bg-mystic-950/90 border border-gold-500/20 p-4">
            <p className="text-sm text-gold-200 mb-2">Doğum Tarihi</p>
            <p className="text-gold-100">{starChart.birth_date || 'Bilinmiyor'}</p>
          </div>
          <div className="rounded-2xl bg-mystic-950/90 border border-gold-500/20 p-4">
            <p className="text-sm text-gold-200 mb-2">Doğum Saati</p>
            <p className="text-gold-100">{starChart.birth_time_known ? starChart.birth_time : 'Bilinmiyor'}</p>
          </div>
          <div className="rounded-2xl bg-mystic-950/90 border border-gold-500/20 p-4">
            <p className="text-sm text-gold-200 mb-2">Doğum Yeri</p>
            <p className="text-gold-100">{starChart.birth_place || 'Bilinmiyor'}</p>
          </div>
          <div className="rounded-2xl bg-mystic-950/90 border border-gold-500/20 p-4">
            <p className="text-sm text-gold-200 mb-2">Tür</p>
            <p className="text-gold-100">{starChart.relation === 'OTHER' ? 'Başka Biri İçin' : 'Kendim İçin'}</p>
          </div>
        </div>

        <div className="rounded-2xl bg-mystic-950/90 border border-gold-500/20 p-5 mb-6">
          <p className="text-sm text-gold-200 mb-2">Güneş Burcu</p>
          <p className="text-gold-100">{SIGN_TR[starChart.chart_json?.sun?.sign] || starChart.chart_json?.sun?.sign || '—'}</p>
        </div>
        <div className="rounded-2xl bg-mystic-950/90 border border-gold-500/20 p-5 mb-6">
          <p className="text-sm text-gold-200 mb-2">Ay Burcu</p>
          <p className="text-gold-100">{SIGN_TR[starChart.chart_json?.moon?.sign] || starChart.chart_json?.moon?.sign || '—'}</p>
        </div>
        <div className="rounded-2xl bg-mystic-950/90 border border-gold-500/20 p-5 mb-6">
          <p className="text-sm text-gold-200 mb-2">Yükselen</p>
          <p className="text-gold-100">{SIGN_TR[starChart.chart_json?.ascendant?.sign] || starChart.chart_json?.ascendant?.sign || '—'}</p>
        </div>

        <div className="rounded-2xl bg-mystic-950/90 border border-gold-500/20 p-5">
          <h2 className="text-lg text-gold-300 font-semibold mb-3">Yorum</h2>
          <p className="whitespace-pre-line text-gold-100/80">{starChart.interpretation_text || 'Yoruma ulaşılamadı.'}</p>
          <div className="mt-4 flex items-center gap-3">
            <button
              onClick={async () => {
                const text = `${starChart.subject_name || 'Yıldız Haritası'}\n\n${starChart.interpretation_text || ''}`;
                if (navigator.share) {
                  try { await navigator.share({ title: starChart.subject_name || 'Yıldız Haritası', text, url: window.location.href }); } catch (e) { console.warn(e); }
                } else if (navigator.clipboard) {
                  try { await navigator.clipboard.writeText(text + '\n' + window.location.href); alert('Harita yorumu panoya kopyalandı.'); } catch (e) { alert('Paylaşma desteklenmiyor.'); }
                } else { alert('Tarayıcınız paylaşımı desteklemiyor.'); }
              }}
              className="inline-flex items-center gap-2 border border-gold-500/30 text-gold-100 px-3 py-2 rounded hover:bg-mystic-800"
            >
              Paylaş
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
