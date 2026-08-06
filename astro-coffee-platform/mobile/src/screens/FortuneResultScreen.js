import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { createAudioPlayer } from 'expo-audio';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';
import MysticBackground from '../components/MysticBackground';
import BackButton from '../components/BackButton';
import { colors, commonStyles } from '../theme';

const TERMINAL_STATES = ['COMPLETED', 'FAILED', 'REJECTED_NSFW'];

export default function FortuneResultScreen({ route }) {
  const { fortuneId } = route.params;
  const { user } = useAuth();
  const [fortune, setFortune] = useState(null);
  const [error, setError] = useState('');
  const intervalRef = useRef(null);
  const soundRef = useRef(null);

  useEffect(() => {
    async function poll() {
      try {
        const res = await apiClient.get(`/fortunes/${fortuneId}`, { params: { language: 'tr' } });
        setFortune(res.data.data.fortune);
        if (TERMINAL_STATES.includes(res.data.data.fortune.status)) {
          clearInterval(intervalRef.current);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Fal yüklenemedi');
        clearInterval(intervalRef.current);
      }
    }
    poll();
    intervalRef.current = setInterval(poll, 2000);
    return () => {
      clearInterval(intervalRef.current);
      soundRef.current?.remove();
    };
  }, [fortuneId]);

  function playAudio(url) {
    soundRef.current?.remove();
    soundRef.current = createAudioPlayer({ uri: url });
    soundRef.current.play();
  }

  async function requestAudio() {
    try {
      const res = await apiClient.post(`/fortunes/${fortuneId}/tts`, { language: 'tr' });
      setFortune((prev) => ({ ...prev, tts_url: res.data.data.tts_url }));
      playAudio(res.data.data.tts_url);
    } catch (err) {
      setError(err.response?.data?.message || 'Ses oluşturulamadı');
    }
  }

  if (error) {
    return (
      <View style={styles.container}>
        <MysticBackground />
        <BackButton />
        <Text style={styles.error}>{error}</Text>
      </View>
    );
  }
  if (!fortune) {
    return (
      <View style={styles.container}>
        <MysticBackground />
        <ActivityIndicator color={colors.gold} style={{ marginTop: 40, zIndex: 1 }} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <MysticBackground />
      <BackButton />
      <Text style={styles.title}>Kahve Falın</Text>

      {['PENDING', 'PROCESSING'].includes(fortune.status) && (
        <Text style={styles.pending}>Falın hazırlanıyor... lütfen bekle ☕✨</Text>
      )}

      {fortune.status === 'REJECTED_NSFW' && (
        <Text style={styles.error}>
          Bu görsel işlenemedi. Lütfen uygun bir kahve fincanı fotoğrafı yükle.
        </Text>
      )}

      {fortune.status === 'FAILED' && (
        <Text style={styles.error}>Bir hata oluştu: {fortune.error_message}</Text>
      )}

      {fortune.status === 'COMPLETED' && (
        <View style={{ zIndex: 1 }}>
          <Image source={{ uri: fortune.image_url }} style={styles.image} />
          <Text style={styles.content}>{fortune.final_text}</Text>
          <TouchableOpacity
            style={styles.button}
            onPress={() => (fortune.tts_url ? playAudio(fortune.tts_url) : requestAudio())}
          >
            <Text style={styles.buttonText}>
              {fortune.tts_url ? 'Sesi Çal' : 'Falımı Dinle'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, paddingTop: 50, backgroundColor: colors.bgDeep },
  title: { ...commonStyles.title, fontSize: 22, marginBottom: 16, zIndex: 1 },
  pending: { color: colors.goldSoft, fontSize: 16, zIndex: 1 },
  error: { color: colors.danger, marginTop: 40, textAlign: 'center', zIndex: 1 },
  image: { width: '100%', height: 220, borderRadius: 10, marginBottom: 16 },
  content: { fontSize: 16, lineHeight: 24, marginBottom: 20, color: colors.white },
  button: { ...commonStyles.primaryButton },
  buttonText: { ...commonStyles.primaryButtonText },
});
