import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';
import AdBanner from '../components/AdBanner';

const TERMINAL_STATES = ['COMPLETED', 'FAILED', 'REJECTED_NSFW'];

// Polls GET /api/fortunes/:id every 2s until the async pipeline (vision ->
// LLM -> quality check) reaches a terminal state.
export default function FortuneResultPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [fortune, setFortune] = useState(null);
  const [error, setError] = useState('');
  const [ttsLoading, setTtsLoading] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    async function poll() {
      try {
        const res = await apiClient.get(`/fortunes/${id}`);
        setFortune(res.data.data.fortune);
        if (TERMINAL_STATES.includes(res.data.data.fortune.status)) {
          clearInterval(intervalRef.current);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Fal yüklenemedi');
        clearInterval(intervalRef.current);
      }
    }

    poll();
    intervalRef.current = setInterval(poll, 2000);
    return () => clearInterval(intervalRef.current);
  }, [id]);

  async function requestAudio() {
    if (ttsLoading) return;
    setTtsLoading(true);
    try {
      const res = await apiClient.post(`/fortunes/${id}/tts`);
      setFortune((prev) => ({ ...prev, tts_url: res.data.data.tts_url }));
    } catch (err) {
      setError(err.response?.data?.message || 'Ses oluşturulamadı');
    } finally {
      setTtsLoading(false);
    }
  }

  async function handleShare() {
    if (!fortune) return;
    const text = `${fortune.final_text || ''}\n\nGörüntü: ${fortune.image_url || ''}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Kahve Falım', text, url: window.location.href });
      } catch (e) {
        console.warn('Share failed', e);
      }
    } else if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(text + '\n' + window.location.href);
        alert('Fal metni panoya kopyalandı.');
      } catch (e) {
        alert('Paylaşma desteklenmiyor ve panoya kopyalama başarısız.');
      }
    } else {
      alert('Tarayıcınız paylaşımı desteklemiyor.');
    }
  }

  if (error) return <p className="text-red-400 text-center mt-10">{error}</p>;
  if (!fortune) return <p className="text-center mt-10 text-gold-100">Geleceğiniz şekilleniyor...</p>;

  return (
    <div className="max-w-2xl mx-auto mt-10 p-6">
      <AdBanner user={user} />
      <div className="bg-mystic-900/70 border border-gold-500/20 backdrop-blur rounded-xl shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-gold-300">Kahve Falın</h1>
          <span className="inline-flex items-center rounded-full bg-gold-500/10 px-3 py-1 text-sm text-gold-200">{fortune.status}</span>
        </div>

        {['PENDING', 'PROCESSING'].includes(fortune.status) && (
          <p className="text-gold-100/80">Falın hazırlanıyor... lütfen bekle ☕✨</p>
        )}

        {fortune.status === 'REJECTED_NSFW' && (
          <p className="text-red-400">
            Bu görsel işlenemedi. Lütfen uygun bir kahve fincanı fotoğrafı yükle.
          </p>
        )}

        {fortune.status === 'FAILED' && (
          <p className="text-red-400">Bir hata oluştu: {fortune.error_message}</p>
        )}

        {fortune.status === 'COMPLETED' && (
          <>
            <img
              src={fortune.image_url}
              alt="kahve fincanı"
              className="w-full max-h-72 object-contain rounded mb-4"
            />
            <p className="whitespace-pre-line leading-relaxed text-gold-100">{fortune.final_text}</p>
            <div className="mt-4 flex items-center gap-3">
              <button
                onClick={requestAudio}
                disabled={ttsLoading}
                className={`bg-gold-600 text-mystic-950 font-semibold px-4 py-2 rounded ${ttsLoading ? 'opacity-60 cursor-not-allowed' : 'hover:bg-gold-500'}`}
              >
                {ttsLoading ? 'Oluşturuluyor...' : fortune.tts_url ? 'Sesi Yeniden Oluştur' : 'Falımı Dinle'}
              </button>
              {fortune.tts_url && <audio controls src={fortune.tts_url} />}
              <button
                onClick={handleShare}
                className="ml-2 inline-flex items-center gap-2 border border-gold-500/30 text-gold-100 px-3 py-2 rounded hover:bg-mystic-800"
              >
                Paylaş
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
