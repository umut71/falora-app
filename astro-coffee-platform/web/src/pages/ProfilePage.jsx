import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';

// Profil + Cüzdan + Hesap Silme sayfası.
// - Profil bilgilerini görüntüle/düzenle (GET/PUT /users/me)
// - Kredi bakiyesi ve kredi hareketi geçmişi (GET /users/me/credits)
// - Ödeme geçmişi (GET /users/me/transactions)
// - Hesap silme: şifre + "HESABIMI SIL" yazılı onayı (DELETE /users/me)
export default function ProfilePage() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ display_name: '', first_name: '', last_name: '', avatar_url: '', language: '', country: '', bio: '', timezone: '', birth_date: '', birth_time: '', birth_time_known: true, birth_place: '' });
  const [profileMsg, setProfileMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const [wallet, setWallet] = useState(null);
  const [payments, setPayments] = useState([]);

  const [showDelete, setShowDelete] = useState(false);
  const [deleteForm, setDeleteForm] = useState({ password: '', confirmation: '' });
  const [deleteMsg, setDeleteMsg] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        display_name: user.display_name || '',
        avatar_url: user.avatar_url || '',
        language: user.language || '',
        country: user.country || '',
        bio: user.bio || '',
        timezone: user.timezone || '',
        birth_date: user.birth_date || '',
        birth_time: user.birth_time || '',
        birth_time_known: user.birth_time_known !== undefined ? user.birth_time_known : true,
        birth_place: user.birth_place || '',
      });
    }
  }, [user]);

  useEffect(() => {
    apiClient
      .get('/users/me/credits')
      .then((res) => setWallet(res.data.data))
      .catch(() => {});
    apiClient
      .get('/users/me/transactions')
      .then((res) => setPayments(res.data.data.payments))
      .catch(() => {});
  }, []);

  async function handleSaveProfile(e) {
    e.preventDefault();
    setSaving(true);
    setProfileMsg('');
    try {
      const res = await apiClient.put('/users/me', form);
      setUser(res.data.data.user);
      setProfileMsg('Profiliniz başarıyla güncellendi.');
    } catch (err) {
      setProfileMsg(err.response?.data?.message || 'Profil güncellenemedi.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAccount(e) {
    e.preventDefault();
    setDeleteMsg('');
    setDeleting(true);
    try {
      await apiClient.delete('/users/me', { data: deleteForm });
      logout();
      navigate('/', { replace: true });
    } catch (err) {
      setDeleteMsg(err.response?.data?.message || 'Hesap silinemedi. Lütfen tekrar deneyin.');
    } finally {
      setDeleting(false);
    }
  }

  const statusLabels = {
    SUCCEEDED: 'Başarılı',
    PENDING: 'Beklemede',
    FAILED: 'Başarısız',
    CANCELLED: 'İptal',
  };

  const txTypeLabels = {
    CREDIT_ADD: 'Kredi Eklendi',
    CREDIT_DEDUCT: 'Kredi Kullanıldı',
    QUESTION_ADD: 'Soru Hakkı Eklendi',
    QUESTION_DEDUCT: 'Soru Hakkı Kullanıldı',
  };

  return (
    <div className="max-w-4xl mx-auto mt-10 p-6 space-y-8">
      <h1 className="text-2xl font-bold text-gold-300">Profilim</h1>

      {/* Profil bilgileri */}
      <section className="bg-mystic-900/70 border border-gold-500/20 rounded-xl p-6 text-gold-100">
        <h2 className="text-lg font-semibold text-gold-200 mb-4">Hesap Bilgileri</h2>
        <p className="text-sm text-gold-100/70 mb-4">E-posta: {user?.email}</p>
        {profileMsg && <p className="text-gold-300 mb-3">{profileMsg}</p>}
        <form onSubmit={handleSaveProfile} className="space-y-3">
          <label className="block text-sm">
            Ad
            <input
              value={form.first_name}
              onChange={(e) => setForm({ ...form, first_name: e.target.value })}
              maxLength={80}
              className="mt-1 w-full border border-gold-500/30 bg-mystic-950/60 text-gold-100 rounded px-3 py-2"
            />
          </label>
          <label className="block text-sm">
            Soyad
            <input
              value={form.last_name}
              onChange={(e) => setForm({ ...form, last_name: e.target.value })}
              maxLength={80}
              className="mt-1 w-full border border-gold-500/30 bg-mystic-950/60 text-gold-100 rounded px-3 py-2"
            />
          </label>
          <label className="block text-sm">
            Görünen Ad
            <input
              value={form.display_name}
              onChange={(e) => setForm({ ...form, display_name: e.target.value })}
              maxLength={120}
              className="mt-1 w-full border border-gold-500/30 bg-mystic-950/60 text-gold-100 rounded px-3 py-2"
            />
          </label>
          <label className="block text-sm">
            Profil Fotoğrafı URL
            <input
              value={form.avatar_url}
              onChange={(e) => setForm({ ...form, avatar_url: e.target.value })}
              maxLength={500}
              className="mt-1 w-full border border-gold-500/30 bg-mystic-950/60 text-gold-100 rounded px-3 py-2"
            />
          </label>
          <label className="block text-sm">
            Dil Kodu
            <input
              value={form.language}
              onChange={(e) => setForm({ ...form, language: e.target.value })}
              maxLength={5}
              placeholder="tr"
              className="mt-1 w-full border border-gold-500/30 bg-mystic-950/60 text-gold-100 rounded px-3 py-2"
            />
          </label>
          <label className="block text-sm">
            Ülke Kodu
            <input
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value.toUpperCase() })}
              maxLength={2}
              placeholder="TR"
              className="mt-1 w-full border border-gold-500/30 bg-mystic-950/60 text-gold-100 rounded px-3 py-2"
            />
          </label>
          <label className="block text-sm">
            Doğum Tarihi
            <input
              value={form.birth_date}
              onChange={(e) => setForm({ ...form, birth_date: e.target.value })}
              placeholder="YYYY-AA-GG"
              className="mt-1 w-full border border-gold-500/30 bg-mystic-950/60 text-gold-100 rounded px-3 py-2"
            />
          </label>
          <label className="block text-sm">
            Doğum Saati
            <input
              value={form.birth_time}
              onChange={(e) => setForm({ ...form, birth_time: e.target.value })}
              placeholder="SS:DD"
              className="mt-1 w-full border border-gold-500/30 bg-mystic-950/60 text-gold-100 rounded px-3 py-2"
            />
          </label>
          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={form.birth_time_known}
              onChange={(e) => setForm({ ...form, birth_time_known: e.target.checked })}
              className="h-4 w-4 rounded border-gold-500 text-gold-600 focus:ring-gold-500"
            />
            Doğum saatini biliyorum
          </label>
          <label className="block text-sm">
            Doğum Yeri
            <input
              value={form.birth_place}
              onChange={(e) => setForm({ ...form, birth_place: e.target.value })}
              className="mt-1 w-full border border-gold-500/30 bg-mystic-950/60 text-gold-100 rounded px-3 py-2"
            />
          </label>
          <label className="block text-sm">
            Hakkımda
            <textarea
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              maxLength={500}
              rows={3}
              className="mt-1 w-full border border-gold-500/30 bg-mystic-950/60 text-gold-100 rounded px-3 py-2"
            />
          </label>
          <label className="block text-sm">
            Saat Dilimi (örn. Europe/Istanbul)
            <input
              value={form.timezone}
              onChange={(e) => setForm({ ...form, timezone: e.target.value })}
              maxLength={64}
              className="mt-1 w-full border border-gold-500/30 bg-mystic-950/60 text-gold-100 rounded px-3 py-2"
            />
          </label>
          <button
            type="submit"
            disabled={saving}
            className="bg-gold-600 text-mystic-950 font-semibold rounded px-6 py-2 hover:bg-gold-500 disabled:opacity-50"
          >
            {saving ? 'Kaydediliyor...' : 'Kaydet'}
          </button>
        </form>
      </section>

      {/* Cüzdan */}
      <section className="bg-mystic-900/70 border border-gold-500/20 rounded-xl p-6 text-gold-100">
        <h2 className="text-lg font-semibold text-gold-200 mb-4">Cüzdanım</h2>
        {wallet && (
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="text-center bg-mystic-950/60 border border-gold-500/20 rounded-lg p-4">
              <p className="text-2xl font-bold text-gold-300">{wallet.balance.remaining_credits}</p>
              <p className="text-sm text-gold-100/70">Fal Hakkı</p>
            </div>
            <div className="text-center bg-mystic-950/60 border border-gold-500/20 rounded-lg p-4">
              <p className="text-2xl font-bold text-gold-300">{wallet.balance.remaining_questions}</p>
              <p className="text-sm text-gold-100/70">Soru Hakkı</p>
            </div>
            <div className="text-center bg-mystic-950/60 border border-gold-500/20 rounded-lg p-4">
              <p className="text-2xl font-bold text-gold-300">{wallet.balance.subscription_tier}</p>
              <p className="text-sm text-gold-100/70">Paket</p>
            </div>
          </div>
        )}

        <h3 className="text-sm font-semibold text-gold-200 mb-2">Kredi Hareketleri</h3>
        {wallet?.transactions?.length ? (
          <table className="w-full text-sm mb-6">
            <thead>
              <tr className="text-left border-b border-gold-500/20 text-gold-200">
                <th className="p-2">Tarih</th>
                <th className="p-2">İşlem</th>
                <th className="p-2">Miktar</th>
                <th className="p-2">Kalan</th>
              </tr>
            </thead>
            <tbody>
              {wallet.transactions.map((tx) => (
                <tr key={tx.id} className="border-b border-gold-500/10">
                  <td className="p-2">{new Date(tx.created_at).toLocaleString('tr-TR')}</td>
                  <td className="p-2">{txTypeLabels[tx.type] || tx.type}</td>
                  <td className="p-2">{tx.type.includes('DEDUCT') ? '-' : '+'}{tx.amount}</td>
                  <td className="p-2">{tx.balance_after}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm text-gold-100/60 mb-6">Henüz kredi hareketi bulunmuyor.</p>
        )}

        <h3 className="text-sm font-semibold text-gold-200 mb-2">Ödeme Geçmişi</h3>
        {payments.length ? (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b border-gold-500/20 text-gold-200">
                <th className="p-2">Tarih</th>
                <th className="p-2">Paket</th>
                <th className="p-2">Tutar</th>
                <th className="p-2">Durum</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id} className="border-b border-gold-500/10">
                  <td className="p-2">{new Date(p.created_at).toLocaleString('tr-TR')}</td>
                  <td className="p-2">{p.package_code}</td>
                  <td className="p-2">{p.amount_gross} {p.currency}</td>
                  <td className="p-2">{statusLabels[p.status] || p.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm text-gold-100/60">Henüz ödeme kaydınız bulunmuyor.</p>
        )}
      </section>

      {/* Tehlikeli bölge — hesap silme */}
      <section className="bg-mystic-900/70 border border-red-500/40 rounded-xl p-6 text-gold-100">
        <h2 className="text-lg font-semibold text-red-400 mb-2">Tehlikeli Bölge</h2>
        <p className="text-sm text-gold-100/70 mb-4">
          Hesabınızı sildiğinizde tüm fallarınız, yıldız haritalarınız, kredileriniz ve profil
          bilgileriniz kalıcı olarak silinir. Bu işlem geri alınamaz.
        </p>
        {!showDelete ? (
          <button
            onClick={() => setShowDelete(true)}
            className="bg-red-600 text-white font-semibold rounded px-6 py-2 hover:bg-red-500"
          >
            Hesabımı Sil
          </button>
        ) : (
          <form onSubmit={handleDeleteAccount} className="space-y-3 max-w-md">
            {deleteMsg && <p className="text-red-400">{deleteMsg}</p>}
            <label className="block text-sm">
              Şifreniz
              <input
                type="password"
                value={deleteForm.password}
                onChange={(e) => setDeleteForm({ ...deleteForm, password: e.target.value })}
                required
                className="mt-1 w-full border border-red-500/40 bg-mystic-950/60 text-gold-100 rounded px-3 py-2"
              />
            </label>
            <label className="block text-sm">
              Onaylamak için büyük harflerle <strong>HESABIMI SIL</strong> yazın
              <input
                value={deleteForm.confirmation}
                onChange={(e) => setDeleteForm({ ...deleteForm, confirmation: e.target.value })}
                required
                placeholder="HESABIMI SIL"
                className="mt-1 w-full border border-red-500/40 bg-mystic-950/60 text-gold-100 rounded px-3 py-2"
              />
            </label>
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={deleting || deleteForm.confirmation !== 'HESABIMI SIL'}
                className="bg-red-600 text-white font-semibold rounded px-6 py-2 hover:bg-red-500 disabled:opacity-50"
              >
                {deleting ? 'Siliniyor...' : 'Kalıcı Olarak Sil'}
              </button>
              <button
                type="button"
                onClick={() => { setShowDelete(false); setDeleteForm({ password: '', confirmation: '' }); setDeleteMsg(''); }}
                className="border border-gold-500/40 text-gold-200 rounded px-6 py-2 hover:bg-mystic-800"
              >
                Vazgeç
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
