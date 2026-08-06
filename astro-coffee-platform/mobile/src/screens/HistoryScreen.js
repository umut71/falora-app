import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import apiClient from '../api/client';
import MysticBackground from '../components/MysticBackground';
import BackButton from '../components/BackButton';
import { colors, commonStyles } from '../theme';

export default function HistoryScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadHistory() {
      try {
        const res = await apiClient.get('/users/me/history');
        setItems(res.data.data.history || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Geçmiş yüklenemedi');
      } finally {
        setLoading(false);
      }
    }
    loadHistory();
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <MysticBackground />
      <BackButton />
      <Text style={styles.title}>Geçmiş Fallarım</Text>

      {loading && <ActivityIndicator color={colors.gold} style={{ marginTop: 40 }} />}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {!loading && !items.length && !error && (
        <Text style={styles.empty}>Henüz geçmiş fal kaydınız yok.</Text>
      )}

      {items.map((item) => (
        <View key={`${item.type}-${item.id}`} style={styles.card}>
          <Text style={styles.meta}>{new Date(item.created_at).toLocaleString('tr-TR')}</Text>
          <Text style={styles.status}>{item.type === 'fortune' ? 'Kahve Falı' : 'Yıldız Haritası'}</Text>
          <Text style={styles.text} numberOfLines={3}>{item.preview_text || 'Yorum bekleniyor...'}</Text>
          <TouchableOpacity
            style={styles.detailButton}
            onPress={() => {
              if (item.type === 'fortune') {
                navigation.navigate('FortuneHistoryDetail', { fortuneId: item.id });
              } else {
                navigation.navigate('StarMapResult', { starMapId: item.id });
              }
            }}
          >
            <Text style={styles.detailButtonText}>Detaya Git</Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgDeep, padding: 24, paddingTop: 50 },
  title: { ...commonStyles.title, fontSize: 24, marginBottom: 20, zIndex: 1 },
  error: { ...commonStyles.error, marginBottom: 16, zIndex: 1 },
  empty: { color: colors.whiteDim, textAlign: 'center', marginTop: 40, zIndex: 1 },
  card: {
    backgroundColor: colors.bgPurple,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.goldBorder,
    padding: 16,
    marginBottom: 14,
    zIndex: 1,
  },
  meta: { color: colors.whiteDim, fontSize: 12, marginBottom: 8 },
  status: { color: colors.gold, fontWeight: 'bold', marginBottom: 10 },
  text: { color: colors.white, marginBottom: 12, lineHeight: 20 },
  detailButton: { alignSelf: 'flex-start', borderWidth: 1, borderColor: colors.goldBorder, borderRadius: 10, paddingVertical: 8, paddingHorizontal: 14 },
  detailButtonText: { color: colors.gold, fontWeight: '600' },
});
