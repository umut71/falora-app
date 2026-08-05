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
  const [revenue, setRevenue] = useState(null);
  const [revenueFilter, setRevenueFilter] = useState({ from: '', to: '' });
  const [userSearch, setUserSearch] = useState('');
  const [payments, setPayments] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  async function loadRevenue() {
    const params = {};
    if (revenueFilter.from) params.from = revenueFilter.from;
    if (revenueFilter.to) params.to = revenueFilter.to;
    const res = await apiClient.get('/admin/revenue', { params });
    setRevenue(res.data.data);
  }

  async function loadUsers(search = userSearch) {
    const params = {};
    if (search) params.search = search;
    const res = await apiClient.get('/admin/users', { params });
    setUsers(res.data.data.users);
  }

  async function loadAll() {
    const [statsRes, usersRes, fortunesRes, paymentsRes, auditRes] = await Promise.all([
      apiClient.get('/admin/stats'),
      apiClient.get('/admin/users'),
      apiClient.get('/admin/fortunes'),
      apiClient.get('/admin/payments'),
      apiClient.get('/admin/audit-logs'),
    ]);
    setStats(statsRes.data.data);
    setUsers(usersRes.data.data.users);
    setFortunes(fortunesRes.data.data.fortunes);
    setPayments(paymentsRes.data.data.payments);
    setAuditLogs(auditRes.data.data.logs);
    await loadRevenue();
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

  async function handleToggleBan(u) {
    const action = u.is_active ? 'devre dışı bırakmak' : 'aktifleştirmek';
    if (!window.confirm(`${u.email} kullanıcısını ${action} istediğinize emin misiniz?`)) return;
    try {
      await apiClient.patch(`/admin/users/${u.id}`, { is_active: !u.is_active });
      setMessage(`${u.email} ${u.is_active ? 'devre dışı bırakıldı' : 'aktifleştirildi'}.`);
      loadUsers();
    } catch (err) {
      setMessage(err.response?.data?.message || 'İşlem başarısız oldu.');
    }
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
        <h2 className="text-xl font-semibold mb-2 text-gold-200">Gelir Raporu</h2>
        <div className="flex flex-wrap gap-2 items-end mb-4">
          <label className="text-sm text-gold-100/70">
            Başlangıç
            <input
              type="date"
              value={revenueFilter.from}
              onChange={(e) => setRevenueFilter({ ...revenueFilter, from: e.target.value })}
              className="block border border-gold-500/30 bg-mystic-950/60 text-gold-100 rounded px-2 py-1 mt-1"
            />
          </label>
          <label className="text-sm text-gold-100/70">
            Bitiş
            <input
              type="date"
              value={revenueFilter.to}
              onChange={(e) => setRevenueFilter({ ...revenueFilter, to: e.target.value })}
              className="block border border-gold-500/30 bg-mystic-950/60 text-gold-100 rounded px-2 py-1 mt-1"
            />
          </label>
          <button
            onClick={loadRevenue}
            className="bg-gold-600 text-mystic-950 font-semibold px-4 py-1 rounded hover:bg-gold-500"
          >
            Filtrele
          </button>
        </div>

        {revenue && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
              <StatCard label="Ödeme Sayısı" value={revenue.totals?.count ?? 0} />
              <StatCard label="Brüt Gelir" value={Number(revenue.totals?.gross ?? 0).toFixed(2)} />
              <StatCard label="Net Gelir" value={Number(revenue.totals?.net ?? 0).toFixed(2)} />
              <StatCard label="Komisyon" value={Number(revenue.totals?.commission ?? 0).toFixed(2)} />
              <StatCard label="Satılan Kredi" value={revenue.totals?.credits_sold ?? 0} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="text-gold-200 mb-1 text-sm font-semibold">Sağlayıcı Bazlı</h3>
                <table className="w-full text-sm bg-mystic-900/70 border border-gold-500/20 text-gold-100 shadow rounded">
                  <thead>
                    <tr className="text-left border-b border-gold-500/20">
                      <th className="p-2">Sağlayıcı</th>
                      <th className="p-2">Adet</th>
                      <th className="p-2">Brüt</th>
                      <th className="p-2">Net</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(revenue.byProvider || []).map((row) => (
                      <tr key={row.provider} className="border-b border-gold-500/10">
                        <td className="p-2">{row.provider}</td>
                        <td className="p-2">{row.count}</td>
                        <td className="p-2">{Number(row.gross).toFixed(2)}</td>
                        <td className="p-2">{Number(row.net).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div>
                <h3 className="text-gold-200 mb-1 text-sm font-semibold">Para Birimi Bazlı</h3>
                <table className="w-full text-sm bg-mystic-900/70 border border-gold-500/20 text-gold-100 shadow rounded">
                  <thead>
                    <tr className="text-left border-b border-gold-500/20">
                      <th className="p-2">Para Birimi</th>
                      <th className="p-2">Adet</th>
                      <th className="p-2">Brüt</th>
                      <th className="p-2">Net</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(revenue.byCurrency || []).map((row) => (
                      <tr key={row.currency} className="border-b border-gold-500/10">
                        <td className="p-2">{row.currency}</td>
                        <td className="p-2">{row.count}</td>
                        <td className="p-2">{Number(row.gross).toFixed(2)}</td>
                        <td className="p-2">{Number(row.net).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </section>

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
        <div className="flex gap-2 mb-3">
          <input
            placeholder="E-posta veya ad ile ara..."
            value={userSearch}
            onChange={(e) => setUserSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadUsers()}
            className="border border-gold-500/30 bg-mystic-950/60 text-gold-100 rounded px-3 py-1 flex-1 max-w-sm"
          />
          <button
            onClick={() => loadUsers()}
            className="bg-gold-600 text-mystic-950 font-semibold px-4 py-1 rounded hover:bg-gold-500"
          >
            Ara
          </button>
        </div>
        <table className="w-full text-sm bg-mystic-900/70 border border-gold-500/20 text-gold-100 shadow rounded">
          <thead>
            <tr className="text-left border-b border-gold-500/20">
              <th className="p-2">E-posta</th>
              <th className="p-2">Paket</th>
              <th className="p-2">Kredi</th>
              <th className="p-2">Durum</th>
              <th className="p-2"></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-gold-500/10">
                <td className="p-2">{u.email}</td>
                <td className="p-2">{u.subscription_tier}</td>
                <td className="p-2">{u.remaining_credits}</td>
                <td className="p-2">{u.is_active ? 'Aktif' : 'Pasif'}</td>
                <td className="p-2">
                  {!u.is_admin && (
                    <button
                      onClick={() => handleToggleBan(u)}
                      className={`underline ${u.is_active ? 'text-red-400 hover:text-red-300' : 'text-gold-300 hover:text-gold-200'}`}
                    >
                      {u.is_active ? 'Banla' : 'Aktifleştir'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-2 text-gold-200">Ödemeler</h2>
        <table className="w-full text-sm bg-mystic-900/70 border border-gold-500/20 text-gold-100 shadow rounded">
          <thead>
            <tr className="text-left border-b border-gold-500/20">
              <th className="p-2">Tarih</th>
              <th className="p-2">Kullanıcı</th>
              <th className="p-2">Sağlayıcı</th>
              <th className="p-2">Paket</th>
              <th className="p-2">Tutar</th>
              <th className="p-2">Durum</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p.id} className="border-b border-gold-500/10">
                <td className="p-2">{new Date(p.created_at).toLocaleString('tr-TR')}</td>
                <td className="p-2">{p.User?.email || p.user_id?.slice(0, 8)}</td>
                <td className="p-2">{p.provider}</td>
                <td className="p-2">{p.package_code}</td>
                <td className="p-2">{p.amount_gross} {p.currency}</td>
                <td className="p-2">{p.status}</td>
              </tr>
            ))}
            {!payments.length && (
              <tr><td className="p-2 text-gold-100/60" colSpan={6}>Henüz ödeme kaydı yok.</td></tr>
            )}
          </tbody>
        </table>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-2 text-gold-200">Denetim Kaydı (Audit Log)</h2>
        <table className="w-full text-sm bg-mystic-900/70 border border-gold-500/20 text-gold-100 shadow rounded">
          <thead>
            <tr className="text-left border-b border-gold-500/20">
              <th className="p-2">Tarih</th>
              <th className="p-2">Yönetici</th>
              <th className="p-2">Aksiyon</th>
              <th className="p-2">Hedef</th>
            </tr>
          </thead>
          <tbody>
            {auditLogs.map((log) => (
              <tr key={log.id} className="border-b border-gold-500/10">
                <td className="p-2">{new Date(log.created_at).toLocaleString('tr-TR')}</td>
                <td className="p-2">{log.admin?.email || '-'}</td>
                <td className="p-2">{log.action}</td>
                <td className="p-2">{log.target_type ? `${log.target_type}:${(log.target_id || '').slice(0, 8)}` : '-'}</td>
              </tr>
            ))}
            {!auditLogs.length && (
              <tr><td className="p-2 text-gold-100/60" colSpan={4}>Henüz denetim kaydı yok.</td></tr>
            )}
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
