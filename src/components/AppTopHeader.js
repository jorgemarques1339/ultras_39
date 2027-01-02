import React, { memo, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Animated,
  StyleSheet,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { Settings } from 'lucide-react-native';
import { RETRO_FONTS } from '../theme/colors';
import { MOTION, enterConfig, exitConfig } from '../theme/motion';
import { triggerHaptic } from '../utils/haptics';
import HeaderAlertsBell from './HeaderAlertsBell';
import LiquidGlassSurface from './LiquidGlassSurface';

const HEADER_TITLES = {
  home: { prefix: 'GRUPO', accent: '39' },
  store: { prefix: 'LOJA', accent: 'OFICIAL' },
  apoio: { prefix: 'APOIO AO', accent: 'SÓCIO' },
  profile: { prefix: 'PERFIL DO', accent: 'SÓCIO' },
  settings: { prefix: 'DEFIN', accent: 'IÇÕES', noSpace: true },
};

function AppTopHeader({ activeTab, isDark = true, isCollapsed = false, onOpenSettings }) {
  const { width } = useWindowDimensions();
  const isCompactPhone = width < 375;
  const { prefix, accent, noSpace } = HEADER_TITLES[activeTab] || HEADER_TITLES.home;
  const isSettingsActive = activeTab === 'settings';

  const [measuredHeight, setMeasuredHeight] = useState(64);
  const collapseAnim = useRef(new Animated.Value(isCollapsed ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(
      collapseAnim,
      isCollapsed ? exitConfig(1, 220, false) : enterConfig(0, MOTION.enter, false)
    ).start();
  }, [isCollapsed, collapseAnim]);

  const animatedHeight = collapseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [measuredHeight, 0],
    extrapolate: 'clamp',
  });
  const animatedOpacity = collapseAnim.interpolate({
    inputRange: [0, 0.7, 1],
    outputRange: [1, 0, 0],
    extrapolate: 'clamp',
  });
  const animatedTranslateY = collapseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -18],
    extrapolate: 'clamp',
  });

  return (
    <Animated.View
      pointerEvents={isCollapsed ? 'none' : 'auto'}
      style={[
        styles.collapseWrapper,
        {
          height: isCollapsed || measuredHeight > 0 ? animatedHeight : undefined,
          opacity: animatedOpacity,
          transform: [{ translateY: animatedTranslateY }],
        },
      ]}
    >
      <View
        onLayout={(e) => {
          const h = Math.round(e.nativeEvent.layout.height);
          if (h > 0 && !isCollapsed && Math.abs(h - measuredHeight) > 1) {
            setMeasuredHeight(h);
          }
        }}
      >
      <LiquidGlassSurface
        isDark={isDark}
        variant="bar"
        style={[
          styles.header,
          isCompactPhone && styles.headerCompact,
          !isDark && styles.headerLight,
        ]}
      >
      <View style={styles.headerInner}>
        <View style={[styles.logoLeft, isCompactPhone && styles.logoLeftCompact]}>
          <Image
            source={require('../../assets/logo_39.png')}
            style={styles.logoImg}
            resizeMode="contain"
          />
        </View>

        <View style={[styles.brandRow, isCompactPhone && styles.brandRowCompact]}>
          <Text
            style={[
              styles.brandName,
              isCompactPhone && styles.brandNameCompact,
              !isDark && styles.brandNameLight,
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.72}
            maxFontSizeMultiplier={1.15}
          >
            {prefix}
            {noSpace ? '' : ' '}
            <Text style={[styles.greenText, !isDark && styles.greenTextLight]}>{accent}</Text>
          </Text>
        </View>

        <View style={[styles.rightActions, isCompactPhone && styles.rightActionsCompact]}>
          <HeaderAlertsBell isDark={isDark} />
          {onOpenSettings && (
            <TouchableOpacity
              onPress={() => {
                triggerHaptic('light');
                onOpenSettings();
              }}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityState={{ selected: isSettingsActive }}
              accessibilityLabel="Abrir Definições"
              hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
            >
              <LiquidGlassSurface
                isDark={isDark}
                variant="button"
                isInteractive
                tintColor={
                  isSettingsActive
                    ? isDark
                      ? 'rgba(0, 230, 118, 0.22)'
                      : 'rgba(0, 135, 81, 0.16)'
                    : undefined
                }
                style={[
                  styles.settingsBtn,
                  isCompactPhone && styles.settingsBtnCompact,
                  isSettingsActive && (isDark ? styles.settingsBtnActive : styles.settingsBtnActiveLight),
                ]}
              >
                <Settings
                  size={isCompactPhone ? 17 : 18}
                  color={
                    isSettingsActive
                      ? isDark
                        ? '#6EE7B7'
                        : '#008751'
                      : isDark
                        ? '#FFFFFF'
                        : '#0E1712'
                  }
                  strokeWidth={isSettingsActive ? 2.2 : 1.9}
                />
              </LiquidGlassSurface>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </LiquidGlassSurface>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  collapseWrapper: {
    width: '100%',
    overflow: 'hidden',
    zIndex: 40,
  },
  header: {
    width: '100%',
    backgroundColor: 'rgba(6, 9, 7, 0.94)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(242, 239, 230, 0.09)',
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
  headerCompact: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  headerLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(15, 23, 42, 0.08)',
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
  logoLeftCompact: {
    width: 34,
    height: 34,
  },
  logoImg: {
    width: '100%',
    height: '100%',
  },
  rightActions: {
    position: 'absolute',
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rightActionsCompact: {
    gap: 6,
  },
  settingsBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      web: {
        cursor: 'pointer',
      },
    }),
  },
  settingsBtnCompact: {
    width: 34,
    height: 34,
    borderRadius: 17,
  },
  settingsBtnLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderColor: 'rgba(15, 31, 22, 0.14)',
  },
  settingsBtnActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderColor: 'rgba(52, 211, 153, 0.5)',
  },
  settingsBtnActiveLight: {
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderColor: 'rgba(0, 135, 81, 0.4)',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: '52%',
  },
  brandRowCompact: {
    maxWidth: '46%',
    marginRight: 20,
  },
  brandName: {
    fontFamily: RETRO_FONTS.display,
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: '#FFFFFF',
  },
  brandNameCompact: {
    fontSize: 18,
    letterSpacing: 1.0,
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
