import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';
import MysticBackground from '../components/MysticBackground';
import BackButton from '../components/BackButton';
import { colors, commonStyles } from '../theme';

const TIER_TR = {
  STARTER: 'Başlangıç',
  PREMIUM: 'Avantajlı',
  VIP: 'Premium',
};

const PLAN_FEATURES = {
  STARTER: '5 Fal Hakkı',
  PREMIUM: '15 Fal Hakkı',
  VIP: '30 Fal Hakkı + Aylık Yıldız Haritası',
};

const TIER_PRICE_TL = {
  STARTER: '₺99',
  PREMIUM: '₺149',
  VIP: '₺299',
};

const POPULAR_TIER = 'PREMIUM';

function formatPlanFeatures(tier) {
  return PLAN_FEATURES[tier] || 'Sınırsız olmayan paket';
}

function formatPrice(tier, fallback) {
  return TIER_PRICE_TL[tier] || fallback;
}

export default function SubscriptionScreen() {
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
    try {
      const res = await apiClient.post('/subscriptions/purchase', { tier });
      setUser(res.data.data.user);
    } catch (err) {
      setError(err.response?.data?.message || 'Satın alma başarısız oldu');
    } finally {
      setPurchasing(null);
    }
  }

  if (!plans.length) {
    return (
      <View style={styles.container}>
        <MysticBackground />
        <BackButton />
        <ActivityIndicator color={colors.gold} style={{ marginTop: 40, zIndex: 1 }} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MysticBackground />
      <BackButton />
      <LinearGradient
        colors={['#210c3e', '#12052b', '#05000b']}
        start={[0, 0]}
        end={[1, 1]}
        style={styles.headerBanner}
      >
        <Text style={styles.title}>Planını Seç</Text>
      </LinearGradient>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {plans.map((plan) => (
        <LinearGradient
          key={plan.tier}
          colors={['#210c3e', '#12052b', '#05000b']}
          start={[0, 0]}
          end={[1, 1]}
          style={styles.card}
        >
          <View style={styles.cardHeader}>
            <Text style={styles.tier}>{TIER_TR[plan.tier] || plan.tier}</Text>
            {plan.tier === POPULAR_TIER && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>En Popüler</Text>
              </View>
            )}
          </View>
          <Text style={styles.price}>
            {formatPrice(plan.tier, `${plan.pricing.totalPrice} ${plan.pricing.currency}`)}/ay
          </Text>
          <Text style={styles.desc}>{formatPlanFeatures(plan.tier)}</Text>
          <TouchableOpacity
            style={styles.button}
            disabled={purchasing === plan.tier || user?.subscription_tier === plan.tier}
            onPress={() => handlePurchase(plan.tier)}
          >
            <Text style={styles.buttonText}>
              {user?.subscription_tier === plan.tier
                ? 'Mevcut Plan'
                : purchasing === plan.tier
                ? 'İşleniyor...'
                : 'Abone Ol'}
            </Text>
          </TouchableOpacity>
        </LinearGradient>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, paddingTop: 50, backgroundColor: colors.bgDeep },
  headerBanner: {
    borderRadius: 18,
    padding: 18,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.goldBorder,
    overflow: 'hidden',
  },
  title: { ...commonStyles.title, fontSize: 22, marginBottom: 0, zIndex: 1, textAlign: 'center' },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.goldBorder,
    padding: 18,
    marginBottom: 16,
    zIndex: 1,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  badge: {
    backgroundColor: '#ffb347',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  badgeText: { color: colors.bgDeep, fontSize: 11, fontWeight: '700' },
  tier: { fontSize: 18, fontWeight: 'bold', color: colors.gold },
  price: { fontSize: 24, fontWeight: 'bold', marginVertical: 8, color: colors.white },
  desc: { color: colors.whiteDim, marginBottom: 12 },
  button: { ...commonStyles.primaryButton, padding: 12 },
  buttonText: { ...commonStyles.primaryButtonText },
  error: { color: colors.danger, marginBottom: 12, zIndex: 1 },
});
