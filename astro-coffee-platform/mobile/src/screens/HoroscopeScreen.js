import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import apiClient from '../api/client';
import MysticBackground from '../components/MysticBackground';
import BackButton from '../components/BackButton';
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

const SIGN_ICON = {
  aries: '♈',
  taurus: '♉',
  gemini: '♊',
  cancer: '♋',
  leo: '♌',
  virgo: '♍',
  libra: '♎',
  scorpio: '♏',
  sagittarius: '♐',
  capricorn: '♑',
  aquarius: '♒',
  pisces: '♓',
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
      <BackButton />
      <Text style={styles.title}>Günlük Burç Yorumu</Text>
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={SIGNS}
        keyExtractor={(item) => item}
        contentContainerStyle={[styles.signRowContent, { paddingHorizontal: 20 }]}
        style={styles.signRow}
        renderItem={({ item: s }) => (
          <TouchableOpacity
            onPress={() => setSign(s)}
            style={[styles.signCard, sign === s && styles.signCardActive]}
          >
            <Text style={sign === s ? styles.signTextActive : styles.signTextIcon}>
              {SIGN_ICON[s]}
            </Text>
            <Text style={sign === s ? styles.signTextActive : styles.signText}>
              {SIGN_TR[s]}
            </Text>
          </TouchableOpacity>
        )}
      />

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
  signRowContent: { paddingRight: 24, alignItems: 'center' },
  signCard: {
    width: 82,
    height: 90,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.goldBorder,
    backgroundColor: colors.bgPurple,
    marginRight: 12,
    padding: 10,
  },
  signCardActive: { backgroundColor: colors.gold, borderColor: colors.gold },
  signTextIcon: { color: colors.goldSoft, fontSize: 18, marginBottom: 4 },
  signText: { color: colors.goldSoft, fontSize: 12, textAlign: 'center' },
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
