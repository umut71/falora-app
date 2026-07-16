import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme';

// Placeholder AdMob banner slot. Swap the inner View for a real
// react-native-google-mobile-ads <BannerAd /> + your ad unit ID.
export default function AdBanner({ user }) {
  if (!user || user.subscription_tier !== 'FREE') return null;

  return (
    <View style={styles.container}>
      <Text style={styles.text}>[ Reklam Alanı — sadece ücretsiz kullanıcılara gösterilir ]</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.goldBorder,
    borderRadius: 8,
    paddingVertical: 18,
    marginVertical: 12,
    alignItems: 'center',
  },
  text: { color: colors.goldSoft, fontSize: 12, textAlign: 'center' },
});
