import React, { useState, useEffect, useRef, memo } from 'react';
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
import { triggerHaptic } from '../utils/haptics';

const PRIORITY_THEMES = {
  urgent: {
    accent: '#FF5252',
    badgeBgDark: 'rgba(255, 82, 82, 0.16)',
    badgeBgLight: 'rgba(220, 38, 38, 0.1)',
    badgeBorderDark: 'rgba(255, 82, 82, 0.42)',
    badgeBorderLight: 'rgba(220, 38, 38, 0.28)',
    textDark: '#FF7B7B',
    textLight: '#DC2626',
    label: 'URGENTE',
    Icon: TriangleAlert,
  },
  high: {
    accent: '#F59E0B',
    badgeBgDark: 'rgba(245, 158, 11, 0.16)',
    badgeBgLight: 'rgba(217, 119, 6, 0.1)',
    badgeBorderDark: 'rgba(245, 158, 11, 0.42)',
    badgeBorderLight: 'rgba(217, 119, 6, 0.28)',
    textDark: '#FBBF24',
    textLight: '#B45309',
    label: 'IMPORTANTE',
    Icon: Megaphone,
  },
  normal: {
    accent: '#00A859',
    badgeBgDark: 'rgba(0, 168, 89, 0.16)',
    badgeBgLight: 'rgba(0, 135, 78, 0.1)',
    badgeBorderDark: 'rgba(0, 168, 89, 0.38)',
    badgeBorderLight: 'rgba(0, 135, 78, 0.24)',
    textDark: '#34D399',
    textLight: '#00874E',
    label: 'COMUNICADO',
    Icon: BellRing,
  },
};

function ImportantAlertsBanner({ isDark = true, isSmallScreen = false, isActive = true }) {
  const { width } = useWindowDimensions();
  const isNarrowPhone = width < 370;
  const { activeBannerAlerts, unreadCount, openAlertsModal } = useAlerts();
  const [currentIndex, setCurrentIndex] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const total = activeBannerAlerts.length;
  const safeIndex = total > 0 ? currentIndex % total : 0;
  const currentAlert = total > 0 ? activeBannerAlerts[safeIndex] : null;

  // Pulso discreto no indicador ao vivo
  useEffect(() => {
    if (!isActive || total === 0) return undefined;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.35,
          duration: 950,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 950,
          useNativeDriver: true,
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
        useNativeDriver: true,
      }).start(() => {
        setCurrentIndex((prev) => (prev + 1) % total);
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 240,
          useNativeDriver: true,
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
          colors={
            isDark
              ? ['rgba(17, 29, 21, 0.96)', 'rgba(11, 19, 14, 0.98)']
              : ['#F4FAF6', '#FFFFFF']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.card,
            isDark ? styles.cardDark : styles.cardLight,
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
              size={18}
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

              {unreadCount > 0 ? (
                <View style={[styles.unreadPill, !isDark && styles.unreadPillLight]}>
                  <Text
                    style={[styles.unreadText, !isDark && styles.unreadTextLight]}
                    maxFontSizeMultiplier={1.15}
                  >
                    {unreadCount} {unreadCount === 1 ? 'novo' : 'novos'}
                  </Text>
                </View>
              ) : (
                <View style={[styles.unreadPill, !isDark && styles.unreadPillLight]}>
                  <Text
                    style={[styles.unreadText, !isDark && styles.unreadTextLight]}
                    maxFontSizeMultiplier={1.15}
                  >
                    Ver todos
                  </Text>
                </View>
              )}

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
              numberOfLines={1}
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
          </Animated.View>

          {/* Indicador de ação + dots */}
          <View style={styles.rightCol}>
            <View style={[styles.chevronBox, !isDark && styles.chevronBoxLight]}>
              <ChevronRight size={16} strokeWidth={2.4} color={isDark ? '#34D399' : '#00874E'} />
            </View>
            {total > 1 && (
              <View style={styles.dotsRow}>
                {activeBannerAlerts.map((item, idx) => (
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
          </View>
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    marginTop: 18,
    marginBottom: 0,
  },
  wrapperSmall: {
    marginTop: 14,
  },
  pressable: {
    width: '100%',
    borderRadius: 16,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  card: {
    width: '100%',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 13,
    paddingLeft: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.22,
        shadowRadius: 12,
      },
      android: {
        elevation: 4,
      },
      web: {
        boxShadow: '0 6px 18px rgba(0, 0, 0, 0.22)',
      },
    }),
  },
  cardDark: {
    borderColor: 'rgba(0, 168, 89, 0.26)',
  },
  cardLight: {
    borderColor: 'rgba(0, 135, 78, 0.16)',
    ...Platform.select({
      ios: {
        shadowOpacity: 0.07,
      },
      android: {
        elevation: 2,
      },
      web: {
        boxShadow: '0 4px 14px rgba(0, 40, 20, 0.07)',
      },
    }),
  },
  cardSmall: {
    paddingVertical: 10,
    paddingHorizontal: 11,
    paddingLeft: 14,
    gap: 9,
  },
  leftBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  contentCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  priorityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    borderWidth: 1,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  priorityText: {
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  unreadPill: {
    backgroundColor: 'rgba(0, 168, 89, 0.16)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
  },
  unreadPillLight: {
    backgroundColor: 'rgba(0, 135, 78, 0.1)',
  },
  unreadText: {
    color: '#6EE7B7',
    fontSize: 9.5,
    fontWeight: '800',
  },
  unreadTextLight: {
    color: '#00874E',
  },
  timeText: {
    color: '#7E9689',
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 'auto',
  },
  timeTextLight: {
    color: '#64748B',
  },
  title: {
    color: '#F4FAF6',
    fontSize: 13.5,
    fontWeight: '800',
    letterSpacing: 0.1,
  },
  titleLight: {
    color: '#0F1F16',
  },
  subtitle: {
    color: '#9FB3A7',
    fontSize: 11.5,
    fontWeight: '600',
  },
  subtitleLight: {
    color: '#475569',
  },
  rightCol: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 6,
    flexShrink: 0,
  },
  chevronBox: {
    width: 28,
    height: 28,
    borderRadius: 9,
    backgroundColor: 'rgba(0, 168, 89, 0.14)',
    borderWidth: 1,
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
    gap: 4,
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
