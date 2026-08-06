import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../theme';

// Koyu tema içinde çalışan, ekran içi geri butonu.
// Global header kaldırıldığı için her iç ekranın en üstünde kullanılır.
export default function BackButton({ style }) {
  const navigation = useNavigation();

  if (!navigation.canGoBack()) return null;

  return (
    <TouchableOpacity
      style={[styles.button, style]}
      onPress={() => navigation.goBack()}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    >
      <Text style={styles.text}>‹ Geri</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.goldBorder,
    backgroundColor: 'rgba(255, 215, 0, 0.08)',
    marginBottom: 12,
    zIndex: 2,
  },
  text: { color: colors.gold, fontSize: 15, fontWeight: '600' },
});
