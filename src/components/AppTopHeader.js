import React, { memo } from 'react';
import { View, Text, Image, StyleSheet, Platform } from 'react-native';
import { RETRO_FONTS } from '../theme/colors';
import HeaderAlertsBell from './HeaderAlertsBell';

const HEADER_TITLES = {
  home: { prefix: 'GRUPO', accent: '39' },
  store: { prefix: 'LOJA', accent: 'OFICIAL' },
  apoio: { prefix: 'APOIO AO', accent: 'SÓCIO' },
  profile: { prefix: 'PERFIL DO', accent: 'SÓCIO' },
  settings: { prefix: 'DEFIN', accent: 'IÇÕES', noSpace: true },
};

function AppTopHeader({ activeTab, isDark = true }) {
  const { prefix, accent, noSpace } = HEADER_TITLES[activeTab] || HEADER_TITLES.home;

  return (
    <View style={[styles.header, !isDark && styles.headerLight]}>
      <View style={styles.headerInner}>
        <View style={styles.logoLeft}>
          <Image
            source={require('../../assets/logo_39.png')}
            style={styles.logoImg}
            resizeMode="contain"
          />
        </View>

        <View style={styles.brandRow}>
          <Text
            style={[styles.brandName, !isDark && styles.brandNameLight]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.8}
            maxFontSizeMultiplier={1.2}
          >
            {prefix}
            {noSpace ? '' : ' '}
            <Text style={[styles.greenText, !isDark && styles.greenTextLight]}>{accent}</Text>
          </Text>
        </View>

        <HeaderAlertsBell isDark={isDark} style={styles.bellRight} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    width: '100%',
    backgroundColor: 'rgba(9, 13, 11, 0.92)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(16, 185, 129, 0.14)',
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 40,
    ...Platform.select({
      web: {
        paddingTop: 'max(12px, env(safe-area-inset-top))',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
      },
    }),
  },
  headerLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(16, 185, 129, 0.2)',
  },
  headerInner: {
    width: '100%',
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  logoLeft: {
    position: 'absolute',
    left: 0,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImg: {
    width: '100%',
    height: '100%',
  },
  bellRight: {
    position: 'absolute',
    right: 0,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: '68%',
  },
  brandName: {
    fontFamily: RETRO_FONTS.display,
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: '#FFFFFF',
  },
  brandNameLight: {
    color: '#0E1712',
  },
  greenText: {
    color: '#10B981',
  },
  greenTextLight: {
    color: '#008751',
  },
});

export default memo(AppTopHeader);
