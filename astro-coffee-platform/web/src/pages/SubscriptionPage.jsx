import React, { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';

// Countries where iyzico (Turkish payment provider) is the natural default.
// This is only a HELPER suggestion — the user can always switch providers
// manually, per product requirements.
const IYZICO_DEFAULT_COUNTRIES = ['TR'];

export default function SubscriptionPage() {
  const { user, setUser } = useAuth();
  const location = useLocation();
  const [plans, setPlans] = useState([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [selectedTier, setSelectedTier] = useState(null);
  const [provider, setProvider] = useState(
    IYZICO_DEFAULT_COUNTRIES.includes(user?.country) ? 'IYZICO' : 'STRIPE'
  );
  const [checkingOut, setCheckingOut] = useState(false);
  const [iyzicoFormHtml, setIyzicoFormHtml] = useState('');

  useEffect(() => {
    apiClient
      .get('/subscriptions/plans')
      .then((res) => setPlans(res.data.data.plans))
      .catch((err) => setError(err.response?.data?.message || 'Planlar yüklenemedi'));
  }, []);

  const checkoutStatus = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return params.get('status');
  }, [location.search]);

  useEffect(() => {
    if (checkoutStatus === 'success') {
      setNotice('Ödemeniz alındı. Krediniz kısa süre içinde hesabınıza yansıyacaktır.');
    } else if (checkoutStatus === 'failed' || checkoutStatus === 'cancelled') {
      setNotice('Ödeme tamamlanmadı. Lütfen tekrar deneyin.');
    }
  }, [checkoutStatus]);

  function openProviderChoice(tier) {
    setSelectedTier(tier);
    setError('');
    setIyzicoFormHtml('');
  }

  async function handleCheckout() {
    if (!selectedTier) return;
    setCheckingOut(true);
    setError('');
    try {
      const res = await apiClient.post('/payments/checkout', {
        provider,
        package_code: selectedTier,
      });
      const { checkout_url, checkout_form_content } = res.data.data;

      if (provider === 'IYZICO' && checkout_form_content) {
        setIyzicoFormHtml(checkout_form_content);
      } else if (checkout_url) {
        window.location.href = checkout_url;
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Ödeme başlatılamadı');
    } finally {
      setCheckingOut(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto mt-10 p-6">
      <h1 className="text-2xl font-bold text-gold-300 mb-6">Planını Seç</h1>
      {notice && <p className="text-gold-200 mb-4">{notice}</p>}
      {error && <p className="text-red-400 mb-4">{error}</p>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <div
            key={plan.tier}
            className="bg-mystic-900/70 border border-gold-500/20 backdrop-blur rounded-xl shadow p-6 flex flex-col text-gold-100"
          >
            <h2 className="text-xl font-bold mb-2 text-gold-300">{plan.tier}</h2>
            <p className="text-3xl font-bold mb-2">
              {plan.pricing.totalPrice} {plan.pricing.currency}
              <span className="text-sm font-normal">/ay</span>
            </p>
            <p className="text-gold-100/80 mb-4">
              {plan.credits === -1 ? 'Sınırsız' : plan.credits} kahve falı ·{' '}
              {plan.questions === -1 ? 'Sınırsız' : plan.questions} ek soru
            </p>
            <button
              onClick={() => openProviderChoice(plan.tier)}
              disabled={user?.subscription_tier === plan.tier}
              className="mt-auto bg-gold-600 text-mystic-950 font-semibold rounded py-2 disabled:opacity-50 hover:bg-gold-500"
            >
              {user?.subscription_tier === plan.tier ? 'Mevcut plan' : 'Satın Al'}
            </button>
          </div>
        ))}
      </div>

      {selectedTier && (
        <div className="mt-8 bg-mystic-900/70 border border-gold-500/20 rounded-xl p-6 text-gold-100">
          <h3 className="text-lg font-bold text-gold-300 mb-3">
            {selectedTier} paketi için ödeme yöntemi seç
          </h3>
          <p className="text-sm text-gold-100/70 mb-4">
            Ülkenize göre önerilen sağlayıcı otomatik seçildi; isterseniz değiştirebilirsiniz.
            Bu bir test/sandbox ödemesidir, gerçek para tahsil edilmez.
          </p>

          <div className="flex gap-4 mb-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="provider"
                checked={provider === 'IYZICO'}
                onChange={() => setProvider('IYZICO')}
              />
              iyzico (Türkiye)
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="provider"
                checked={provider === 'STRIPE'}
                onChange={() => setProvider('STRIPE')}
              />
              Stripe (Yurt dışı)
            </label>
          </div>

          {!iyzicoFormHtml && (
            <button
              onClick={handleCheckout}
              disabled={checkingOut}
              className="bg-gold-600 text-mystic-950 font-semibold rounded py-2 px-6 disabled:opacity-50 hover:bg-gold-500"
            >
              {checkingOut ? 'Yönlendiriliyor...' : 'Ödemeye Geç'}
            </button>
          )}

          {iyzicoFormHtml && (
            <div
              className="mt-4 bg-white rounded p-2"
              dangerouslySetInnerHTML={{ __html: iyzicoFormHtml }}
            />
          )}
        </div>
      )}
    </div>
  );
}
