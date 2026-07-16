import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';
import MysticBackground from '../components/MysticBackground';
import { colors, commonStyles } from '../theme';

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
        <ActivityIndicator color={colors.gold} style={{ marginTop: 40, zIndex: 1 }} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MysticBackground />
      <Text style={styles.title}>Planını Seç</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {plans.map((plan) => (
        <View key={plan.tier} style={styles.card}>
          <Text style={styles.tier}>{plan.tier}</Text>
          <Text style={styles.price}>
            {plan.pricing.totalPrice} {plan.pricing.currency}/ay
          </Text>
          <Text style={styles.desc}>
            {plan.credits === -1 ? 'Sınırsız' : plan.credits} fal ·{' '}
            {plan.questions === -1 ? 'Sınırsız' : plan.questions} soru
          </Text>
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
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: colors.bgDeep },
  title: { ...commonStyles.title, fontSize: 22, marginBottom: 20, zIndex: 1 },
  card: {
    backgroundColor: colors.bgPurple,
    borderWidth: 1,
    borderColor: colors.goldBorder,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    zIndex: 1,
  },
  tier: { fontSize: 18, fontWeight: 'bold', color: colors.gold },
  price: { fontSize: 24, fontWeight: 'bold', marginVertical: 8, color: colors.white },
  desc: { color: colors.whiteDim, marginBottom: 12 },
  button: { ...commonStyles.primaryButton, padding: 12 },
  buttonText: { ...commonStyles.primaryButtonText },
  error: { color: colors.danger, marginBottom: 12, zIndex: 1 },
});
