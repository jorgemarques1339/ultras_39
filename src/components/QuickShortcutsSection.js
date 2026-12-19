import React, { useEffect, useRef, memo } from 'react';
import { View, Text, Pressable, StyleSheet, Platform, Image, Animated, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Lock } from 'lucide-react-native';
import ClubBadge from './ClubBadge';
import { GROUP_EVENTS } from './EventosModal';
import {
  RioAveTrophyIcon,
  RioAveGalleryIcon,
  RioAveEventsIcon,
} from './QuickShortcutsIcons';
import { triggerHaptic } from '../utils/haptics';

function QuickShortcutsSection({
  isDark = true,
  isSmallScreen = false,
  isLoggedIn = false,
  onOpenPlantel,
  onOpenTabela,
  onOpenGaleria,
  onOpenChants,
  onOpenEventos,
  children,
}) {
  const { width } = useWindowDimensions();
  const isNarrowPhone = width < 380;
  const isGaleriaUnlocked = Boolean(onOpenGaleria);
  const isEventosUnlocked = Boolean(onOpenEventos);
  const nextEvent = GROUP_EVENTS[0] || null;
  const hasActiveEvent = Boolean(isEventosUnlocked && nextEvent);
  const lockedSubtext = isLoggedIn ? 'Em breve' : 'Requer Login';

  const eventPulseScale = useRef(new Animated.Value(1)).current;
  const eventDotOpacity = useRef(new Animated.Value(1)).current;
  const eventIconTilt = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!hasActiveEvent) {
      eventPulseScale.setValue(1);
      eventDotOpacity.setValue(1);
      eventIconTilt.setValue(0);
      return undefined;
    }
    const useNative = Platform.OS !== 'web';
    const scaleLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(eventPulseScale, {
          toValue: 1.032,
          duration: 950,
          useNativeDriver: useNative,
        }),
        Animated.timing(eventPulseScale, {
          toValue: 1,
          duration: 950,
          useNativeDriver: useNative,
        }),
      ])
    );
    const dotLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(eventDotOpacity, {
          toValue: 0.25,
          duration: 650,
          useNativeDriver: useNative,
        }),
        Animated.timing(eventDotOpacity, {
          toValue: 1,
          duration: 650,
          useNativeDriver: useNative,
        }),
      ])
    );
    const tiltLoop = Animated.loop(
      Animated.sequence([
        Animated.delay(1400),
        Animated.timing(eventIconTilt, { toValue: -1, duration: 130, useNativeDriver: useNative }),
        Animated.timing(eventIconTilt, { toValue: 1, duration: 200, useNativeDriver: useNative }),
        Animated.timing(eventIconTilt, { toValue: -0.6, duration: 160, useNativeDriver: useNative }),
        Animated.timing(eventIconTilt, { toValue: 0, duration: 160, useNativeDriver: useNative }),
      ])
    );
    scaleLoop.start();
    dotLoop.start();
    tiltLoop.start();
    return () => {
      scaleLoop.stop();
      dotLoop.stop();
      tiltLoop.stop();
    };
  }, [hasActiveEvent, eventPulseScale, eventDotOpacity, eventIconTilt]);

  const eventIconRotate = eventIconTilt.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-8deg', '0deg', '8deg'],
  });
  return (
    <View style={[styles.section, isSmallScreen && styles.sectionSmall]}>
      <LinearGradient
        colors={
          isDark
            ? ['rgba(18, 36, 25, 0.92)', 'rgba(10, 18, 13, 0.96)']
            : ['#EBF5EF', '#F6FBF8']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.panel,
          isDark ? styles.panelDark : styles.panelLight,
          isSmallScreen && styles.panelSmall,
        ]}
      >
        <View style={styles.grid}>
        <View style={styles.row}>
          {isEventosUnlocked ? (
            <Animated.View style={[{ flex: 1 }, hasActiveEvent && { transform: [{ scale: eventPulseScale }] }]}>
              <Pressable
                style={({ pressed }) => [
                  styles.card,
                  hasActiveEvent && (isDark ? styles.cardEventActiveDark : styles.cardEventActiveLight),
                  isSmallScreen && styles.cardSmall,
                  !isDark && styles.cardLight,
                  pressed && styles.cardPressed,
                ]}
                onPress={() => {
                  triggerHaptic('light');
                  onOpenEventos();
                }}
                accessibilityRole="button"
                accessibilityLabel="Abrir Eventos Grupo 39"
              >
                <Animated.View
                  style={[
                    styles.cardIconBox,
                    !isDark && styles.cardIconBoxLight,
                    hasActiveEvent && { transform: [{ rotate: eventIconRotate }] },
                  ]}
                >
                  <RioAveEventsIcon size={30} />
                </Animated.View>
                <View style={styles.textCol}>
                  <Text
                    style={[styles.title, !isDark && styles.textDark]}
                    numberOfLines={1}
                    maxFontSizeMultiplier={1.25}
                  >
                    Eventos
                  </Text>
                  <Text
                    style={[styles.sub, !isDark && styles.subLight]}
                    numberOfLines={1}
                    maxFontSizeMultiplier={1.2}
                  >
                    {nextEvent
                      ? `${nextEvent.day} ${nextEvent.month} · ${nextEvent.shortLocation || nextEvent.location || nextEvent.title}`
                      : 'Sem eventos'}
                  </Text>
                </View>
                {hasActiveEvent && (
                  <View style={[styles.eventLivePill, !isDark && styles.eventLivePillLight]}>
                    <Animated.View style={[styles.eventLiveDot, { opacity: eventDotOpacity }]} />
                    <Text style={[styles.eventLiveText, !isDark && styles.eventLiveTextLight]}>
                      NOVO
                    </Text>
                  </View>
                )}
              </Pressable>
            </Animated.View>
          ) : (
            <View
              style={[
                styles.card,
                styles.cardLocked,
                isSmallScreen && styles.cardSmall,
                !isDark && styles.cardLight,
              ]}
              accessibilityState={{ disabled: true }}
              accessibilityLabel={
                isLoggedIn
                  ? 'Eventos Grupo 39 (Em desenvolvimento)'
                  : 'Eventos Grupo 39 (Requer Login)'
              }
            >
              <View style={[styles.cardIconBox, !isDark && styles.cardIconBoxLight]}>
                <RioAveEventsIcon size={30} />
              </View>
              <View style={styles.textCol}>
                <Text style={[styles.title, !isDark && styles.textDark]} numberOfLines={1}>
                  Eventos
                </Text>
                <Text style={[styles.sub, !isDark && styles.subLight]} numberOfLines={1}>
                  {lockedSubtext}
                </Text>
              </View>
              <View style={[styles.lockBadge, !isDark && styles.lockBadgeLight]}>
                <Lock size={9} color={isDark ? '#8DA397' : '#5A6E63'} />
              </View>
            </View>
          )}

          <Pressable
            style={({ pressed }) => [
              styles.card,
              isSmallScreen && styles.cardSmall,
              !isDark && styles.cardLight,
              pressed && styles.cardPressed,
            ]}
            onPress={() => {
              triggerHaptic('light');
              onOpenTabela && onOpenTabela();
            }}
            accessibilityRole="button"
            accessibilityLabel="Abrir Tabela Classificativa da Liga Portugal Betclic"
            accessibilityHint="Mostra a classificação atualizada da Liga"
          >
            <View style={[styles.cardIconBox, !isDark && styles.cardIconBoxLight]}>
              <RioAveTrophyIcon size={32} />
            </View>
            <View style={styles.textCol}>
              <Text
                style={[styles.title, !isDark && styles.textDark]}
                numberOfLines={1}
                maxFontSizeMultiplier={1.25}
              >
                Tabela
              </Text>
              <Text
                style={[styles.sub, !isDark && styles.subLight]}
                numberOfLines={1}
                maxFontSizeMultiplier={1.2}
              >
                Liga Betclic
              </Text>
            </View>
          </Pressable>
        </View>

        <View style={styles.row}>
          {isGaleriaUnlocked ? (
            <Pressable
              style={({ pressed }) => [
                styles.card,
                styles.cardCompact,
                styles.cardGaleriaShrink,
                isSmallScreen && styles.cardCompactSmall,
                !isDark && styles.cardLight,
                pressed && styles.cardPressed,
              ]}
              onPress={() => {
                triggerHaptic('light');
                onOpenGaleria();
              }}
              accessibilityRole="button"
              accessibilityLabel="Abrir Galeria Grupo 39"
            >
              <View style={[styles.cardIconBox, styles.cardIconBoxCompact, !isDark && styles.cardIconBoxLight]}>
                <RioAveGalleryIcon size={28} />
              </View>
              <View style={styles.textCol}>
                <Text
                  style={[styles.title, styles.titleCompact, !isDark && styles.textDark]}
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.25}
                >
                  Galeria
                </Text>
              </View>
            </Pressable>
          ) : (
            <View
              style={[
                styles.card,
                styles.cardCompact,
                styles.cardLocked,
                isSmallScreen && styles.cardCompactSmall,
                !isDark && styles.cardLight,
              ]}
              accessibilityState={{ disabled: true }}
              accessibilityLabel={
                isLoggedIn
                  ? 'Galeria Grupo 39 (Em desenvolvimento)'
                  : 'Galeria Grupo 39 (Requer Login)'
              }
            >
              <View style={[styles.cardIconBox, styles.cardIconBoxCompact, !isDark && styles.cardIconBoxLight]}>
                <RioAveGalleryIcon size={28} />
              </View>
              <View style={styles.textCol}>
                <Text
                  style={[styles.title, styles.titleCompact, !isDark && styles.textDark]}
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.25}
                >
                  Galeria
                </Text>
                <Text
                  style={[
                    styles.sub,
                    styles.subCompact,
                    !isDark && styles.subLight,
                    !isLoggedIn && (isDark ? styles.subRequireLogin : styles.subRequireLoginLight),
                  ]}
                  numberOfLines={2}
                  maxFontSizeMultiplier={1.2}
                >
                  {lockedSubtext}
                </Text>
              </View>
              <View style={[styles.lockBadge, !isDark && styles.lockBadgeLight]}>
                <Lock size={9} color={isDark ? '#8DA397' : '#5A6E63'} />
              </View>
            </View>
          )}

          {onOpenChants ? (
            <Pressable
              onPress={() => {
                triggerHaptic('light');
                onOpenChants();
              }}
              style={({ pressed }) => [
                styles.card,
                styles.cardCompact,
                styles.cardCanticosAsym,
                isSmallScreen && styles.cardCompactSmall,
                !isDark && styles.cardLight,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Abrir Cânticos Grupo 39"
            >
              <View style={[styles.cardIconBox, styles.cardIconBoxCompact, !isDark && styles.cardIconBoxLight]}>
                <Image
                  source={require('../../assets/logo_39.png')}
                  style={{ width: 28, height: 28 }}
                  resizeMode="contain"
                />
              </View>
              <View style={styles.textCol}>
                <Text
                  style={[styles.title, styles.titleCompact, !isDark && styles.textDark]}
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.25}
                >
                  Cânticos
                </Text>
                <Text
                  style={[styles.sub, styles.subCompact, !isDark && styles.subLight]}
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.2}
                >
                  Bancada G39
                </Text>
              </View>
            </Pressable>
          ) : (
            <View
              style={[
                styles.card,
                styles.cardCompact,
                styles.cardLocked,
                styles.cardCanticosAsym,
                isSmallScreen && styles.cardCompactSmall,
                !isDark && styles.cardLight,
              ]}
              accessibilityState={{ disabled: true }}
              accessibilityLabel="Cânticos Grupo 39 (Em breve)"
            >
              <View style={[styles.cardIconBox, styles.cardIconBoxCompact, !isDark && styles.cardIconBoxLight]}>
                <Image
                  source={require('../../assets/logo_39.png')}
                  style={{ width: 28, height: 28 }}
                  resizeMode="contain"
                />
              </View>
              <View style={styles.textCol}>
                <Text
                  style={[styles.title, styles.titleCompact, !isDark && styles.textDark]}
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.25}
                >
                  Cânticos
                </Text>
              </View>
              <View style={[styles.lockBadge, !isDark && styles.lockBadgeLight]}>
                <Lock size={9} color={isDark ? '#8DA397' : '#5A6E63'} />
              </View>
            </View>
          )}
        </View>

        <View style={styles.row}>
          <Pressable
            style={({ pressed }) => [
              styles.card,
              styles.cardCompact,
              isSmallScreen && styles.cardCompactSmall,
              !isDark && styles.cardLight,
              pressed && styles.cardPressed,
            ]}
            onPress={() => {
              triggerHaptic('light');
              onOpenPlantel && onOpenPlantel();
            }}
            accessibilityRole="button"
            accessibilityLabel="Abrir Rio-Ave"
            accessibilityHint="Mostra o plantel, os top, estatísticas e equipa técnica"
          >
            <View style={[styles.cardIconBox, styles.cardIconBoxCompact, !isDark && styles.cardIconBoxLight, { width: 48, height: 48, borderRadius: 14, marginLeft: isNarrowPhone ? 8 : 16 }]}>
              <ClubBadge name="Rio Ave FC" size="md" showContainer={false} />
            </View>
            <View style={[styles.textCol, { alignItems: 'center', paddingRight: isNarrowPhone ? 24 : 36 }]}>
              <Text
                style={[
                  styles.title,
                  styles.titleCompact,
                  !isDark && styles.textDark,
                  { textAlign: 'center' },
                ]}
                numberOfLines={1}
                maxFontSizeMultiplier={1.25}
              >
                Rio-Ave
              </Text>
              <Text
                style={[styles.sub, styles.subCompact, !isDark && styles.subLight, { textAlign: 'center' }]}
                numberOfLines={1}
                maxFontSizeMultiplier={1.2}
              >
                Plantel · Os Top · Estatísticas · Equipa Técnica
              </Text>
            </View>
          </Pressable>
        </View>
        {children}
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    width: '100%',
    marginTop: 18,
    marginBottom: 0,
  },
  sectionSmall: {
    marginTop: 14,
  },
  panel: {
    width: '100%',
    borderRadius: 20,
    padding: 12,
    borderWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#00A859',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.14,
        shadowRadius: 16,
      },
      android: {
        elevation: 4,
      },
      web: {
        boxShadow: '0 8px 24px rgba(0, 168, 89, 0.12)',
      },
    }),
  },
  panelDark: {
    borderColor: 'rgba(0, 168, 89, 0.28)',
  },
  panelLight: {
    borderColor: 'rgba(0, 135, 78, 0.16)',
    ...Platform.select({
      ios: {
        shadowColor: '#003D1F',
        shadowOpacity: 0.08,
      },
      android: {
        elevation: 2,
      },
      web: {
        boxShadow: '0 6px 18px rgba(0, 61, 31, 0.07)',
      },
    }),
  },
  panelSmall: {
    padding: 10,
    borderRadius: 18,
  },
  grid: {
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  eventCardWrap: {
    flex: 1,
    minWidth: 0,
  },
  cardGaleriaShrink: {
    flex: 1,
    minWidth: 0,
  },
  cardCanticosAsym: {
    flex: 1,
    minWidth: 0,
  },
  cardEventActiveDark: {
    borderColor: '#00E676',
    borderWidth: 1.6,
  },
  cardEventActiveLight: {
    borderColor: '#00874E',
    borderWidth: 1.6,
  },
  eventLivePill: {
    position: 'absolute',
    top: 7,
    right: 7,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(0, 168, 89, 0.22)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.48)',
  },
  eventLivePillLight: {
    backgroundColor: 'rgba(0, 135, 78, 0.12)',
    borderColor: 'rgba(0, 135, 78, 0.35)',
  },
  eventLiveDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#00E676',
  },
  eventLiveText: {
    color: '#6EE7B7',
    fontSize: 8.5,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  eventLiveTextLight: {
    color: '#00874E',
  },
  card: {
    flex: 1,
    minHeight: 78,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 10,
    backgroundColor: '#000000',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.42)',
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 12,
    opacity: 1,
    ...Platform.select({
      web: {
        boxShadow: '0 12px 28px rgba(0, 0, 0, 0.48), 0 0 16px rgba(0, 230, 118, 0.16)',
        transition: 'transform 140ms ease, opacity 140ms ease',
        cursor: 'pointer',
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.42,
        shadowRadius: 14,
        elevation: 8,
      },
    }),
  },
  cardSmall: {
    minHeight: 70,
    paddingHorizontal: 10,
    paddingVertical: 10,
    gap: 8,
  },
  cardCompact: {
    minHeight: 78,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 10,
  },
  cardCompactSmall: {
    minHeight: 70,
    paddingHorizontal: 10,
    paddingVertical: 10,
    gap: 8,
  },
  cardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(0, 135, 78, 0.30)',
    opacity: 1,
    ...Platform.select({
      web: {
        boxShadow: '0 10px 26px rgba(10, 45, 28, 0.14), 0 2px 10px rgba(0, 135, 78, 0.12)',
      },
      default: {
        shadowColor: '#0A2D1C',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.16,
        shadowRadius: 14,
        elevation: 6,
      },
    }),
  },
  cardPressed: {
    transform: [{ scale: 0.965 }],
    opacity: 0.86,
  },
  cardLocked: {
    opacity: 1,
  },
  cardIconBox: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: 'rgba(0, 179, 104, 0.24)',
    borderWidth: 1.4,
    borderColor: 'rgba(0, 230, 118, 0.58)',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 14px rgba(0, 230, 118, 0.24)',
      },
      default: {
        shadowColor: '#00E676',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 4,
      },
    }),
  },
  cardIconBoxCompact: {
    width: 40,
    height: 40,
    borderRadius: 13,
  },
  cardIconBoxLight: {
    backgroundColor: '#DFF4E8',
    borderColor: 'rgba(0, 135, 81, 0.42)',
  },
  textCol: {
    flex: 1,
    minWidth: 0,
    alignItems: 'flex-start',
  },
  title: {
    color: '#FFFFFF',
    fontFamily: Platform.select({
      web: "'Inter', 'Roboto', system-ui, -apple-system, sans-serif",
      default: 'System',
    }),
    fontSize: 13.5,
    lineHeight: 17,
    fontWeight: '800',
    letterSpacing: 0,
  },
  titleCompact: {
    fontSize: 13.5,
    lineHeight: 17,
  },
  textDark: {
    color: '#0E1712',
  },
  sub: {
    color: '#C2D6CB',
    fontFamily: Platform.select({
      web: "'Inter', 'Roboto', system-ui, -apple-system, sans-serif",
      default: 'System',
    }),
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
  },
  subCompact: {
    fontSize: 11,
    lineHeight: 14,
  },
  subLight: {
    color: '#5A6E63',
  },
  subRequireLogin: {
    color: '#FACC15',
    fontWeight: '800',
  },
  subRequireLoginLight: {
    color: '#CA8A04',
    fontWeight: '800',
  },
  lockBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockBadgeLight: {
    backgroundColor: 'rgba(0, 135, 78, 0.08)',
    borderColor: 'rgba(0, 135, 78, 0.2)',
  },
});

export default memo(QuickShortcutsSection);
