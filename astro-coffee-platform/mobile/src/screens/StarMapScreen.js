import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MysticBackground from '../components/MysticBackground';
import { colors, commonStyles } from '../theme';

// Placeholder for the upcoming natal-chart / star-map feature.
export default function StarMapScreen() {
  return (
    <View style={styles.container}>
      <MysticBackground />
      <Text style={styles.title}>Yıldız Haritası</Text>
      <Text style={styles.body}>
        Doğum haritanı yıldızların diliyle okuyacağımız bu özellik çok yakında FALORA'da!
        Gezegenlerin senin için hazırladığı sırları keşfetmeye hazır ol.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, paddingTop: 60, backgroundColor: colors.bgDeep },
  title: { ...commonStyles.title, fontSize: 24, marginBottom: 16, zIndex: 1 },
  body: { ...commonStyles.body, zIndex: 1, lineHeight: 22 },
});
