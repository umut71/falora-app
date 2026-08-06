import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator, Share, Alert } from 'react-native';
import apiClient from '../api/client';
import MysticBackground from '../components/MysticBackground';
import BackButton from '../components/BackButton';
import { colors, commonStyles } from '../theme';

const SIGN_TR = {
  aries: 'Koç',
  taurus: 'Boğa',
  gemini: 'İkizler',
  cancer: 'Yengeç',
  leo: 'Aslan',
  virgo: 'Başak',
  libra: 'Terazi',
  scorpio: 'Akrep',
  sagittarius: 'Yay',
  capricorn: 'Oğlak',
  aquarius: 'Kova',
  pisces: 'Balık',
};

export default function StarMapResultScreen({ route }) {
  const { starMapId } = route.params;
  const [chart, setChart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadChart() {
      try {
        const res = await apiClient.get(`/star-map/${starMapId}`);
        setChart(res.data.data.star_chart);
      } catch (err) {
        setError(err.response?.data?.message || 'Yıldız haritası yüklenemedi.');
      } finally {
        setLoading(false);
      }
    }

    loadChart();
  }, [starMapId]);

  if (loading) {
    return (
      <View style={styles.container}>
        <MysticBackground />
        <BackButton />
        <ActivityIndicator color={colors.gold} style={{ marginTop: 40, zIndex: 1 }} />
      </View>
    );
  }

  if (error || !chart) {
    return (
      <View style={styles.container}>
        <MysticBackground />
        <BackButton />
        <Text style={styles.error}>{error || 'Yıldız haritası bulunamadı.'}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <MysticBackground />
      <BackButton />
      <Text style={styles.title}>{chart.subject_name || 'Yıldız Haritası'}</Text>
      <Text style={styles.subtitle}>Doğum bilgilerine göre oluşturulan kişisel harita</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Doğum Tarihi</Text>
        <Text style={styles.value}>{chart.birth_date || 'Bilinmiyor'}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Doğum Saati</Text>
        <Text style={styles.value}>{chart.birth_time_known ? chart.birth_time : 'Bilinmiyor'}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Doğum Yeri</Text>
        <Text style={styles.value}>{chart.birth_place || 'Bilinmiyor'}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Güneş Burcu</Text>
        <Text style={styles.value}>{SIGN_TR[chart.sun?.sign] || chart.sun?.sign || '—'}</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.label}>Ay Burcu</Text>
        <Text style={styles.value}>{SIGN_TR[chart.moon?.sign] || chart.moon?.sign || '—'}</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.label}>Yükselen</Text>
        <Text style={styles.value}>{SIGN_TR[chart.ascendant?.sign] || chart.ascendant?.sign || '—'}</Text>
      </View>

      <View style={styles.resultBox}>
        <Text style={styles.resultTitle}>Yorum</Text>
        <Text style={styles.resultText}>{chart.interpretation_text || 'Henüz yorum bulunmuyor.'}</Text>
        <TouchableOpacity
          style={{ marginTop: 12, alignSelf: 'flex-start', borderWidth: 1, borderColor: colors.goldBorder, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 }}
          onPress={async () => {
            try {
              const message = `${chart.subject_name || 'Yıldız Haritası'}\n\n${chart.interpretation_text || ''}`;
              await Share.share({ title: chart.subject_name || 'Yıldız Haritası', message });
            } catch (err) {
              Alert.alert('Paylaşma başarısız', err.message || 'Paylaşılamadı');
            }
          }}
        >
          <Text style={{ color: colors.gold, fontWeight: '700' }}>Paylaş</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, paddingTop: 50, backgroundColor: colors.bgDeep },
  title: { ...commonStyles.title, fontSize: 24, marginBottom: 10, zIndex: 1 },
  subtitle: { ...commonStyles.body, marginBottom: 18, zIndex: 1 },
  card: {
    backgroundColor: colors.bgPurple,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.goldBorder,
    padding: 16,
    marginBottom: 14,
  },
  label: { color: colors.whiteDim, marginBottom: 6 },
  value: { color: colors.white, fontSize: 16, fontWeight: '600' },
  resultBox: {
    backgroundColor: 'rgba(255, 215, 0, 0.08)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.goldBorder,
    padding: 18,
    marginTop: 10,
  },
  resultTitle: { color: colors.gold, fontSize: 16, fontWeight: '700', marginBottom: 10 },
  resultText: { color: colors.whiteDim, lineHeight: 22 },
  error: { color: colors.danger, marginTop: 40, textAlign: 'center', zIndex: 1 },
});
