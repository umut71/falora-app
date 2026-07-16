import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Giriş başarısız oldu');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto mt-16 p-8 text-center">
      <h1 className="text-3xl font-bold mb-2 text-gold-300">Giriş Yap</h1>
      <p className="text-gold-200/80 italic mb-6">Geleceğin gizemlerini keşfetmeye hazır mısın?</p>
      {error && <p className="text-red-400 mb-4">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-4 text-left">
        <input
          type="email"
          placeholder="E-posta"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full bg-transparent border-b-2 border-gold-500/40 text-gold-100 placeholder-gold-200/40 px-1 py-2 focus:outline-none focus:border-gold-300"
        />
        <input
          type="password"
          placeholder="Şifre"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="w-full bg-transparent border-b-2 border-gold-500/40 text-gold-100 placeholder-gold-200/40 px-1 py-2 focus:outline-none focus:border-gold-300"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gold-600 text-mystic-950 font-semibold rounded py-2 disabled:opacity-50 hover:bg-gold-500"
        >
          {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
        </button>
      </form>
      <p className="mt-4 text-sm text-gold-100/80">
        Hesabın yok mu? <Link to="/signup" className="text-gold-300 underline">Kayıt ol</Link>
      </p>
    </div>
  );
}
