import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  TextInput,
  ScrollView,
  Linking,
} from 'react-native';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';
import MysticBackground from '../components/MysticBackground';
import BackButton from '../components/BackButton';
import { colors, commonStyles } from '../theme';

// Ayarlar ekranı — profil düzenleme, cüzdan (kredi bakiyesi + işlem geçmişi)
// ve Google Play Console'un zorunlu kıldığı "uygulama içinden hesap silme"
// özelliğini barındırır. Hesap silme, güvenlik için şifre + yazılı onay ister.
export default function SettingsScreen() {
  const { user, setUser, logout } = useAuth();
  const [deleting, setDeleting] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteConfirmation, setDeleteConfirmation] = useState('');

  const [displayName, setDisplayName] = useState(user?.display_name || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [wallet, setWallet] = useState(null);

  useEffect(() => {
    apiClient
      .get('/users/me/credits')
      .then((res) => setWallet(res.data.data))
      .catch(() => {});
  }, []);

  async function handleSaveProfile() {
    setSavingProfile(true);
    try {
      const res = await apiClient.put('/users/me', { display_name: displayName });
      setUser(res.data.data.user);
      Alert.alert('Başarılı', 'Profiliniz güncellendi.');
    } catch (err) {
      Alert.alert('Hata', err.response?.data?.message || 'Profil güncellenemedi.');
    } finally {
      setSavingProfile(false);
    }
  }

  function confirmDeleteAccount() {
    if (deleteConfirmation !== 'HESABIMI SIL') {
      Alert.alert('Onay Gerekli', 'Lütfen büyük harflerle "HESABIMI SIL" yazın.');
      return;
    }
    if (!deletePassword) {
      Alert.alert('Şifre Gerekli', 'Hesabınızı silmek için şifrenizi girin.');
      return;
    }
    Alert.alert(
      'Hesabınızı Silmek İstediğinize Emin misiniz?',
      'Bu işlem geri alınamaz. Tüm fallarınız, haritalarınız ve kredileriniz kalıcı olarak silinecektir.',
      [
        { text: 'İptal', style: 'cancel' },
        { text: 'Sil', style: 'destructive', onPress: handleDeleteAccount },
      ]
    );
  }

  async function handleDeleteAccount() {
    setDeleting(true);
    try {
      await apiClient.delete('/users/me', {
        data: { password: deletePassword, confirmation: deleteConfirmation },
      });
      Alert.alert(
        'Hesabınız Silindi',
        'Hesabınız ve tüm verileriniz kalıcı olarak silindi. Bizi tercih ettiğiniz için teşekkür ederiz.',
        [{ text: 'Tamam', onPress: logout }]
      );
    } catch (err) {
      Alert.alert(
        'İşlem Başarısız',
        err.response?.data?.message || 'Hesap silinirken bir sorun oluştu. Lütfen tekrar deneyin veya berkyurekumut@gmail.com adresine yazın.'
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
        <MysticBackground />
        <BackButton />
        <Text style={styles.title}>Ayarlar</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Profil</Text>
        <Text style={styles.infoLine}>E-posta: {user?.email}</Text>
        <Text style={styles.infoLine}>Paket: {user?.subscription_tier || 'FREE'}</Text>
        <Text style={styles.inputLabel}>Görünen Ad</Text>
        <TextInput
          style={styles.input}
          value={displayName}
          onChangeText={setDisplayName}
          placeholder="Adınız"
          placeholderTextColor={colors.whiteDim}
          maxLength={120}
        />
        <TouchableOpacity style={styles.saveButton} onPress={handleSaveProfile} disabled={savingProfile}>
          {savingProfile ? (
            <ActivityIndicator color={colors.bgDeep} />
          ) : (
            <Text style={styles.saveButtonText}>Profili Kaydet</Text>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Cüzdanım</Text>
        {wallet ? (
          <>
            <View style={styles.walletRow}>
              <View style={styles.walletBox}>
                <Text style={styles.walletValue}>{wallet.balance.remaining_credits}</Text>
                <Text style={styles.walletLabel}>Fal Hakkı</Text>
              </View>
              <View style={styles.walletBox}>
                <Text style={styles.walletValue}>{wallet.balance.remaining_questions}</Text>
                <Text style={styles.walletLabel}>Soru Hakkı</Text>
              </View>
            </View>
            <Text style={styles.subTitle}>Son İşlemler</Text>
            {wallet.transactions.length ? (
              wallet.transactions.slice(0, 10).map((tx) => (
                <View key={tx.id} style={styles.txRow}>
                  <Text style={styles.txText}>
                    {tx.type.includes('DEDUCT') ? '-' : '+'}
                    {tx.amount} {tx.type.includes('QUESTION') ? 'soru' : 'kredi'}
                  </Text>
                  <Text style={styles.txDate}>
                    {new Date(tx.created_at).toLocaleDateString('tr-TR')}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.infoLine}>Henüz işlem bulunmuyor.</Text>
            )}
          </>
        ) : (
          <ActivityIndicator color={colors.gold} />
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Destek</Text>
        <Text style={styles.infoLine}>
          Soru ve talepleriniz için: berkyurekumut@gmail.com
        </Text>
        <TouchableOpacity
          style={styles.webLinkButton}
          onPress={() => Linking.openURL('https://www.falora.com.tr')}
        >
          <Text style={styles.webLinkText}>🌐 www.falora.com.tr</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.section, styles.dangerSection]}>
        <Text style={styles.dangerTitle}>Tehlikeli Bölge</Text>
        <Text style={styles.dangerText}>
          Hesabınızı sildiğinizde tüm fallarınız, yıldız haritalarınız ve profil bilgileriniz
          kalıcı olarak silinir. Bu işlem geri alınamaz.
        </Text>
        {!showDelete ? (
          <TouchableOpacity style={styles.deleteButton} onPress={() => setShowDelete(true)}>
            <Text style={styles.deleteButtonText}>Hesabımı Sil</Text>
          </TouchableOpacity>
        ) : (
          <>
            <Text style={styles.inputLabel}>Şifreniz</Text>
            <TextInput
              style={styles.input}
              value={deletePassword}
              onChangeText={setDeletePassword}
              secureTextEntry
              placeholder="Şifreniz"
              placeholderTextColor={colors.whiteDim}
            />
            <Text style={styles.inputLabel}>Onaylamak için "HESABIMI SIL" yazın</Text>
            <TextInput
              style={styles.input}
              value={deleteConfirmation}
              onChangeText={setDeleteConfirmation}
              autoCapitalize="characters"
              placeholder="HESABIMI SIL"
              placeholderTextColor={colors.whiteDim}
            />
            <TouchableOpacity
              style={[styles.deleteButton, deleteConfirmation !== 'HESABIMI SIL' && { opacity: 0.5 }]}
              onPress={confirmDeleteAccount}
              disabled={deleting || deleteConfirmation !== 'HESABIMI SIL'}
            >
              {deleting ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.deleteButtonText}>Kalıcı Olarak Sil</Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => {
                setShowDelete(false);
                setDeletePassword('');
                setDeleteConfirmation('');
              }}
            >
              <Text style={styles.cancelButtonText}>Vazgeç</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.bgDeep },
  container: { flex: 1, padding: 24, paddingTop: 20, backgroundColor: colors.bgDeep },
  title: { ...commonStyles.title, fontSize: 22, marginBottom: 24, zIndex: 1 },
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
  subTitle: { color: colors.gold, fontWeight: '600', fontSize: 14, marginTop: 12, marginBottom: 6 },
  infoLine: { color: colors.whiteDim, fontSize: 14, marginBottom: 4 },
  inputLabel: { color: colors.whiteDim, fontSize: 13, marginTop: 10, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: colors.goldBorder,
    borderRadius: 8,
    padding: 10,
    color: colors.white,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  saveButton: {
    ...commonStyles.primaryButton,
    padding: 12,
    marginTop: 12,
    alignItems: 'center',
  },
  saveButtonText: { ...commonStyles.primaryButtonText },
  walletRow: { flexDirection: 'row', gap: 12, marginBottom: 4 },
  walletBox: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    borderWidth: 1,
    borderColor: colors.goldBorder,
    borderRadius: 10,
  },
  walletValue: { color: colors.gold, fontSize: 22, fontWeight: 'bold' },
  walletLabel: { color: colors.whiteDim, fontSize: 12, marginTop: 2 },
  txRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,215,0,0.1)',
  },
  txText: { color: colors.white, fontSize: 13 },
  txDate: { color: colors.whiteDim, fontSize: 12 },
  dangerSection: { borderColor: 'rgba(255, 107, 107, 0.5)' },
  dangerTitle: { color: colors.danger, fontWeight: 'bold', fontSize: 16, marginBottom: 8 },
  dangerText: { color: colors.whiteDim, fontSize: 13, lineHeight: 19, marginBottom: 14 },
  deleteButton: {
    backgroundColor: colors.danger,
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  deleteButtonText: { color: colors.white, fontWeight: 'bold', fontSize: 15 },
  cancelButton: {
    borderWidth: 1,
    borderColor: colors.goldBorder,
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  cancelButtonText: { color: colors.gold, fontWeight: '600', fontSize: 14 },
  webLinkButton: {
    borderWidth: 1,
    borderColor: colors.goldBorder,
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    marginTop: 10,
    backgroundColor: 'rgba(255,215,0,0.08)',
  },
  webLinkText: { color: colors.gold, fontWeight: '600', fontSize: 14 },
  safeArea: { flex: 1, backgroundColor: colors.bgDeep },
});
