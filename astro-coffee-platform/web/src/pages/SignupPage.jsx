import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LANGUAGE_OPTIONS, detectDefaultLocale } from '../i18n/languages';

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(() => ({ first_name: '', last_name: '', email: '', password: '', display_name: '', ...detectDefaultLocale() }));
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signup(form);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Kayıt başarısız oldu');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto mt-16 p-8 text-center">
      <h1 className="text-3xl font-bold mb-2 text-gold-300">Hesap Oluştur</h1>
      <p className="text-gold-200/80 italic mb-6">Geleceğin gizemlerini keşfetmeye hazır mısın?</p>
      {error && <p className="text-red-400 mb-4">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-4 text-left">
        <input
          placeholder="Ad"
          value={form.first_name}
          onChange={(e) => update('first_name', e.target.value)}
          className="w-full bg-transparent border-b-2 border-gold-500/40 text-gold-100 placeholder-gold-200/40 px-1 py-2 focus:outline-none focus:border-gold-300"
        />
        <input
          placeholder="Soyad"
          value={form.last_name}
          onChange={(e) => update('last_name', e.target.value)}
          className="w-full bg-transparent border-b-2 border-gold-500/40 text-gold-100 placeholder-gold-200/40 px-1 py-2 focus:outline-none focus:border-gold-300"
        />
        <input
          placeholder="Görünen ad"
          value={form.display_name}
          onChange={(e) => update('display_name', e.target.value)}
          className="w-full bg-transparent border-b-2 border-gold-500/40 text-gold-100 placeholder-gold-200/40 px-1 py-2 focus:outline-none focus:border-gold-300"
        />
        <input
          type="email"
          placeholder="E-posta"
          value={form.email}
          onChange={(e) => update('email', e.target.value)}
          required
          className="w-full bg-transparent border-b-2 border-gold-500/40 text-gold-100 placeholder-gold-200/40 px-1 py-2 focus:outline-none focus:border-gold-300"
        />
        <input
          type="password"
          placeholder="Şifre (en az 8 karakter)"
          value={form.password}
          onChange={(e) => update('password', e.target.value)}
          required
          className="w-full bg-transparent border-b-2 border-gold-500/40 text-gold-100 placeholder-gold-200/40 px-1 py-2 focus:outline-none focus:border-gold-300"
        />
        <select
          value={form.language}
          onChange={(e) => update('language', e.target.value)}
          className="w-full bg-mystic-950/60 border-b-2 border-gold-500/40 text-gold-100 px-1 py-2 focus:outline-none focus:border-gold-300"
        >
          {LANGUAGE_OPTIONS.map((opt) => (
            <option key={opt.code} value={opt.code}>{opt.label}</option>
          ))}
        </select>
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gold-600 text-mystic-950 font-semibold rounded py-2 disabled:opacity-50 hover:bg-gold-500"
        >
          {loading ? 'Hesap oluşturuluyor...' : 'Kayıt Ol'}
        </button>
      </form>
      <p className="mt-4 text-sm text-gold-100/80">
        Zaten bir hesabın var mı? <Link to="/login" className="text-gold-300 underline">Giriş yap</Link>
      </p>
    </div>
  );
}
