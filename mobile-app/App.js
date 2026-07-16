import React, { useState } from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';

const zodiacSigns = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];

export default function App() {
  const [selectedSign, setSelectedSign] = useState('Aries');
  const [fortune, setFortune] = useState('Tap to generate your daily reading.');

  async function handleGenerate() {
    try {
      const response = await fetch('http://localhost:4000/api/horoscope', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': 'mobile-user',
          'x-language': 'en',
          'x-currency': 'USD'
        },
        body: JSON.stringify({ sign: selectedSign.toLowerCase() })
      });
      const data = await response.json();
      setFortune(data?.horoscope?.content || 'No fortune generated.');
    } catch (error) {
      setFortune('Unable to connect to the backend.');
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>AI Astrology</Text>
        <Text style={styles.subtitle}>Choose your sign and receive a cosmic fortune.</Text>
        <View style={styles.signGrid}>
          {zodiacSigns.map((sign) => (
            <TouchableOpacity key={sign} style={[styles.signButton, selectedSign === sign && styles.signButtonActive]} onPress={() => setSelectedSign(sign)}>
              <Text style={selectedSign === sign ? styles.signButtonTextActive : styles.signButtonText}>{sign}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity style={styles.primaryButton} onPress={handleGenerate}>
          <Text style={styles.primaryButtonText}>Generate Reading</Text>
        </TouchableOpacity>
        <View style={styles.resultBox}>
          <Text style={styles.resultTitle}>Fortune Result</Text>
          <Text style={styles.resultText}>{fortune}</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', padding: 16 },
  card: { flex: 1, backgroundColor: '#fff', borderRadius: 24, padding: 20 },
  title: { fontSize: 28, fontWeight: '700', color: '#111827' },
  subtitle: { marginTop: 6, color: '#6b7280' },
  signGrid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 16, gap: 8 },
  signButton: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 999, backgroundColor: '#f3f4f6' },
  signButtonActive: { backgroundColor: '#4f46e5' },
  signButtonText: { color: '#111827' },
  signButtonTextActive: { color: '#fff' },
  primaryButton: { marginTop: 16, backgroundColor: '#4f46e5', paddingVertical: 14, borderRadius: 14, alignItems: 'center' },
  primaryButtonText: { color: '#fff', fontWeight: '700' },
  resultBox: { marginTop: 16, backgroundColor: '#f9fafb', borderRadius: 16, padding: 14 },
  resultTitle: { fontWeight: '700', color: '#111827' },
  resultText: { marginTop: 6, color: '#374151' }
});
