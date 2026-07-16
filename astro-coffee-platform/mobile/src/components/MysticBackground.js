import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, Dimensions } from 'react-native';
import { colors } from '../theme';

const { width, height } = Dimensions.get('window');

function Star({ left, top, size, duration, delay }) {
  const opacity = useRef(new Animated.Value(0.2)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration, delay, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.2, duration, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left,
        top,
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: colors.gold,
        opacity,
      }}
    />
  );
}

const STARS = Array.from({ length: 40 }).map((_, i) => {
  const seed = i * 137.5;
  return {
    left: seed % width,
    top: (seed * 1.7) % height,
    size: 1 + (i % 3),
    duration: 1200 + (i % 5) * 300,
    delay: (i % 7) * 300,
  };
});

// Decorative, non-interactive layer: twinkling stars + soft mystic smoke.
// Uses only Animated (no extra native dependency) to stay lightweight.
export default function MysticBackground() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View
        style={[
          styles.smoke,
          { backgroundColor: colors.bgPurpleLighter, width: 260, height: 260, left: -40, top: 60 },
        ]}
      />
      <View
        style={[
          styles.smoke,
          { backgroundColor: colors.bgPurple, width: 220, height: 220, right: -30, top: height * 0.4 },
        ]}
      />
      {STARS.map((s, i) => (
        <Star key={i} {...s} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  smoke: {
    position: 'absolute',
    borderRadius: 200,
    opacity: 0.25,
  },
});
