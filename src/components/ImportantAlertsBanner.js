import React, { useState, useEffect, useRef, useMemo, memo } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Animated,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  BellRing,
  TriangleAlert,
  Megaphone,
  ChevronRight,
} from 'lucide-react-native';
import { useAlerts } from '../context/AlertsContext';
import { GROUP_EVENTS } from './EventosModal';
import { triggerHaptic } from '../utils/haptics';
import { RETRO_FONTS } from '../theme/colors';

const PRIORITY_THEMES = {
  urgent: {
    accent: '#FF5252',
    badgeBgDark: 'rgba(255, 82, 82, 0.2)',
    badgeBgLight: 'rgba(220, 38, 38, 0.1)',
    badgeBorderDark: 'rgba(255, 82, 82, 0.5)',
    badgeBorderLight: 'rgba(220, 38, 38, 0.32)',
    cardGradientDark: ['rgba(46, 16, 20, 0.96)', 'rgba(15, 19, 17, 0.98)'],
    cardGradientLight: ['#FEF2F2', '#FFFFFF'],
    textDark: '#FF7B7B',
    textLight: '#DC2626',
    label: 'URGENTE',
    Icon: TriangleAlert,
  },
  high: {
    accent: '#F59E0B',
    badgeBgDark: 'rgba(245, 158, 11, 0.2)',
    badgeBgLight: 'rgba(217, 119, 6, 0.1)',
    badgeBorderDark: 'rgba(245, 158, 11, 0.5)',
    badgeBorderLight: 'rgba(217, 119, 6, 0.32)',
    cardGradientDark: ['rgba(38, 28, 12, 0.96)', 'rgba(14, 20, 16, 0.98)'],
    cardGradientLight: ['#FFFBEB', '#FFFFFF'],
    textDark: '#FBBF24',
    textLight: '#B45309',
    label: 'IMPORTANTE',
    Icon: Megaphone,
  },
  normal: {
    accent: '#00A859',
    badgeBgDark: 'rgba(0, 168, 89, 0.2)',
    badgeBgLight: 'rgba(0, 135, 78, 0.1)',
    badgeBorderDark: 'rgba(0, 168, 89, 0.48)',
    badgeBorderLight: 'rgba(0, 135, 78, 0.28)',
    cardGradientDark: ['rgba(16, 38, 25, 0.96)', 'rgba(10, 20, 14, 0.98)'],
    cardGradientLight: ['#F0FAF4', '#FFFFFF'],
    textDark: '#34D399',
    textLight: '#00874E',
    label: 'COMUNICADO',
    Icon: BellRing,
  },
};

