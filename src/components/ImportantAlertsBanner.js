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
          return `${tag}: ${title}`;
        })
        .join('   ///   ') + '   ///   '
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
          toValue: 0.3,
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
          styles.tickerBar,
          !isDark && styles.tickerBarLight,
          hasUrgentAlert && styles.tickerBarUrgent,
          pressed && styles.pressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Abrir alertas do Grupo 39"
      >
        {/* Etiqueta ALERTAS à esquerda em verde vibrante com ícone e texto escuro */}
        <View
          style={[
            styles.leadPill,
            hasUrgentAlert && styles.leadPillUrgent,
          ]}
        >
          {hasUrgentAlert ? (
            <Animated.View style={[styles.urgentDot, { opacity: pulseAnim }]} />
          ) : (
            <Megaphone size={11} color="#05120B" strokeWidth={2.3} />
          )}
          <Text style={[styles.leadText, hasUrgentAlert && styles.leadTextUrgent]}>
            {hasUrgentAlert ? 'URGENTE' : 'ALERTAS'}
          </Text>
        </View>

        {/* Faixa deslizante contínua com fade-out gradiente à direita */}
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

        {/* Botão circular com seta '>' */}
        <View
          style={[
            styles.chevronCircle,
            !isDark && styles.chevronCircleLight,
            hasUrgentAlert && styles.chevronCircleUrgent,
          ]}
        >
          <ChevronRight
            size={14}
            color={hasUrgentAlert ? '#FF5252' : (isDark ? '#10B981' : '#008751')}
            strokeWidth={2.4}
          />
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    marginTop: 6,
    marginBottom: 14,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.99 }],
  },
  tickerBar: {
    width: '100%',
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(14, 23, 18, 0.78)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    paddingHorizontal: 8,
    gap: 10,
    overflow: 'hidden',
    ...Platform.select({
      web: {
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        boxShadow: '0 6px 20px rgba(0, 0, 0, 0.35)',
        cursor: 'pointer',
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
      },
    }),
  },
  tickerBarLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    borderColor: 'rgba(16, 185, 129, 0.35)',
    ...Platform.select({
      web: {
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        boxShadow: '0 6px 18px rgba(15, 31, 22, 0.08)',
      },
    }),
  },
  tickerBarUrgent: {
    borderColor: 'rgba(255, 82, 82, 0.45)',
  },
  leadPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#10B981',
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 5,
    flexShrink: 0,
  },
  leadPillUrgent: {
    backgroundColor: '#EF4444',
  },
  urgentDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
  },
  leadText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#05120B',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  leadTextUrgent: {
    color: '#FFFFFF',
  },
  marqueeViewport: {
    flex: 1,
    overflow: 'hidden',
    justifyContent: 'center',
    ...Platform.select({
      web: {
        maskImage: 'linear-gradient(to right, #000000 82%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to right, #000000 82%, transparent 100%)',
      },
    }),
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
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    ...Platform.select({
      web: { whiteSpace: 'nowrap' },
    }),
  },
  marqueeTextLight: {
    color: '#0E1712',
  },
  chevronCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  chevronCircleLight: {
    backgroundColor: 'rgba(0, 135, 81, 0.08)',
    borderColor: 'rgba(0, 135, 81, 0.35)',
  },
  chevronCircleUrgent: {
    backgroundColor: 'rgba(239, 68, 68, 0.14)',
    borderColor: 'rgba(239, 68, 68, 0.5)',
  },
});

export default memo(ImportantAlertsBanner);
