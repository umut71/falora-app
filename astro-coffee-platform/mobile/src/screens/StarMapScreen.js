import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, ActivityIndicator, Switch,
} from 'react-native';
import apiClient from '../api/client';
import MysticBackground from '../components/MysticBackground';
import BackButton from '../components/BackButton';
import { colors, commonStyles } from '../theme';

const SIGN_TR = {
  aries: 'Koç', taurus: 'Boğa', gemini: 'İkizler', cancer: 'Yengeç',
  leo: 'Aslan', virgo: 'Başak', libra: 'Terazi', scorpio: 'Akrep',
  sagittarius: 'Yay', capricorn: 'Oğlak', aquarius: 'Kova', pisces: 'Balık',
};

// Kullanıcının farklı formatlarda girdiği tarihi backend'in beklediği
// kesin "YYYY-MM-DD" formatına çevirir. Örn: "15.06.1995", "15/6/1995",
// "1995-6-5" gibi yaygın varyasyonları normalize eder.
function normalizeBirthDate(input) {
  const s = (input || '').trim().replace(/[.\/]/g, '-');
  const parts = s.split('-').map((p) => p.trim());
  if (parts.length !== 3) return null;
  let [a, b, c] = parts;
  let year, month, day;
  if (a.length === 4) {
    year = a; month = b; day = c;
  } else if (c.length === 4) {
    year = c; month = b; day = a; // GG-AA-YYYY girilmiş olabilir
  } else {
    return null;
  }
  month = month.padStart(2, '0');
  day = day.padStart(2, '0');
  if (!/^\d{4}$/.test(year) || !/^\d{2}$/.test(month) || !/^\d{2}$/.test(day)) return null;
  if (Number(month) < 1 || Number(month) > 12 || Number(day) < 1 || Number(day) > 31) return null;
  return `${year}-${month}-${day}`;
}

// Kullanıcının girdiği saati backend'in beklediği kesin "HH:MM" formatına çevirir.
// Örn: "9:30", "14.30", "09.5" gibi varyasyonları normalize eder.
function normalizeBirthTime(input) {
  const s = (input || '').trim().replace(/\./g, ':');
  const parts = s.split(':').map((p) => p.trim());
  if (parts.length !== 2) return null;
  let [h, m] = parts;
  h = h.padStart(2, '0');
  m = m.padStart(2, '0');
  if (!/^\d{2}$/.test(h) || !/^\d{2}$/.test(m)) return null;
  if (Number(h) > 23 || Number(m) > 59) return null;
  return `${h}:${m}`;
}

export default function StarMapScreen({ navigation }) {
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

    const normalizedDate = normalizeBirthDate(birthDate);
    if (!normalizedDate) {
      setError('Doğum tarihini "YYYY-AA-GG" formatında gir (örn. 1995-06-15).');
      return;
    }
    const normalizedTime = timeUnknown ? '12:00' : normalizeBirthTime(birthTime);
    if (!normalizedTime) {
      setError('Doğum saatini "SS:DD" formatında gir (örn. 14:30).');
      return;
    }

    setLoading(true);
    setResult(null);
    try {
      const res = await apiClient.post('/star-map', {
        subject_name: subjectName,
        relation,
        birth_date: normalizedDate,
        birth_time: normalizedTime,
        birth_time_known: !timeUnknown,
        birth_place: birthPlace,
        // Mobil uygulamanın arayüzü şu an sabit Türkçe olduğundan, kullanıcının
        // hesabındaki dil tercihi eksik/eski olsa bile yorum her zaman Türkçe
        // üretilsin diye burada açıkça belirtiyoruz.
        language: 'tr',
      });
        navigation.navigate('StarMapResult', { starMapId: res.data.data.star_chart.id });
    } catch (err) {
      const data = err.response?.data;
      const detailMsg = Array.isArray(data?.details) ? data.details.join(' ') : '';
      setError([data?.message, detailMsg].filter(Boolean).join(' — ') || 'Yıldız haritası oluşturulamadı.');
    } finally {
      setLoading(false);
    }
  }

  const chart = result?.chart_json;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 60 }}>
      <MysticBackground />
      <BackButton />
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
  container: { flex: 1, padding: 24, paddingTop: 50, backgroundColor: colors.bgDeep },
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
