import React, { useEffect, useState } from 'react';
import apiClient from '../api/client';

// Minimal admin dashboard: usage stats + user list + credit adjustment form
// + a table of recently generated fortunes with regenerate action.
export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [fortunes, setFortunes] = useState([]);
  const [adjustForm, setAdjustForm] = useState({ user_id: '', amount: 5, direction: 'add', type: 'credit' });
  const [message, setMessage] = useState('');

  async function loadAll() {
    const [statsRes, usersRes, fortunesRes] = await Promise.all([
      apiClient.get('/admin/stats'),
      apiClient.get('/admin/users'),
      apiClient.get('/admin/fortunes'),
    ]);
    setStats(statsRes.data.data);
    setUsers(usersRes.data.data.users);
    setFortunes(fortunesRes.data.data.fortunes);
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleAdjust(e) {
    e.preventDefault();
    setMessage('');
    try {
      await apiClient.post('/admin/credits/adjust', adjustForm);
      setMessage('Krediler güncellendi.');
      loadAll();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Kredi güncellenemedi');
    }
  }

  async function handleRegenerate(fortuneId) {
    await apiClient.post('/admin/fortunes/regenerate', { fortune_id: fortuneId });
    setMessage(`${fortuneId} için yeniden oluşturma sıraya alındı`);
    loadAll();
  }

  return (
    <div className="max-w-5xl mx-auto mt-10 p-6 space-y-8">
      <h1 className="text-2xl font-bold text-gold-300">Yönetim Paneli</h1>

      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Toplam Kullanıcı" value={stats.totalUsers} />
          <StatCard label="Toplam Fal" value={stats.totalFortunes} />
        </div>
      )}

      <section>
        <h2 className="text-xl font-semibold mb-2 text-gold-200">Kullanıcı Kredisi Ayarla</h2>
        {message && <p className="text-gold-300 mb-2">{message}</p>}
        <form onSubmit={handleAdjust} className="flex flex-wrap gap-2 items-end">
          <input
            placeholder="Kullanıcı ID"
            value={adjustForm.user_id}
            onChange={(e) => setAdjustForm({ ...adjustForm, user_id: e.target.value })}
            className="border border-gold-500/30 bg-mystic-950/60 text-gold-100 rounded px-2 py-1"
          />
          <select
            value={adjustForm.type}
            onChange={(e) => setAdjustForm({ ...adjustForm, type: e.target.value })}
            className="border border-gold-500/30 bg-mystic-950/60 text-gold-100 rounded px-2 py-1"
          >
            <option value="credit">Kredi</option>
            <option value="question">Soru</option>
          </select>
          <select
            value={adjustForm.direction}
            onChange={(e) => setAdjustForm({ ...adjustForm, direction: e.target.value })}
            className="border border-gold-500/30 bg-mystic-950/60 text-gold-100 rounded px-2 py-1"
          >
            <option value="add">Ekle</option>
            <option value="deduct">Düş</option>
          </select>
          <input
            type="number"
            min={1}
            value={adjustForm.amount}
            onChange={(e) => setAdjustForm({ ...adjustForm, amount: parseInt(e.target.value, 10) })}
            className="border border-gold-500/30 bg-mystic-950/60 text-gold-100 rounded px-2 py-1 w-20"
          />
          <button type="submit" className="bg-gold-600 text-mystic-950 font-semibold px-4 py-1 rounded hover:bg-gold-500">
            Uygula
          </button>
        </form>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-2 text-gold-200">Kullanıcılar</h2>
        <table className="w-full text-sm bg-mystic-900/70 border border-gold-500/20 text-gold-100 shadow rounded">
          <thead>
            <tr className="text-left border-b border-gold-500/20">
              <th className="p-2">E-posta</th>
              <th className="p-2">Paket</th>
              <th className="p-2">Kredi</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-gold-500/10">
                <td className="p-2">{u.email}</td>
                <td className="p-2">{u.subscription_tier}</td>
                <td className="p-2">{u.remaining_credits}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-2 text-gold-200">Son Fallar</h2>
        <table className="w-full text-sm bg-mystic-900/70 border border-gold-500/20 text-gold-100 shadow rounded">
          <thead>
            <tr className="text-left border-b border-gold-500/20">
              <th className="p-2">ID</th>
              <th className="p-2">Durum</th>
              <th className="p-2">Kalite</th>
              <th className="p-2"></th>
            </tr>
          </thead>
          <tbody>
            {fortunes.map((f) => (
              <tr key={f.id} className="border-b border-gold-500/10">
                <td className="p-2">{f.id.slice(0, 8)}...</td>
                <td className="p-2">{f.status}</td>
                <td className="p-2">{f.quality_score ?? '-'}</td>
                <td className="p-2">
                  <button
                    onClick={() => handleRegenerate(f.id)}
                    className="text-gold-300 underline hover:text-gold-200"
                  >
                    Yeniden Oluştur
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="bg-mystic-900/70 border border-gold-500/20 shadow rounded-xl p-4 text-center">
      <p className="text-gold-200/70 text-sm">{label}</p>
      <p className="text-2xl font-bold text-gold-300">{value}</p>
    </div>
  );
}
