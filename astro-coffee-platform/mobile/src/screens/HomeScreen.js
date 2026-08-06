import React from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, StyleSheet, Linking, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import MysticBackground from '../components/MysticBackground';
import { colors, commonStyles } from '../theme';

export default function HomeScreen({ navigation }) {
  const { user, logout } = useAuth();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screen}>
        <MysticBackground />
        <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
          <Text style={styles.title}>FALORA</Text>
        <Text style={styles.subtitle}>AI Mistik Rehberiniz ✨</Text>
        <Text style={styles.greeting}>Merhaba, {user?.display_name || 'Fal Sever'}</Text>
        <Text style={styles.subGreeting}>Bugün yıldızlar senin için parlıyor ✨</Text>

        {/* Büyük parlayan ana kart: Kahve Falı Analizi */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => navigation.navigate('Upload')}
          style={styles.heroButton}
        >
          <LinearGradient
            colors={['#3f2490', '#12052b', '#05000b']}
            start={[0, 0]}
            end={[1, 1]}
            style={styles.heroCard}
          >
            <Text style={styles.heroEmoji}>☕</Text>
            <Text style={styles.heroTitle}>Kahve Falı Analizi</Text>
            <Text style={styles.heroDesc}>
              Fincanının fotoğrafını yükle, yapay zeka falını yorumlasın
            </Text>
            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeText}>Falına Bak →</Text>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* Yan yana iki kart: Burçlar + Yıldız Haritası */}
        <View style={styles.row}>
          <TouchableOpacity
            style={[styles.smallCard, styles.smallCardLeft]}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('Horoscope')}
          >
            <Text style={styles.smallEmoji}>♈</Text>
            <Text style={styles.smallTitle}>Burçlar</Text>
            <Text style={styles.smallDesc}>Günlük burç yorumun</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.smallCard}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('StarMap')}
          >
            <Text style={styles.smallEmoji}>🌌</Text>
            <Text style={styles.smallTitle}>Yıldız Haritası</Text>
            <Text style={styles.smallDesc}>Doğum haritanı keşfet</Text>
          </TouchableOpacity>
        </View>

        {/* İkincil aksiyonlar */}
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => navigation.navigate('Subscription')}
        >
          <Text style={styles.secondaryButtonText}>💎 Aboneliği Yönet</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => navigation.navigate('Profile')}
        >
          <Text style={styles.secondaryButtonText}>👤 Profilim</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => navigation.navigate('History')}
        >
          <Text style={styles.secondaryButtonText}>📜 Geçmiş Fallarım</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.webButton}
          onPress={() => Linking.openURL('https://www.falora.com.tr')}
        >
          <Text style={styles.webButtonText}>🌐 Web Sitemizi Ziyaret Et</Text>
        </TouchableOpacity>

        <View style={styles.summaryRow}>
          <Text style={styles.summaryText}>Kalan Krediler: {user?.remaining_credits === -1 ? '∞' : user?.remaining_credits ?? '0'}</Text>
          <Text style={styles.summaryText}>Kalan Sorular: {user?.remaining_questions === -1 ? '∞' : user?.remaining_questions ?? '0'}</Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={logout}>
          <Text style={styles.logoutText}>Çıkış Yap</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bgDeep },
  container: { flex: 1, zIndex: 1 },
  scrollContent: { padding: 24, paddingTop: 56, paddingBottom: 40 },
  title: { ...commonStyles.title, fontSize: 30, letterSpacing: 4, textAlign: 'center' },
  subtitle: { ...commonStyles.subtitle, textAlign: 'center', marginTop: 4, marginBottom: 10 },
  greeting: { fontSize: 14, color: colors.whiteDim, textAlign: 'center', marginBottom: 24 },

  heroButton: {
    marginBottom: 16,
    borderRadius: 20,
    overflow: 'hidden',
    width: '90%',
    alignSelf: 'center',
  },
  heroCard: {
    width: '100%',
    height: 180,
    borderWidth: 2,
    borderColor: colors.gold,
    borderRadius: 20,
    padding: 24,
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    shadowColor: colors.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 14,
    elevation: 12,
  },
  heroEmoji: { fontSize: 44, marginBottom: 8 },
  heroTitle: { fontSize: 22, fontWeight: 'bold', color: colors.gold, marginBottom: 6 },
  heroDesc: {
    fontSize: 14,
    color: colors.whiteDim,
    textAlign: 'center',
    marginBottom: 14,
    lineHeight: 20,
  },
  heroBadge: {
    backgroundColor: colors.gold,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 22,
  },
  heroBadgeText: { color: colors.bgDeep, fontWeight: 'bold', fontSize: 15 },
  subGreeting: { fontSize: 14, color: colors.whiteDim, textAlign: 'center', marginBottom: 24 },
  row: { flexDirection: 'row', marginBottom: 16 },
  smallCard: {
    flex: 1,
    backgroundColor: colors.bgPurple,
    borderWidth: 1,
    borderColor: colors.goldBorder,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  smallCardLeft: {
    marginRight: 14,
  },
  smallEmoji: { fontSize: 30, marginBottom: 8 },
  smallTitle: { fontSize: 15, fontWeight: 'bold', color: colors.goldSoft, marginBottom: 4 },
  smallDesc: { fontSize: 12, color: colors.whiteDim, textAlign: 'center' },

  secondaryButton: { ...commonStyles.secondaryButton, padding: 14, marginBottom: 12 },
  secondaryButtonText: { ...commonStyles.secondaryButtonText, fontSize: 15 },
  webButton: {
    borderWidth: 1,
    borderColor: colors.goldBorder,
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    marginBottom: 12,
    backgroundColor: 'rgba(255,215,0,0.08)',
  },
  webButtonText: { color: colors.gold, fontWeight: '600', fontSize: 15 },
  bottomInfo: { color: colors.whiteDim, fontSize: 13, textAlign: 'center', marginBottom: 14 },
  logoutButton: { marginTop: 16, alignItems: 'center' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16, paddingHorizontal: 10 },
  summaryText: { color: colors.whiteDim, fontSize: 13 },
  logoutText: { color: colors.danger },
  safeArea: { flex: 1, backgroundColor: colors.bgDeep },
});
