import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AdBanner from '../components/AdBanner';

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div className="max-w-3xl mx-auto mt-10 p-6 text-center">
      <h1 className="text-4xl md:text-5xl font-bold text-gold-300 mb-3 tracking-wide">
        FALORA: AI Mistik Rehberiniz
      </h1>
      <p className="text-gold-200 text-lg mb-2 italic">
        Geleceğin gizemlerini keşfetmeye hazır mısın?
      </p>
      <p className="text-gold-100/80 mb-8">
        Günlük burç yorumunu keşfet, kahve fincanının fotoğrafını yükleyerek yapay zeka
        destekli fal yorumunu al ya da yıldız haritanla tanış.
      </p>
      <div className="flex flex-wrap justify-center gap-4">
        <Link to="/upload" className="bg-gold-600 text-mystic-950 font-semibold px-6 py-3 rounded-xl hover:bg-gold-500">
          Kahve Falı Analizi
        </Link>
        <Link to="/horoscope" className="bg-mystic-700 border border-gold-500/40 text-gold-200 px-6 py-3 rounded-xl hover:bg-mystic-600">
          Günlük Burç Yorumu
        </Link>
        <Link to="/star-map" className="bg-mystic-700 border border-gold-500/40 text-gold-200 px-6 py-3 rounded-xl hover:bg-mystic-600">
          Yıldız Haritası
        </Link>
      </div>
      <AdBanner user={user} />
    </div>
  );
}
