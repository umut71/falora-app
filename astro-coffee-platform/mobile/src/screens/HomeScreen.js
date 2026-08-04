import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useAuth } from '../context/AuthContext';
import MysticBackground from '../components/MysticBackground';
import AdBanner from '../components/AdBanner';
import { colors, commonStyles } from '../theme';

export default function HomeScreen({ navigation }) {
  const { user, logout } = useAuth();

  return (
    <View style={styles.container}>
      <MysticBackground />
      <Text style={styles.title}>FALORA: AI Mistik Rehberiniz</Text>
      <Text style={styles.subtitle}>Geleceğin gizemlerini keşfetmeye hazır mısın?</Text>
      <Text style={styles.greeting}>Merhaba, {user?.display_name || user?.email}</Text>

      <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Upload')}>
        <Text style={styles.buttonText}>Kahve Falı Analizi</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.navigate('Horoscope')}>
        <Text style={styles.secondaryButtonText}>Günlük Burç Yorumu</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.navigate('StarMap')}>
        <Text style={styles.secondaryButtonText}>Yıldız Haritası</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.navigate('Subscription')}>
        <Text style={styles.secondaryButtonText}>Aboneliği Yönet</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.navigate('Settings')}>
        <Text style={styles.secondaryButtonText}>Ayarlar</Text>
      </TouchableOpacity>

      <AdBanner user={user} />

      <TouchableOpacity style={styles.logoutButton} onPress={logout}>
        <Text style={styles.logoutText}>Çıkış Yap</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: colors.bgDeep },
  title: { ...commonStyles.title, fontSize: 22, marginTop: 40, marginBottom: 4, zIndex: 1 },
  subtitle: { ...commonStyles.subtitle, marginBottom: 12, zIndex: 1 },
  greeting: { fontSize: 15, color: colors.whiteDim, marginBottom: 28, zIndex: 1 },
  button: { ...commonStyles.primaryButton, marginBottom: 14, zIndex: 1 },
  buttonText: commonStyles.primaryButtonText,
  secondaryButton: { ...commonStyles.secondaryButton, marginBottom: 14, zIndex: 1 },
  secondaryButtonText: commonStyles.secondaryButtonText,
  logoutButton: { marginTop: 24, alignItems: 'center', zIndex: 1 },
  logoutText: { color: colors.danger },
});
