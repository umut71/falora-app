import React, { useEffect, useState } from 'react';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function SubscriptionPage() {
  const { user, setUser } = useAuth();
  const [plans, setPlans] = useState([]);
  const [error, setError] = useState('');
  const [purchasing, setPurchasing] = useState(null);

  useEffect(() => {
    apiClient
      .get('/subscriptions/plans')
      .then((res) => setPlans(res.data.data.plans))
      .catch((err) => setError(err.response?.data?.message || 'Planlar yüklenemedi'));
  }, []);

  async function handlePurchase(tier) {
    setPurchasing(tier);
    setError('');
    try {
      const res = await apiClient.post('/subscriptions/purchase', { tier });
      setUser(res.data.data.user);
    } catch (err) {
      setError(err.response?.data?.message || 'Satın alma başarısız oldu');
    } finally {
      setPurchasing(null);
    }
  }

  return (
    <div className="max-w-4xl mx-auto mt-10 p-6">
      <h1 className="text-2xl font-bold text-gold-300 mb-6">Planını Seç</h1>
      {error && <p className="text-red-400 mb-4">{error}</p>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <div key={plan.tier} className="bg-mystic-900/70 border border-gold-500/20 backdrop-blur rounded-xl shadow p-6 flex flex-col text-gold-100">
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
              onClick={() => handlePurchase(plan.tier)}
              disabled={purchasing === plan.tier || user?.subscription_tier === plan.tier}
              className="mt-auto bg-gold-600 text-mystic-950 font-semibold rounded py-2 disabled:opacity-50 hover:bg-gold-500"
            >
              {user?.subscription_tier === plan.tier
                ? 'Mevcut plan'
                : purchasing === plan.tier
                ? 'İşleniyor...'
                : 'Abone Ol'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
