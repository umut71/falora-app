import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';
import MysticBackground from '../components/MysticBackground';
import { colors, commonStyles } from '../theme';

// Ayarlar ekranı — Google Play Console'un zorunlu kıldığı "uygulama içinden
// hesap silme" özelliğini barındırır. Kullanıcı onay verdiğinde
// DELETE /api/users/me çağrılır ve tüm veriler kalıcı olarak silinir.
export default function SettingsScreen() {
  const { user, logout } = useAuth();
  const [deleting, setDeleting] = useState(false);

  function confirmDeleteAccount() {
    Alert.alert(
      'Hesabımı Sil',
      'Hesabınızı silmek üzeresiniz. Tüm fallarınız, yıldız haritalarınız, kredileriniz ve profil bilgileriniz KALICI olarak silinecek ve bu işlem GERİ ALINAMAZ.\n\nDevam etmek istiyor musunuz?',
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Evet, Hesabımı Sil',
          style: 'destructive',
          onPress: handleDeleteAccount,
        },
      ]
    );
  }

  async function handleDeleteAccount() {
    setDeleting(true);
    try {
      await apiClient.delete('/users/me');
      Alert.alert(
        'Hesabınız Silindi',
        'Hesabınız ve tüm verileriniz kalıcı olarak silindi. Bizi tercih ettiğiniz için teşekkür ederiz.',
        [{ text: 'Tamam', onPress: logout }]
      );
    } catch (err) {
      Alert.alert(
        'İşlem Başarısız',
        err.response?.data?.message || 'Hesap silinirken bir sorun oluştu. Lütfen tekrar deneyin veya destek@falora.com.tr adresine yazın.'
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <View style={styles.container}>
      <MysticBackground />
      <Text style={styles.title}>Ayarlar</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Hesap Bilgileri</Text>
        <Text style={styles.infoLine}>E-posta: {user?.email}</Text>
        {user?.display_name ? <Text style={styles.infoLine}>Ad: {user.display_name}</Text> : null}
        <Text style={styles.infoLine}>Paket: {user?.subscription_tier || 'FREE'}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Destek</Text>
        <Text style={styles.infoLine}>
          Soru ve talepleriniz için: destek@falora.com.tr
        </Text>
      </View>

      <View style={[styles.section, styles.dangerSection]}>
        <Text style={styles.dangerTitle}>Tehlikeli Bölge</Text>
        <Text style={styles.dangerText}>
          Hesabınızı sildiğinizde tüm fallarınız, yıldız haritalarınız ve profil bilgileriniz
          kalıcı olarak silinir. Bu işlem geri alınamaz.
        </Text>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={confirmDeleteAccount}
          disabled={deleting}
        >
          {deleting ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text style={styles.deleteButtonText}>Hesabımı Sil</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: colors.bgDeep },
  title: { ...commonStyles.title, fontSize: 22, marginTop: 20, marginBottom: 24, zIndex: 1 },
  section: {
    backgroundColor: colors.bgPurple,
    borderWidth: 1,
    borderColor: colors.goldBorder,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    zIndex: 1,
  },
  sectionTitle: { color: colors.gold, fontWeight: 'bold', fontSize: 16, marginBottom: 8 },
  infoLine: { color: colors.whiteDim, fontSize: 14, marginBottom: 4 },
  dangerSection: { borderColor: 'rgba(255, 107, 107, 0.5)' },
  dangerTitle: { color: colors.danger, fontWeight: 'bold', fontSize: 16, marginBottom: 8 },
  dangerText: { color: colors.whiteDim, fontSize: 13, lineHeight: 19, marginBottom: 14 },
  deleteButton: {
    backgroundColor: colors.danger,
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
  },
  deleteButtonText: { color: colors.white, fontWeight: 'bold', fontSize: 15 },
});
