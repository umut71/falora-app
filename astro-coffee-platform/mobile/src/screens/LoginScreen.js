import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useAuth } from '../context/AuthContext';
import MysticBackground from '../components/MysticBackground';
import { colors, commonStyles } from '../theme';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setError('');
    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.response?.data?.message || 'Giriş başarısız oldu');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <MysticBackground />
      <Text style={styles.title}>Giriş Yap</Text>
      <Text style={styles.subtitle}>Geleceğin gizemlerini keşfetmeye hazır mısın?</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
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
        placeholder="Şifre"
        placeholderTextColor={colors.whiteDim}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
        <Text style={styles.link}>Hesabın yok mu? Kayıt ol</Text>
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
