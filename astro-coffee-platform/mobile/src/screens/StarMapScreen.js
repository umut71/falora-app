import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, ActivityIndicator, Switch,
} from 'react-native';
import apiClient from '../api/client';
import MysticBackground from '../components/MysticBackground';
import { colors, commonStyles } from '../theme';

const SIGN_TR = {
  aries: 'Koç', taurus: 'Boğa', gemini: 'İkizler', cancer: 'Yengeç',
  leo: 'Aslan', virgo: 'Başak', libra: 'Terazi', scorpio: 'Akrep',
  sagittarius: 'Yay', capricorn: 'Oğlak', aquarius: 'Kova', pisces: 'Balık',
};

export default function StarMapScreen() {
  const [subjectName, setSubjectName] = useState('');
  const [relation, setRelation] = useState('SELF');
  const [birthDate, setBirthDate] = useState('');
  const [birthTime, setBirthTime] = useState('');
  const [timeUnknown, setTimeUnknown] = useState(false);
  const [birthPlace, setBirthPlace] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  async function handleSubmit() {
    setError('');
    if (!subjectName || !birthDate || !birthPlace || (!timeUnknown && !birthTime)) {
      setError('Lütfen ad, doğum tarihi, doğum yeri ve (biliniyorsa) saat bilgisini gir.');
      return;
    }

    setLoading(true);
    setResult(null);
    try {
      const res = await apiClient.post('/star-map', {
        subject_name: subjectName,
        relation,
        birth_date: birthDate,
        birth_time: timeUnknown ? '12:00' : birthTime,
        birth_time_known: !timeUnknown,
        birth_place: birthPlace,
      });
      setResult(res.data.data.star_chart);
    } catch (err) {
      setError(err.response?.data?.message || 'Yıldız haritası oluşturulamadı.');
    } finally {
      setLoading(false);
    }
  }

  const chart = result?.chart_json;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 60 }}>
      <MysticBackground />
      <Text style={styles.title}>Yıldız Haritası</Text>
      <Text style={styles.subtitle}>
        Doğum tarihi, saati ve yerine göre gerçek gezegen konumlarınla kişisel bir harita çıkar.
      </Text>

      <View style={styles.relationRow}>
        <TouchableOpacity
          style={[styles.relationPill, relation === 'SELF' && styles.relationPillActive]}
          onPress={() => setRelation('SELF')}
        >
          <Text style={relation === 'SELF' ? styles.relationTextActive : styles.relationText}>Kendim</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.relationPill, relation === 'OTHER' && styles.relationPillActive]}
          onPress={() => setRelation('OTHER')}
        >
          <Text style={relation === 'OTHER' ? styles.relationTextActive : styles.relationText}>Başkası İçin</Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={commonStyles.input}
        placeholder="Ad (örn. Ayşe)"
        placeholderTextColor={colors.whiteDim}
        value={subjectName}
        onChangeText={setSubjectName}
      />
      <TextInput
        style={commonStyles.input}
        placeholder="Doğum tarihi (YYYY-AA-GG, örn. 1995-06-15)"
        placeholderTextColor={colors.whiteDim}
        value={birthDate}
        onChangeText={setBirthDate}
      />
      <TextInput
        style={commonStyles.input}
        placeholder="Doğum saati (SS:DD, örn. 14:30)"
        placeholderTextColor={colors.whiteDim}
        value={birthTime}
        onChangeText={setBirthTime}
        editable={!timeUnknown}
      />
      <View style={styles.switchRow}>
        <Switch value={timeUnknown} onValueChange={setTimeUnknown} />
        <Text style={styles.switchLabel}>Doğum saatini bilmiyorum</Text>
      </View>
      <TextInput
        style={commonStyles.input}
        placeholder="Doğum yeri (örn. İstanbul, Türkiye)"
        placeholderTextColor={colors.whiteDim}
        value={birthPlace}
        onChangeText={setBirthPlace}
      />

      {error ? <Text style={commonStyles.error}>{error}</Text> : null}

      <TouchableOpacity style={commonStyles.primaryButton} onPress={handleSubmit} disabled={loading}>
        <Text style={commonStyles.primaryButtonText}>
          {loading ? 'Hazırlanıyor...' : 'Haritamı Çıkar (1 kredi)'}
        </Text>
      </TouchableOpacity>

      {loading && <ActivityIndicator color={colors.gold} style={{ marginTop: 20 }} />}

      {chart && (
        <View style={styles.resultBox}>
          <Text style={styles.resultTitle}>{result.subject_name} için Yıldız Haritası</Text>
          <Text style={styles.resultLine}>☀️ Güneş: {SIGN_TR[chart.sun.sign] || chart.sun.sign}</Text>
          <Text style={styles.resultLine}>🌙 Ay: {SIGN_TR[chart.moon.sign] || chart.moon.sign}</Text>
          <Text style={styles.resultLine}>⬆️ Yükselen: {SIGN_TR[chart.ascendant.sign] || chart.ascendant.sign}</Text>
          <Text style={styles.interpretation}>{result.interpretation_text}</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, paddingTop: 60, backgroundColor: colors.bgDeep },
  title: { ...commonStyles.title, fontSize: 24, marginBottom: 8, zIndex: 1 },
  subtitle: { ...commonStyles.body, marginBottom: 20, zIndex: 1 },
  relationRow: { flexDirection: 'row', marginBottom: 16, zIndex: 1 },
  relationPill: {
    paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20,
    borderWidth: 1, borderColor: colors.goldBorder, backgroundColor: colors.bgPurple, marginRight: 8,
  },
  relationPillActive: { backgroundColor: colors.gold, borderColor: colors.gold },
  relationText: { color: colors.goldSoft },
  relationTextActive: { color: colors.bgDeep, fontWeight: 'bold' },
  switchRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14, zIndex: 1 },
  switchLabel: { color: colors.whiteDim, marginLeft: 8 },
  resultBox: {
    marginTop: 24, backgroundColor: 'rgba(23, 15, 74, 0.7)', borderWidth: 1,
    borderColor: colors.goldBorder, borderRadius: 10, padding: 16, zIndex: 1,
  },
  resultTitle: { color: colors.gold, fontWeight: 'bold', fontSize: 16, marginBottom: 10 },
  resultLine: { color: colors.white, fontSize: 15, marginBottom: 4 },
  interpretation: { color: colors.whiteDim, fontSize: 15, lineHeight: 22, marginTop: 10 },
});
