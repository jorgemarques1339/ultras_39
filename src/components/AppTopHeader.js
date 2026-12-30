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
        <View style={styles.brandRow}>
          <View style={[styles.logoCircle, !isDark && styles.logoCircleLight]}>
            <Image
              source={require('../../assets/logo_39.png')}
              style={styles.logoImg}
              resizeMode="contain"
            />
          </View>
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
  headerInner: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  bellRight: {
    position: 'absolute',
    right: 0,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    maxWidth: '76%',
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
