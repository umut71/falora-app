import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import apiClient from '../api/client';
import MysticBackground from '../components/MysticBackground';
import { colors, commonStyles } from '../theme';

const SIGNS = [
  'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo',
  'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces',
];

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

export default function HoroscopeScreen() {
  const [sign, setSign] = useState('aries');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError('');
      try {
        // Uygulama arayüzü tamamen Türkçe olduğundan, hesap dili farklı
        // kayıtlıysa bile burç yorumunun her zaman Türkçe gelmesini garanti
        // etmek için dili açıkça belirtiyoruz.
        const res = await apiClient.get(`/horoscopes/${sign}`, { params: { language: 'tr' } });
        setContent(res.data.data.content);
      } catch (err) {
        setError(err.response?.data?.message || 'Burç yorumu yüklenemedi');
      } finally {
        setLoading(false);
      }
    })();
  }, [sign]);

  return (
    <View style={styles.container}>
      <MysticBackground />
      <Text style={styles.title}>Günlük Burç Yorumu</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.signRow}>
        {SIGNS.map((s) => (
          <TouchableOpacity
            key={s}
            onPress={() => setSign(s)}
            style={[styles.signPill, sign === s && styles.signPillActive]}
          >
            <Text style={sign === s ? styles.signTextActive : styles.signText}>
              {SIGN_TR[s]}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {loading && <ActivityIndicator color={colors.gold} style={{ marginTop: 20 }} />}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {!loading && content ? <Text style={styles.content}>{content}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, paddingTop: 50, backgroundColor: colors.bgDeep },
  title: { ...commonStyles.title, fontSize: 22, marginBottom: 16, zIndex: 1 },
  signRow: { marginBottom: 16, zIndex: 1 },
  signPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.goldBorder,
    backgroundColor: colors.bgPurple,
    marginRight: 8,
  },
  signPillActive: { backgroundColor: colors.gold, borderColor: colors.gold },
  signText: { color: colors.goldSoft },
  signTextActive: { color: colors.bgDeep, fontWeight: 'bold' },
  content: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.white,
    backgroundColor: 'rgba(23, 15, 74, 0.7)',
    borderWidth: 1,
    borderColor: colors.goldBorder,
    padding: 16,
    borderRadius: 10,
    zIndex: 1,
  },
  error: { ...commonStyles.error, zIndex: 1 },
});
