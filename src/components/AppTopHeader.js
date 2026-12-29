import React, { memo } from 'react';
import { View, Text, Image, StyleSheet, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { RETRO_FONTS } from '../theme/colors';

const HEADER_TITLES = {
  home: { prefix: 'GRUPO', accent: '39' },
  store: { prefix: 'LOJA', accent: 'OFICIAL' },
  apoio: { prefix: 'APOIO AO', accent: 'SÓCIO' },
  profile: { prefix: 'PERFIL DO', accent: 'SÓCIO' },
  settings: { prefix: 'DEFIN', accent: 'IÇÕES', noSpace: true },
};

const MATCH_CENTER_HEADER_DARK = [
  'rgba(10, 46, 30, 0.90)',
  'rgba(0, 90, 54, 0.88)',
  'rgba(9, 30, 21, 0.92)',
];

const MATCH_CENTER_HEADER_LIGHT = [
  'rgba(217, 244, 229, 0.88)',
  'rgba(236, 249, 242, 0.86)',
  'rgba(203, 238, 219, 0.88)',
];

function AppTopHeader({ activeTab, isDark = true }) {
  const { prefix, accent, noSpace } = HEADER_TITLES[activeTab] || HEADER_TITLES.home;
  const isHome = activeTab === 'home';

  const content = (
    <View style={styles.brandRow}>
      <View style={[styles.logoCircle, !isDark && styles.logoCircleLight]}>
        <Image
          source={require('../../assets/logo_39.png')}
          style={styles.logoImg}
          resizeMode="contain"
        />
      </View>
      <Text style={[styles.brandName, !isDark && styles.brandNameLight]} maxFontSizeMultiplier={1.25}>
        {prefix}
        {noSpace ? '' : ' '}
        <Text style={[styles.greenText, !isDark && styles.greenTextLight]}>{accent}</Text>
      </Text>
    </View>
  );

  if (isHome) {
    return (
      <LinearGradient
        colors={isDark ? MATCH_CENTER_HEADER_DARK : MATCH_CENTER_HEADER_LIGHT}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.header,
          styles.headerHomeBorder,
          !isDark && styles.headerHomeBorderLight,
        ]}
      >
        {content}
      </LinearGradient>
    );
  }

  return (
    <View style={[styles.header, !isDark && styles.headerLight]}>
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    width: '100%',
    backgroundColor: '#060907',
    borderBottomWidth: 2,
    borderBottomColor: '#008751',
    paddingVertical: 11,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 40,
    ...Platform.select({
      web: {
        paddingTop: 'max(11px, env(safe-area-inset-top))',
      },
    }),
  },
  headerLight: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 2,
    borderBottomColor: '#008751',
  },
  headerHomeBorder: {
    borderBottomWidth: 2,
    borderBottomColor: '#008751',
  },
  headerHomeBorderLight: {
    borderBottomColor: '#008751',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  logoCircle: {
    width: 42,
    height: 42,
    borderRadius: 0,
    backgroundColor: 'transparent',
    borderWidth: 0,
    padding: 0,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  logoCircleLight: {
    backgroundColor: 'transparent',
    borderWidth: 0,
  },
  logoImg: {
    width: '100%',
    height: '100%',
  },
  brandName: {
    fontFamily: RETRO_FONTS.display,
    fontSize: 22,
    fontWeight: '400',
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: '#F2EFE6',
    ...Platform.select({
      web: {
        textShadow: '3px 3px 0 #008751',
      },
    }),
  },
  brandNameLight: {
    color: '#0E1712',
    ...Platform.select({
      web: {
        textShadow: '2px 2px 0 rgba(0, 135, 81, 0.25)',
      },
    }),
  },
  greenText: {
    color: '#00E676',
  },
  greenTextLight: {
    color: '#008751',
  },
});

export default memo(AppTopHeader);
