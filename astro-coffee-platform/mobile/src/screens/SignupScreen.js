import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useAuth } from '../context/AuthContext';
import MysticBackground from '../components/MysticBackground';
import { colors, commonStyles } from '../theme';
import { detectDefaultLocale } from '../i18n/languages';

export default function SignupScreen({ navigation }) {
  const { signup } = useAuth();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSignup() {
    setError('');
    setLoading(true);
    try {
      // Mobil uygulamanın arayüzü şu an tamamen Türkçe olduğundan (henüz gerçek
      // çoklu dil desteği yok), üretilen tüm içeriklerin (burç, kahve falı,
      // yıldız haritası) da her zaman Türkçe gelmesi için hesabın dilini
      // cihaz diline bakmaksızın 'tr' olarak sabitliyoruz. Ülke tespiti sadece
      // ödeme yönlendirmesi gibi yardımcı amaçlarla kullanılmaya devam eder.
      const { country } = detectDefaultLocale();
      await signup({
      email,
      password,
      display_name: displayName,
      first_name: firstName,
      last_name: lastName,
      language: 'tr',
      country,
    });
    } catch (err) {
      console.error('SIGNUP ERROR:', err.message, err.code, err.response?.status, err.response?.data);
      setError(
        err.response?.data?.message ||
          (err.message ? `Kayıt başarısız oldu (${err.message})` : 'Kayıt başarısız oldu')
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <MysticBackground />
      <Text style={styles.title}>Hesap Oluştur</Text>
      <Text style={styles.subtitle}>Geleceğin gizemlerini keşfetmeye hazır mısın?</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <TextInput
        style={styles.input}
        placeholder="Ad"
        placeholderTextColor={colors.whiteDim}
        value={firstName}
        onChangeText={setFirstName}
      />
      <TextInput
        style={styles.input}
        placeholder="Soyad"
        placeholderTextColor={colors.whiteDim}
        value={lastName}
        onChangeText={setLastName}
      />
      <TextInput
        style={styles.input}
        placeholder="Görünen ad"
        placeholderTextColor={colors.whiteDim}
        value={displayName}
        onChangeText={setDisplayName}
      />
      <TextInput
        style={styles.input}
        placeholder="E-posta"
        placeholderTextColor={colors.whiteDim}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Şifre (en az 8 karakter)"
        placeholderTextColor={colors.whiteDim}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <TouchableOpacity style={styles.button} onPress={handleSignup} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? 'Hesap oluşturuluyor...' : 'Kayıt Ol'}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={styles.link}>Zaten bir hesabın var mı? Giriş yap</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: 'center', backgroundColor: colors.bgDeep },
  title: { ...commonStyles.title, fontSize: 28, marginBottom: 8, zIndex: 1 },
  subtitle: { ...commonStyles.subtitle, marginBottom: 24, zIndex: 1 },
  input: { ...commonStyles.input, zIndex: 1 },
  button: { ...commonStyles.primaryButton, zIndex: 1 },
  buttonText: commonStyles.primaryButtonText,
  link: { ...commonStyles.link, zIndex: 1 },
  error: { ...commonStyles.error, zIndex: 1 },
});
