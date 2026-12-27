import React, { useEffect } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { LearnXLogo } from '../components/LearnXLogo';

const logoPng = require('../assets/learnx-logo.png');

export const SplashScreen = ({ onFinish }) => {
  const { ready, theme } = useApp();

  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      onFinish();
    }, 1500);
    return () => clearTimeout(t);
  }, [ready, onFinish]);

  return (
    <SafeAreaView
      style={[
        styles.safe,
        { backgroundColor: theme.isDark ? theme.bg : '#FFFFFF' },
      ]}>
      <View style={styles.center}>
        {theme.isDark ? (
          <LearnXLogo size={170} showWordmark dark />
        ) : (
          <Image
            source={logoPng}
            style={styles.logoImg}
            resizeMode="contain"
          />
        )}
        <Text style={[styles.tagline, { color: theme.textMuted }]}>
          TNPSC Exam Preparation
        </Text>
        <ActivityIndicator
          size="small"
          color="#F18E38"
          style={styles.loader}
        />
      </View>
      <Text style={[styles.footer, { color: theme.textSubtle }]}>
        LEARNX • 1,000 Official PYQs (2019–2026)
      </Text>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    justifyContent: 'space-between',
    paddingBottom: 28,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  logoImg: {
    width: 220,
    height: 220,
    marginBottom: 4,
  },
  tagline: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 6,
    letterSpacing: 0.2,
  },
  tamil: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 6,
    textAlign: 'center',
  },
  loader: {
    marginTop: 28,
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