function ImportantAlertsBanner({ isDark = true, isSmallScreen = false, isActive = true, onOpenEventos }) {
  const { width } = useWindowDimensions();
  const isNarrowPhone = width < 370;
  const { activeBannerAlerts, unreadCount, openAlertsModal } = useAlerts();
  const [currentIndex, setCurrentIndex] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const combinedAlerts = useMemo(() => {
    const eventItems = (GROUP_EVENTS || []).map((ev) => ({
      id: `event-${ev.id}`,
      isEvent: true,
      category: 'evento',
      priority: 'normal',
      badge: 'EVENTO',
      bannerTitle: ev.title,
      bannerSubtitle: `${ev.dateLabel} · ${ev.match || ev.location}`,
      timeLabel: `${ev.day} ${ev.month}`,
    }));
    return [...eventItems, ...activeBannerAlerts];
  }, [activeBannerAlerts]);

  const total = combinedAlerts.length;
  const safeIndex = total > 0 ? currentIndex % total : 0;
  const currentAlert = total > 0 ? combinedAlerts[safeIndex] : null;

  // Pulso discreto no indicador ao vivo
  useEffect(() => {
    if (!isActive || total === 0) return undefined;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.35,
          duration: 950,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 950,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [isActive, total, pulseAnim]);

  // Rotação automática suave entre alertas importantes (reinicia ao interagir nos pontos)
  useEffect(() => {
    if (!isActive || total <= 1) return undefined;
    const timer = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0.25,
        duration: 180,
        useNativeDriver: Platform.OS !== 'web',
      }).start(() => {
        setCurrentIndex((prev) => (prev + 1) % total);
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 240,
          useNativeDriver: Platform.OS !== 'web',
        }).start();
      });
    }, 4500);
    return () => clearTimeout(timer);
  }, [isActive, total, safeIndex, fadeAnim]);

  if (!currentAlert) return null;

  const theme = PRIORITY_THEMES[currentAlert.priority] || PRIORITY_THEMES.normal;
  const PriorityIcon = theme.Icon;
  const accentColor = theme.accent;

  const handleOpen = () => {
    triggerHaptic('light');
    if (currentAlert.isEvent && onOpenEventos) {
      onOpenEventos();
      return;
    }
    openAlertsModal(currentAlert.category || 'all');
  };

  const handleSelectDot = (idx) => {
    triggerHaptic('light');
    setCurrentIndex(idx);
  };

  return (
    <View style={[styles.wrapper, isSmallScreen && styles.wrapperSmall]}>
      <Pressable
        onPress={handleOpen}
        style={({ pressed }) => [
          styles.pressable,
          pressed && styles.pressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel={`Alerta importante: ${currentAlert.bannerTitle}. Toca para ver detalhes.`}
      >
        <LinearGradient
          colors={isDark ? theme.cardGradientDark : theme.cardGradientLight}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.card,
            isDark ? styles.cardDark : styles.cardLight,
            { borderColor: isDark ? theme.badgeBorderDark : theme.badgeBorderLight },
            isSmallScreen && styles.cardSmall,
          ]}
        >
          {/* Barra lateral de prioridade */}
          <View style={[styles.leftBar, { backgroundColor: accentColor }]} />

          {/* Ícone com halo discreto */}
          <View
            style={[
              styles.iconBox,
              {
                backgroundColor: isDark ? theme.badgeBgDark : theme.badgeBgLight,
                borderColor: isDark ? theme.badgeBorderDark : theme.badgeBorderLight,
              },
            ]}
          >
            <PriorityIcon
              size={21}
              strokeWidth={2.2}
              color={isDark ? theme.textDark : theme.textLight}
            />
          </View>

          {/* Conteúdo central animado */}
          <Animated.View style={[styles.contentCol, { opacity: fadeAnim }]}>
            <View style={styles.metaRow}>
              <View
                style={[
                  styles.priorityPill,
                  {
                    backgroundColor: isDark ? theme.badgeBgDark : theme.badgeBgLight,
                    borderColor: isDark ? theme.badgeBorderDark : theme.badgeBorderLight,
                  },
                ]}
              >
                <Animated.View
                  style={[
                    styles.liveDot,
                    { backgroundColor: accentColor, opacity: pulseAnim },
                  ]}
                />
                <Text
                  style={[
                    styles.priorityText,
                    { color: isDark ? theme.textDark : theme.textLight },
                  ]}
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.15}
                >
                  {currentAlert.badge || theme.label}
                </Text>
              </View>

              <Text
                style={[styles.unreadInlineText, !isDark && styles.unreadTextLight]}
                maxFontSizeMultiplier={1.15}
              >
                {unreadCount > 0
                  ? `${unreadCount} ${unreadCount === 1 ? 'novo' : 'novos'}`
                  : 'Ver todos'}
              </Text>

              {!isNarrowPhone && currentAlert.timeLabel ? (
                <Text
                  style={[styles.timeText, !isDark && styles.timeTextLight]}
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.15}
                >
                  {currentAlert.timeLabel}
                </Text>
              ) : null}
            </View>

            <Text
              style={[styles.title, !isDark && styles.titleLight]}
              numberOfLines={2}
              maxFontSizeMultiplier={1.2}
            >
              {currentAlert.bannerTitle || currentAlert.title}
            </Text>

            <Text
              style={[styles.subtitle, !isDark && styles.subtitleLight]}
              numberOfLines={1}
              maxFontSizeMultiplier={1.15}
            >
              {currentAlert.bannerSubtitle || currentAlert.summary}
            </Text>

            {total > 1 && (
              <View style={styles.dotsRow}>
                {combinedAlerts.map((item, idx) => (
                  <Pressable
                    key={item.id}
                    onPress={(e) => {
                      e.stopPropagation?.();
                      handleSelectDot(idx);
                    }}
                    hitSlop={6}
                    style={[
                      styles.dot,
                      idx === safeIndex && [styles.dotActive, { backgroundColor: accentColor }],
                      !isDark && idx !== safeIndex && styles.dotLight,
                    ]}
                    accessibilityLabel={`Ver alerta ${idx + 1} de ${total}`}
                  />
                ))}
              </View>
            )}
          </Animated.View>

          {/* Indicador de ação simétrico */}
          <View style={styles.rightCol}>
            <View
              style={[
                styles.chevronBox,
                !isDark && styles.chevronBoxLight,
                {
                  backgroundColor: isDark ? theme.badgeBgDark : theme.badgeBgLight,
                  borderColor: isDark ? theme.badgeBorderDark : theme.badgeBorderLight,
                },
              ]}
            >
              <ChevronRight size={18} strokeWidth={2.4} color={isDark ? theme.textDark : theme.textLight} />
            </View>
          </View>
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    marginTop: 12,
    marginBottom: 2,
  },
  wrapperSmall: {
    marginTop: 10,
  },
  pressable: {
    width: '100%',
    borderRadius: 4,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  card: {
    width: '100%',
    borderRadius: 4,
    paddingVertical: 14,
    paddingHorizontal: 14,
    paddingLeft: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1.5,
    ...Platform.select({
      ios: {
        shadowColor: '#008751',
        shadowOffset: { width: 4, height: 4 },
        shadowOpacity: 0.55,
        shadowRadius: 0,
      },
      android: {
        elevation: 5,
      },
      web: {
        boxShadow: '4px 4px 0 rgba(0, 135, 81, 0.5)',
      },
    }),
  },
  cardDark: {
    borderColor: 'rgba(0, 168, 89, 0.34)',
  },
  cardLight: {
    borderColor: 'rgba(0, 135, 78, 0.2)',
    ...Platform.select({
      ios: {
        shadowOpacity: 0.09,
      },
      android: {
        elevation: 3,
      },
      web: {
        boxShadow: '0 6px 16px rgba(0, 40, 20, 0.09)',
      },
    }),
  },
  cardSmall: {
    paddingVertical: 12,
    paddingHorizontal: 13,
    paddingLeft: 16,
    gap: 10,
  },
  leftBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 5,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 3,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  contentCol: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    gap: 3,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 2,
  },
  priorityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 2,
    borderWidth: 1,
  },
  liveDot: {
    width: 6.5,
    height: 6.5,
    borderRadius: 1,
  },
  priorityText: {
    fontFamily: RETRO_FONTS.mono,
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 1,
  },
  unreadInlineText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 10.5,
    fontWeight: '700',
  },
  unreadTextLight: {
    color: '#008751',
  },
  timeText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#B8C8BF',
    fontSize: 10,
    fontWeight: '700',
  },
  timeTextLight: {
    color: '#64748B',
  },
  title: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 17,
    lineHeight: 20,
    fontWeight: '400',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  titleLight: {
    color: '#0F1F16',
  },
  subtitle: {
    color: '#B2C5BA',
    fontSize: 12.5,
    lineHeight: 17,
    fontWeight: '600',
    textAlign: 'center',
  },
  subtitleLight: {
    color: '#475569',
  },
  rightCol: {
    width: 38,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  chevronBox: {
    width: 38,
    height: 38,
    borderRadius: 3,
    backgroundColor: 'rgba(0, 168, 89, 0.14)',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 168, 89, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevronBoxLight: {
    backgroundColor: 'rgba(0, 135, 78, 0.08)',
    borderColor: 'rgba(0, 135, 78, 0.18)',
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  dotLight: {
    backgroundColor: 'rgba(15, 31, 22, 0.18)',
  },
  dotActive: {
    width: 12,
  },
});

export default memo(ImportantAlertsBanner);
