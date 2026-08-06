import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  ScrollView,
  Alert,
} from 'react-native';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';
import MysticBackground from '../components/MysticBackground';
import BackButton from '../components/BackButton';
import { colors, commonStyles } from '../theme';

export default function ProfileScreen({ navigation }) {
  const { user, setUser, logout } = useAuth();
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    display_name: '',
    avatar_url: '',
    language: '',
    country: '',
    birth_date: '',
    birth_time: '',
    birth_time_known: true,
    birth_place: '',
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user) {
      setForm({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        display_name: user.display_name || '',
        avatar_url: user.avatar_url || '',
        language: user.language || '',
        country: user.country || '',
        birth_date: user.birth_date || '',
        birth_time: user.birth_time || '',
        birth_time_known: user.birth_time_known !== undefined ? user.birth_time_known : true,
        birth_place: user.birth_place || '',
      });
    }
  }, [user]);

  async function handleSaveProfile() {
    setSaving(true);
    setMessage('');
    try {
      const res = await apiClient.put('/users/me', {
        first_name: form.first_name,
        last_name: form.last_name,
        display_name: form.display_name,
        avatar_url: form.avatar_url,
        language: form.language,
        country: form.country,
        birth_date: form.birth_date,
        birth_time: form.birth_time,
        birth_time_known: form.birth_time_known,
        birth_place: form.birth_place,
      });
      setUser(res.data.data.user);
      setMessage('Profiliniz başarıyla güncellendi.');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Profil güncellenemedi.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAccount() {
    Alert.prompt(
      'Hesabınızı Sil',
      'Lütfen şifrenizi girin ve ardından onaya devam edin.',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          onPress: async (password) => {
            if (!password) {
              Alert.alert('Şifre gerekli', 'Hesabınızı silmek için şifrenizi girin.');
              return;
            }
            try {
              await apiClient.delete('/users/me', {
                data: { password, confirmation: 'HESABIMI SIL' },
              });
              logout();
            } catch (err) {
              Alert.alert('Silme başarısız', err.response?.data?.message || 'Hesabınız silinemedi.');
            }
          },
        },
      ],
      'secure-text'
    );
  }

  if (!user) {
    return (
      <View style={styles.container}>
        <MysticBackground />
        <BackButton />
        <ActivityIndicator color={colors.gold} style={{ marginTop: 40 }} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <MysticBackground />
      <BackButton />
      <Text style={styles.title}>Profilim</Text>

      {message ? <Text style={styles.message}>{message}</Text> : null}

      <Text style={styles.label}>Ad</Text>
      <TextInput
        style={styles.input}
        placeholder="Adınız"
        placeholderTextColor={colors.whiteDim}
        value={form.first_name}
        onChangeText={(text) => setForm((prev) => ({ ...prev, first_name: text }))}
      />
      <Text style={styles.label}>Soyad</Text>
      <TextInput
        style={styles.input}
        placeholder="Soyadınız"
        placeholderTextColor={colors.whiteDim}
        value={form.last_name}
        onChangeText={(text) => setForm((prev) => ({ ...prev, last_name: text }))}
      />
      <Text style={styles.label}>Görünen Ad</Text>
      <TextInput
        style={styles.input}
        placeholder="Görünen ad"
        placeholderTextColor={colors.whiteDim}
        value={form.display_name}
        onChangeText={(text) => setForm((prev) => ({ ...prev, display_name: text }))}
      />
      <Text style={styles.label}>Profil Fotoğrafı URL</Text>
      <TextInput
        style={styles.input}
        placeholder="https://..."
        placeholderTextColor={colors.whiteDim}
        value={form.avatar_url}
        onChangeText={(text) => setForm((prev) => ({ ...prev, avatar_url: text }))}
      />
      <Text style={styles.label}>Dil</Text>
      <TextInput
        style={styles.input}
        placeholder="tr"
        placeholderTextColor={colors.whiteDim}
        value={form.language}
        onChangeText={(text) => setForm((prev) => ({ ...prev, language: text }))}
      />
      <Text style={styles.label}>Ülke Kodu</Text>
      <TextInput
        style={styles.input}
        placeholder="TR"
        placeholderTextColor={colors.whiteDim}
        value={form.country}
        onChangeText={(text) => setForm((prev) => ({ ...prev, country: text.toUpperCase() }))}
        autoCapitalize="characters"
        maxLength={2}
      />
      <Text style={styles.label}>Doğum Tarihi</Text>
      <TextInput
        style={styles.input}
        placeholder="YYYY-AA-GG"
        placeholderTextColor={colors.whiteDim}
        value={form.birth_date}
        onChangeText={(text) => setForm((prev) => ({ ...prev, birth_date: text }))}
      />
      <Text style={styles.label}>Doğum Saati</Text>
      <TextInput
        style={styles.input}
        placeholder="SS:DD"
        placeholderTextColor={colors.whiteDim}
        value={form.birth_time}
        onChangeText={(text) => setForm((prev) => ({ ...prev, birth_time: text }))}
      />
      <Text style={styles.label}>Doğum Yeri</Text>
      <TextInput
        style={styles.input}
        placeholder="İstanbul, Türkiye"
        placeholderTextColor={colors.whiteDim}
        value={form.birth_place}
        onChangeText={(text) => setForm((prev) => ({ ...prev, birth_place: text }))}
      />
      <View style={styles.checkboxRow}>
        <TouchableOpacity
          onPress={() => setForm((prev) => ({ ...prev, birth_time_known: !prev.birth_time_known }))}
          style={styles.checkbox}
        >
          <Text style={styles.checkboxText}>{form.birth_time_known ? '✓' : ''}</Text>
        </TouchableOpacity>
        <Text style={styles.checkboxLabel}>Doğum saatini biliyorum</Text>
      </View>

      <TouchableOpacity style={styles.button} onPress={handleSaveProfile} disabled={saving}>
        <Text style={styles.buttonText}>{saving ? 'Kaydediliyor...' : 'Kaydet'}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.dangerButton} onPress={handleDeleteAccount}>
        <Text style={styles.dangerButtonText}>Hesabımı Sil</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, paddingTop: 50, backgroundColor: colors.bgDeep },
  title: { ...commonStyles.title, fontSize: 24, marginBottom: 20, zIndex: 1 },
  label: { color: colors.whiteDim, marginBottom: 6, marginTop: 12, zIndex: 1 },
  input: { ...commonStyles.input, zIndex: 1 },
  button: { ...commonStyles.primaryButton, marginTop: 20, zIndex: 1 },
  buttonText: { ...commonStyles.primaryButtonText },
  message: { color: colors.goldSoft, marginBottom: 12, zIndex: 1 },
  dangerButton: {
    marginTop: 16,
    borderRadius: 10,
    backgroundColor: colors.danger,
    padding: 14,
    alignItems: 'center',
    zIndex: 1,
  },
  dangerButtonText: { color: colors.white, fontWeight: 'bold' },
  checkboxRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10, zIndex: 1 },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 1,
    borderColor: colors.goldBorder,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  checkboxText: { color: colors.gold },
  checkboxLabel: { color: colors.whiteDim },
});
