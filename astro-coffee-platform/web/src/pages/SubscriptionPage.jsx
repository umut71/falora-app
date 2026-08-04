import React, { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';

// PayTR "Bakım Modu": PayTR mağaza başvurusu onaylanana kadar gerçek ödeme
// akışı devre dışıdır. Kullanıcı ödeme yapmak istediğinde entegrasyonun
// sürdüğünü belirten bir bilgilendirme gösterilir. Başvuru onaylandığında
// bu bayrağı false yapmak yeterlidir.
const PAYTR_MAINTENANCE_MODE = true;

export default function SubscriptionPage() {
  const { user } = useAuth();
  const location = useLocation();
  const [plans, setPlans] = useState([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [selectedTier, setSelectedTier] = useState(null);
  const [maintenanceNotice, setMaintenanceNotice] = useState(false);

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

  function handleSelectPlan(tier) {
    setSelectedTier(tier);
    setError('');
    if (PAYTR_MAINTENANCE_MODE) {
      // Ödeme altyapısı hazır olana kadar kullanıcıya bilgilendirme göster.
      setMaintenanceNotice(true);
      return;
    }
    setMaintenanceNotice(false);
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
              onClick={() => handleSelectPlan(plan.tier)}
              disabled={user?.subscription_tier === plan.tier}
              className="mt-auto bg-gold-600 text-mystic-950 font-semibold rounded py-2 disabled:opacity-50 hover:bg-gold-500"
            >
              {user?.subscription_tier === plan.tier ? 'Mevcut plan' : 'Satın Al'}
            </button>
          </div>
        ))}
      </div>

      {maintenanceNotice && selectedTier && (
        <div className="mt-8 bg-mystic-900/70 border border-gold-500/40 rounded-xl p-6 text-gold-100">
          <div className="flex items-start gap-4">
            <span className="text-3xl">🛠️</span>
            <div>
              <h3 className="text-lg font-bold text-gold-300 mb-2">
                Ödeme Sistemi Çok Yakında Hizmetinizde
              </h3>
              <p className="text-gold-100/90 mb-3">
                Ödeme altyapımız <strong>PayTR</strong> ile entegrasyon aşamasındadır, çok yakında
                hizmetinizde olacağız.
              </p>
              <p className="text-sm text-gold-100/70">
                {selectedTier} paketiyle ilgilendiğiniz için teşekkür ederiz. Ödeme sistemi
                aktif olduğunda güvenli bir şekilde satın alma işleminizi
                gerçekleştirebileceksiniz. Sorularınız için:{' '}
                <a href="mailto:destek@falora.com.tr" className="text-gold-400 underline">
                  destek@falora.com.tr
                </a>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
