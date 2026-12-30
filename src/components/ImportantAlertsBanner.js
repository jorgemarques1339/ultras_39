import React, { useEffect, useMemo, useRef, useState, memo } from 'react';
import {
  View,
  Text,
  Pressable,
  Animated,
  Easing,
  StyleSheet,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ChevronRight, Megaphone } from 'lucide-react-native';
import { useAlerts } from '../context/AlertsContext';
import { useAppSettings } from '../context/AppSettingsContext';
import { triggerHaptic } from '../utils/haptics';
import { RETRO_FONTS } from '../theme/colors';

function ImportantAlertsBanner({ isDark = true }) {
  const { activeBannerAlerts, openAlertsModal } = useAlerts();
  const { appSettings } = useAppSettings();
  const notificationsEnabled = appSettings?.notifications !== false;

  const hasUrgentAlert = useMemo(
    () =>
      (activeBannerAlerts || []).some(
        (a) =>
          String(a?.priority || '').toLowerCase() === 'urgent' ||
          String(a?.category || '').toLowerCase() === 'urgente' ||
          String(a?.badge || '').toLowerCase() === 'urgente'
      ),
    [activeBannerAlerts]
  );

  const tickerText = useMemo(() => {
    if (!activeBannerAlerts || activeBannerAlerts.length === 0) return '';
    return (
      activeBannerAlerts
        .map((a) => {
          const tag = (a.badge || a.category || 'ALERTA').toUpperCase();
          const title = a.bannerTitle || a.title || '';
          return `● ${tag}: ${title}`;
        })
        .join('     ///     ') + '     ///     '
    );
  }, [activeBannerAlerts]);

  const [trackWidth, setTrackWidth] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!hasUrgentAlert) {
      pulseAnim.setValue(1);
      return undefined;
    }
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.25,
          duration: 600,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ])
    );
    pulseLoop.start();
    return () => pulseLoop.stop();
  }, [hasUrgentAlert, pulseAnim]);

  useEffect(() => {
    if (!trackWidth || !tickerText) return undefined;

    scrollX.setValue(0);
    const durationMs = Math.max(9000, Math.round(trackWidth * 24));
    const anim = Animated.loop(
      Animated.timing(scrollX, {
        toValue: -trackWidth,
        duration: durationMs,
        easing: Easing.linear,
        useNativeDriver: Platform.OS !== 'web',
      })
    );
    anim.start();
    return () => anim.stop();
  }, [trackWidth, tickerText, scrollX]);

  if (!notificationsEnabled || !activeBannerAlerts || activeBannerAlerts.length === 0) {
    return null;
  }

  return (
    <View style={styles.wrapper}>
      <Pressable
        onPress={() => {
          triggerHaptic('light');
          openAlertsModal();
        }}
        style={({ pressed }) => [
          styles.pressable,
          pressed && styles.pressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Abrir alertas do Grupo 39"
      >
        <LinearGradient
          colors={
            isDark
              ? ['#F7FAF8', '#EFECE3']
              : ['#0D1711', '#040806']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.tickerBar,
            !isDark && styles.tickerBarLight,
            hasUrgentAlert && styles.tickerBarUrgent,
          ]}
        >
          {/* Filete superior rústico-moderno */}
          <View
            style={[
              styles.topHairline,
              hasUrgentAlert && styles.topHairlineUrgent,
            ]}
          />

          {/* Etiqueta fixa à esquerda */}
          <View
            style={[
              styles.leadPill,
              !isDark && styles.leadPillLight,
              hasUrgentAlert && styles.leadPillUrgent,
            ]}
          >
            {hasUrgentAlert ? (
              <Animated.View style={[styles.urgentDot, { opacity: pulseAnim }]} />
            ) : (
              <Megaphone size={11} color={isDark ? '#00E676' : '#008751'} strokeWidth={2.5} />
            )}
            <Text style={[styles.leadText, !isDark && styles.leadTextLight, hasUrgentAlert && styles.leadTextUrgent]}>
              {hasUrgentAlert ? 'URGENTE' : 'ALERTAS'}
            </Text>
          </View>

          {/* Faixa deslizante contínua (Marquee) */}
          <View style={styles.marqueeViewport}>
            <Animated.View
              style={[
                styles.marqueeTrack,
                { transform: [{ translateX: scrollX }] },
              ]}
            >
              <Text
                onLayout={(e) => {
                  const w = e.nativeEvent.layout.width;
                  if (w > 0 && Math.abs(w - trackWidth) > 2) {
                    setTrackWidth(w);
                  }
                }}
                style={[styles.marqueeText, !isDark && styles.marqueeTextLight]}
                numberOfLines={1}
              >
                {tickerText}
              </Text>
              <Text
                style={[styles.marqueeText, !isDark && styles.marqueeTextLight]}
                numberOfLines={1}
              >
                {tickerText}
              </Text>
            </Animated.View>
          </View>

          {/* Botão seta moderno-rústico à direita */}
          <View
            style={[
              styles.chevronWrap,
              !isDark && styles.chevronWrapLight,
              hasUrgentAlert && styles.chevronWrapUrgent,
            ]}
          >
            <ChevronRight
              size={14}
              color={hasUrgentAlert ? '#FF5252' : (isDark ? '#008751' : '#00E676')}
              strokeWidth={2.6}
            />
          </View>
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    marginTop: 14,
    marginBottom: 26,
  },
  pressable: {
    width: '100%',
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.99 }],
  },
  tickerBar: {
    width: '100%',
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 135, 81, 0.55)',
    paddingHorizontal: 8,
    gap: 9,
    overflow: 'hidden',
    position: 'relative',
    ...Platform.select({
      web: {
        boxShadow: '3px 3px 0 rgba(0, 135, 81, 0.35), 0 6px 18px rgba(0, 0, 0, 0.22)',
        cursor: 'pointer',
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: { width: 2, height: 3 },
        shadowOpacity: 0.35,
        shadowRadius: 6,
        elevation: 5,
      },
    }),
  },
  tickerBarLight: {
    borderColor: 'rgba(0, 135, 81, 0.55)',
    ...Platform.select({
      web: { boxShadow: '3px 3px 0 rgba(0, 135, 81, 0.28), 0 6px 16px rgba(0, 0, 0, 0.14)' },
    }),
  },
  tickerBarUrgent: {
    borderColor: '#FF5252',
    ...Platform.select({
      web: { boxShadow: '3px 3px 0 #FF3B30, 0 6px 18px rgba(255, 59, 48, 0.18)' },
      default: { shadowColor: '#FF3B30' },
    }),
  },
  topHairline: {
    position: 'absolute',
    top: 0,
    left: 12,
    right: 12,
    height: 1,
    backgroundColor: 'rgba(212, 175, 55, 0.45)',
  },
  topHairlineUrgent: {
    backgroundColor: 'rgba(255, 82, 82, 0.55)',
  },
  leadPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#060907',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(0, 135, 81, 0.5)',
    paddingHorizontal: 8,
    paddingVertical: 5,
    flexShrink: 0,
  },
  leadPillLight: {
    backgroundColor: '#F5F8F6',
    borderColor: 'rgba(0, 135, 81, 0.45)',
  },
  leadPillUrgent: {
    backgroundColor: '#FF3B30',
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  urgentDot: {
    width: 6,
    height: 6,
    borderRadius: 1,
    backgroundColor: '#FFFFFF',
  },
  leadText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#F2EFE6',
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  leadTextLight: {
    color: '#060907',
  },
  leadTextUrgent: {
    color: '#FFFFFF',
  },
  marqueeViewport: {
    flex: 1,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  marqueeTrack: {
    flexDirection: 'row',
    alignItems: 'center',
    ...Platform.select({
      web: { width: 'max-content' },
    }),
  },
  marqueeText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#060907',
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    ...Platform.select({
      web: { whiteSpace: 'nowrap' },
    }),
  },
  marqueeTextLight: {
    color: '#F2EFE6',
  },
  chevronWrap: {
    width: 26,
    height: 26,
    borderRadius: 4,
    backgroundColor: 'rgba(0, 135, 81, 0.12)',
    borderWidth: 1,
    borderColor: '#008751',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  chevronWrapLight: {
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    borderColor: '#00E676',
  },
  chevronWrapUrgent: {
    backgroundColor: 'rgba(255, 59, 48, 0.14)',
    borderColor: 'rgba(255, 82, 82, 0.45)',
  },
});

export default memo(ImportantAlertsBanner);
