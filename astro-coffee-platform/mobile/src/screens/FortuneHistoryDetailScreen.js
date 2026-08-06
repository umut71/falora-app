import React, { useEffect, useState, useRef } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator, Image, Share, Alert } from 'react-native';
import { createAudioPlayer } from 'expo-audio';
import apiClient from '../api/client';
import MysticBackground from '../components/MysticBackground';
import BackButton from '../components/BackButton';
import { colors, commonStyles } from '../theme';

export default function FortuneHistoryDetailScreen({ route }) {
  const { fortuneId } = route.params;
  const [fortune, setFortune] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const soundRef = useRef(null);

  useEffect(() => {
    async function loadFortune() {
      try {
        const res = await apiClient.get(`/fortunes/${fortuneId}`);
        setFortune(res.data.data.fortune);
      } catch (err) {
        setError(err.response?.data?.message || 'Fal detayları yüklenemedi.');
      } finally {
        setLoading(false);
      }
    }

    loadFortune();
    return () => soundRef.current?.remove();
  }, [fortuneId]);

  function playAudio(url) {
    soundRef.current?.remove();
    soundRef.current = createAudioPlayer({ uri: url });
    soundRef.current.play();
  }

  async function handleShare() {
    if (!fortune) return;
    const title = 'Kahve Falım';
    const body = `${new Date(fortune.created_at).toLocaleString('tr-TR')}

${fortune.final_text || fortune.draft_text || 'Yorum bekleniyor...'}${fortune.image_url ? `\n\nResim: ${fortune.image_url}` : ''}`;
    try {
      await Share.share({ title, message: body, url: fortune.image_url });
    } catch (err) {
      Alert.alert('Paylaşma başarısız', err.message || 'Paylaşılamadı');
    }
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <MysticBackground />
        <BackButton />
        <ActivityIndicator color={colors.gold} style={{ marginTop: 40, zIndex: 1 }} />
      </View>
    );
  }

  if (error || !fortune) {
    return (
      <View style={styles.container}>
        <MysticBackground />
        <BackButton />
        <Text style={styles.error}>{error || 'Fal bulunamadı.'}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <MysticBackground />
      <BackButton />
      <Text style={styles.title}>Fal Detayı</Text>
      <Text style={styles.meta}>{new Date(fortune.created_at).toLocaleString('tr-TR')}</Text>
      <Text style={styles.status}>{fortune.status}</Text>

      {fortune.image_url ? <Image source={{ uri: fortune.image_url }} style={styles.image} /> : null}

      <Text style={styles.content}>{fortune.final_text || fortune.draft_text || 'Yorum bekleniyor...'}</Text>

      {fortune.tts_url ? (
        <TouchableOpacity style={styles.button} onPress={() => playAudio(fortune.tts_url)}>
          <Text style={styles.buttonText}>Sesi Çal</Text>
        </TouchableOpacity>
      ) : null}

      <TouchableOpacity style={[styles.button, { marginTop: 10, backgroundColor: 'transparent', borderWidth: 1, borderColor: '#FFD700' }]} onPress={handleShare}>
        <Text style={[styles.buttonText, { color: '#FFD700' }]}>Paylaş</Text>
      </TouchableOpacity>

      <View style={styles.detailRow}>
        <Text style={styles.detailLabel}>Kredi Kullanımı</Text>
        <Text style={styles.detailValue}>{fortune.credits_used ?? '—'}</Text>
      </View>
      <View style={styles.detailRow}>
        <Text style={styles.detailLabel}>Soru Kullanımı</Text>
        <Text style={styles.detailValue}>{fortune.questions_used ?? '—'}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, paddingTop: 50, backgroundColor: colors.bgDeep },
  title: { ...commonStyles.title, fontSize: 24, marginBottom: 8, zIndex: 1 },
  meta: { color: colors.whiteDim, marginBottom: 6 },
  status: { color: colors.gold, marginBottom: 16 },
  image: { width: '100%', height: 220, borderRadius: 12, marginBottom: 16 },
  content: { color: colors.white, fontSize: 16, lineHeight: 24, marginBottom: 18 },
  button: { ...commonStyles.primaryButton, marginBottom: 16 },
  buttonText: commonStyles.primaryButtonText,
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  detailLabel: { color: colors.whiteDim },
  detailValue: { color: colors.gold, fontWeight: '700' },
  error: { color: colors.danger, marginTop: 40, textAlign: 'center', zIndex: 1 },
});
