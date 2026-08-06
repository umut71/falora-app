import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <nav className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-mystic-950 to-mystic-800 border-b border-gold-500/30 text-gold-200">
      <Link to="/" className="text-2xl font-bold tracking-wide text-gold-300">
        ☕ FALORA
      </Link>
      <div className="flex items-center gap-4">
        <Link to="/horoscope" className="hover:text-gold-400">Günlük Burç Yorumu</Link>
        <Link to="/upload" className="hover:text-gold-400">Kahve Falı Analizi</Link>
        <Link to="/star-map" className="hover:text-gold-400">Yıldız Haritası</Link>
        <Link to="/subscription" className="hover:text-gold-400">Planlar</Link>
        {user && <Link to="/profile" className="hover:text-gold-400">Profilim</Link>}
        {user && <Link to="/history" className="hover:text-gold-400">Geçmiş</Link>}
        {user && (
          <Link
            to="/profile"
            title="Kalan fal ve soru hakkınız"
            className="flex items-center gap-1 bg-mystic-900/80 border border-gold-500/40 rounded-full px-3 py-1 text-sm hover:border-gold-400"
          >
            ☕ {user.remaining_credits === -1 ? '∞' : user.remaining_credits}
            <span className="text-gold-100/50 mx-1">·</span>
            💬 {user.remaining_questions === -1 ? '∞' : user.remaining_questions}
          </Link>
        )}
        {user?.is_admin && <Link to="/admin" className="hover:text-gold-400">Yönetim</Link>}
        {user ? (
          <button onClick={handleLogout} className="bg-gold-600 text-mystic-950 font-semibold px-3 py-1 rounded">
            Çıkış Yap ({user.email})
          </button>
        ) : (
          <Link to="/login" className="bg-gold-600 text-mystic-950 font-semibold px-3 py-1 rounded">
            Giriş Yap
          </Link>
        )}
      </div>
    </nav>
  );
}
