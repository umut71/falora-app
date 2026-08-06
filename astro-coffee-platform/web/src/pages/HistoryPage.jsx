import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';
import AdBanner from '../components/AdBanner';

const TYPE_LABELS = {
  fortune: 'Kahve Falı',
  star_chart: 'Yıldız Haritası',
};

export default function HistoryPage() {
  const { user } = useAuth();
  const [historyItems, setHistoryItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    apiClient
      .get('/users/me/history')
      .then((res) => {
        if (!isMounted) return;
        setHistoryItems(res.data.data.history || []);
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(err.response?.data?.message || 'Geçmiş yüklenemedi.');
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="max-w-5xl mx-auto mt-10 p-6 space-y-6">
      <AdBanner user={user} />
      <div className="bg-mystic-900/80 border border-gold-500/20 rounded-3xl p-6">
        <h1 className="text-3xl font-bold text-gold-300 mb-2">Geçmiş Fallarım</h1>
        <p className="text-gold-200/70">Burada geçmiş kahve falı ve yıldız haritası kayıtlarını görüntüleyebilirsin.</p>
      </div>

      {loading && (
        <div className="rounded-3xl bg-mystic-950/90 border border-gold-500/10 p-8 text-center text-gold-100">
          Yükleniyor...
        </div>
      )}

      {error && (
        <div className="rounded-3xl bg-red-900/80 border border-red-500/20 p-6 text-red-100">
          {error}
        </div>
      )}

      {!loading && !historyItems.length && !error && (
        <div className="rounded-3xl bg-mystic-950/80 border border-gold-500/10 p-8 text-center text-gold-200">
          Henüz geçmiş kaydın yok. Yeni bir fal siparişi vererek burayı doldurabilirsin.
        </div>
      )}

      <div className="grid gap-5">
        {historyItems.map((item) => (
          <article
            key={`${item.type}-${item.id}`}
            className="rounded-3xl bg-mystic-950/90 border border-gold-500/20 p-6 shadow-lg shadow-black/20"
          >
            <div className="flex items-start gap-4 mb-3">
              <div className="w-20 h-20 flex-shrink-0">
                {item.type === 'fortune' && item.summary?.image_url ? (
                  <img src={item.summary.image_url} alt="thumb" className="w-20 h-20 object-cover rounded-lg" />
                ) : (
                  <div className="w-20 h-20 bg-mystic-950/60 rounded-lg flex items-center justify-center text-gold-200">{item.type === 'fortune' ? '☕' : '✨'}</div>
                )}
              </div>

              <div className="flex-1">
                <p className="text-sm text-gold-200/70">{new Date(item.created_at).toLocaleString('tr-TR')}</p>
                <h2 className="text-xl font-semibold text-gold-100">
                  {item.type === 'fortune' ? 'Kahve Falı' : 'Yıldız Haritası'}{item.summary?.subject_name ? ` — ${item.summary.subject_name}` : ''}
                </h2>
                <p className="text-gold-100/80 leading-relaxed mt-2 mb-3">
                  {item.preview_text || 'Henüz firma tarafından yorumlanmamış.'}
                </p>

                <div className="flex flex-wrap gap-3 text-sm text-gold-200/70 mb-2">
                  {item.type === 'fortune' ? (
                    <>
                      <span>Kredi: {item.summary?.credits_used ?? item.data?.credits_used ?? '—'}</span>
                      <span>Soru: {item.summary?.questions_used ?? item.data?.questions_used ?? '—'}</span>
                    </>
                  ) : (
                    <>
                      <span>Doğum Tarihi: {item.summary?.birth_date || item.data?.birth_date || 'Bilinmiyor'}</span>
                      <span>Doğum Yeri: {item.summary?.birth_place || item.data?.birth_place || 'Bilinmiyor'}</span>
                    </>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-end gap-3">
                <span className="inline-flex items-center rounded-full bg-gold-500/10 px-3 py-1 text-sm text-gold-200">
                  {item.status?.toUpperCase() || 'Beklemede'}
                </span>
                <Link
                  to={item.type === 'fortune' ? `/fortune/${item.id}` : `/star-map/${item.id}`}
                  className="inline-flex items-center rounded-full bg-gold-500/20 border border-gold-500/30 px-4 py-2 text-gold-100 hover:bg-gold-500/10"
                >
                  Detaya Git
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
