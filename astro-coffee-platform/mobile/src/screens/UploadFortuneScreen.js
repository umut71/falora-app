import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, StyleSheet, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import apiClient from '../api/client';
import MysticBackground from '../components/MysticBackground';
import BackButton from '../components/BackButton';
import { colors, commonStyles } from '../theme';

export default function UploadFortuneScreen({ navigation }) {
  const [image, setImage] = useState(null);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);

  async function pickImage() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('İzin gerekli', 'Lütfen fotoğraf galerisine erişim izni ver.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!result.canceled) {
      setImage(result.assets[0]);
    }
  }

  async function handleUpload() {
    if (!image) {
      Alert.alert('Fotoğraf seçilmedi', 'Lütfen önce bir kahve fincanı fotoğrafı seç.');
      return;
    }
    setLoading(true);

    const formData = new FormData();
    formData.append('image', {
      uri: image.uri,
      name: 'cup.jpg',
      type: 'image/jpeg',
    });
    if (question) formData.append('question', question);
    // Uygulama arayüzü şu an tamamen Türkçe olduğundan, sonucun her zaman
    // Türkçe üretilmesi için dili açıkça belirtiyoruz (hesap dili farklıysa bile).
    formData.append('language', 'tr');

    try {
      const res = await apiClient.post('/fortunes/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      navigation.navigate('FortuneResult', { fortuneId: res.data.data.fortune_id });
    } catch (err) {
      Alert.alert('Yükleme başarısız oldu', err.response?.data?.message || 'Bir şeyler ters gitti');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <MysticBackground />
      <BackButton />
      <Text style={styles.title}>Kahve Fincanını Yükle</Text>
      <TouchableOpacity style={styles.pickButton} onPress={pickImage}>
        <Text style={styles.pickButtonText}>{image ? 'Fotoğrafı Değiştir' : 'Fotoğraf Seç'}</Text>
      </TouchableOpacity>
      {image && <Image source={{ uri: image.uri }} style={styles.preview} />}
      <TextInput
        style={styles.input}
        placeholder="Sormak istediğin bir soru var mı? (opsiyonel)"
        placeholderTextColor={colors.whiteDim}
        value={question}
        onChangeText={setQuestion}
        multiline
      />
      <TouchableOpacity style={styles.button} onPress={handleUpload} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? 'Yükleniyor...' : 'Falımı Göster'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, paddingTop: 50, backgroundColor: colors.bgDeep },
  title: { ...commonStyles.title, fontSize: 22, marginBottom: 20, zIndex: 1 },
  pickButton: {
    backgroundColor: colors.bgPurpleLight,
    borderWidth: 1,
    borderColor: colors.goldBorder,
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    marginBottom: 12,
    zIndex: 1,
  },
  pickButtonText: { color: colors.gold, fontWeight: '600', zIndex: 1 },
  preview: { width: '100%', height: 220, borderRadius: 10, marginBottom: 12, zIndex: 1 },
  input: { ...commonStyles.input, marginBottom: 16, minHeight: 60, zIndex: 1 },
  button: { ...commonStyles.primaryButton, zIndex: 1 },
  buttonText: { ...commonStyles.primaryButtonText },
});
