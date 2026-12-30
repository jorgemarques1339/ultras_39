import React, { useEffect, useRef, memo } from 'react';
import { View, Text, Pressable, StyleSheet, Platform, Animated } from 'react-native';
import { Lock } from 'lucide-react-native';
import ClubBadge from './ClubBadge';
import { GROUP_EVENTS } from './EventosModal';
import {
  GlassEventsIcon,
  GlassTrophyIcon,
  GlassMagazineIcon,
  GlassChantsIcon,
} from './QuickShortcutsIcons';
import { triggerHaptic } from '../utils/haptics';
import { RETRO_FONTS } from '../theme/colors';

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
  const isGaleriaUnlocked = Boolean(onOpenGaleria);
  const isEventosUnlocked = Boolean(onOpenEventos);
  const nextEvent = GROUP_EVENTS[0] || null;
  const hasActiveEvent = Boolean(isEventosUnlocked && nextEvent);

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
          toValue: 1.025,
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
      <View style={styles.grid}>
        <View style={styles.row}>
          {isEventosUnlocked ? (
            <Animated.View style={[{ flex: 1, minWidth: 0 }, hasActiveEvent && { transform: [{ scale: eventPulseScale }] }]}>
              <Pressable
                style={({ pressed, hovered }) => [
                  styles.card,
                  styles.cardCentered,
                  isSmallScreen && styles.cardCenteredSmall,
                  { width: '100%' },
                  !isDark && styles.cardLight,
                  (hovered || pressed) && styles.cardHoverOrPressed,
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
                    hasActiveEvent && { transform: [{ rotate: eventIconRotate }] },
                  ]}
                >
                  <GlassEventsIcon size={34} isDark={isDark} />
                </Animated.View>
                <View style={styles.textColCentered}>
                  <Text
                    style={[styles.title, styles.titleCentered, !isDark && styles.textDark]}
                    numberOfLines={1}
                    maxFontSizeMultiplier={1.2}
                  >
                    Eventos
                  </Text>
                </View>
                {hasActiveEvent && (
                  <View style={styles.eventLivePill}>
                    <Animated.View style={[styles.eventLiveDot, { opacity: eventDotOpacity }]} />
                    <Text style={styles.eventLiveText}>NOVO</Text>
                  </View>
                )}
              </Pressable>
            </Animated.View>
          ) : (
            <View
              style={[
                styles.card,
                styles.cardCentered,
                styles.cardLocked,
                isSmallScreen && styles.cardCenteredSmall,
                !isDark && styles.cardLight,
              ]}
              accessibilityState={{ disabled: true }}
              accessibilityLabel={
                isLoggedIn
                  ? 'Eventos Grupo 39 (Em desenvolvimento)'
                  : 'Eventos Grupo 39 (Requer Login)'
              }
            >
              <View style={styles.cardIconBox}>
                <GlassEventsIcon size={34} isDark={isDark} />
              </View>
              <View style={styles.textColCentered}>
                <Text style={[styles.title, styles.titleCentered, !isDark && styles.textDark]} numberOfLines={1}>
                  Eventos
                </Text>
              </View>
              <View style={[styles.lockBadge, !isDark && styles.lockBadgeLight]}>
                <Lock size={9} color={isDark ? '#8DA397' : '#5A6E63'} />
              </View>
            </View>
          )}

          <Pressable
            style={({ pressed, hovered }) => [
              styles.card,
              styles.cardCentered,
              isSmallScreen && styles.cardCenteredSmall,
              { minWidth: 0 },
              !isDark && styles.cardLight,
              (hovered || pressed) && styles.cardHoverOrPressed,
            ]}
            onPress={() => {
              triggerHaptic('light');
              onOpenTabela && onOpenTabela();
            }}
            accessibilityRole="button"
            accessibilityLabel="Abrir Tabela Classificativa da Liga Portugal Betclic"
            accessibilityHint="Mostra a classificação atualizada da Liga"
          >
            <View style={styles.cardIconBox}>
              <GlassTrophyIcon size={34} isDark={isDark} />
            </View>
            <View style={styles.textColCentered}>
              <Text
                style={[styles.title, styles.titleCentered, !isDark && styles.textDark]}
                numberOfLines={1}
                maxFontSizeMultiplier={1.2}
              >
                Tabela
              </Text>
            </View>
          </Pressable>
        </View>

        <View style={styles.row}>
          {isGaleriaUnlocked ? (
            <Pressable
              style={({ pressed, hovered }) => [
                styles.card,
                styles.cardCentered,
                isSmallScreen && styles.cardCenteredSmall,
                styles.cardFlex,
                !isDark && styles.cardLight,
                (hovered || pressed) && styles.cardHoverOrPressed,
              ]}
              onPress={() => {
                triggerHaptic('light');
                onOpenGaleria();
              }}
              accessibilityRole="button"
              accessibilityLabel="Abrir Magazine Grupo 39"
            >
              <View style={styles.cardIconBox}>
                <GlassMagazineIcon size={34} isDark={isDark} />
              </View>
              <View style={styles.textColCentered}>
                <Text
                  style={[styles.title, styles.titleCentered, !isDark && styles.textDark]}
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.2}
                >
                  Magazine
                </Text>
              </View>
            </Pressable>
          ) : (
            <View
              style={[
                styles.card,
                styles.cardCentered,
                styles.cardLocked,
                styles.cardFlex,
                isSmallScreen && styles.cardCenteredSmall,
                !isDark && styles.cardLight,
              ]}
              accessibilityState={{ disabled: true }}
              accessibilityLabel={
                isLoggedIn
                  ? 'Magazine Grupo 39 (Em construção)'
                  : 'Magazine Grupo 39 (Requer Login)'
              }
            >
              <View style={styles.cardIconBox}>
                <GlassMagazineIcon size={34} isDark={isDark} />
              </View>
              <View style={styles.textColCentered}>
                <Text
                  style={[styles.title, styles.titleCentered, !isDark && styles.textDark]}
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.2}
                >
                  Magazine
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
              style={({ pressed, hovered }) => [
                styles.card,
                styles.cardCentered,
                isSmallScreen && styles.cardCenteredSmall,
                styles.cardFlex,
                !isDark && styles.cardLight,
                (hovered || pressed) && styles.cardHoverOrPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Abrir Cânticos Grupo 39"
            >
              <View style={styles.cardIconBox}>
                <GlassChantsIcon size={34} isDark={isDark} />
              </View>
              <View style={styles.textColCentered}>
                <Text
                  style={[styles.title, styles.titleCentered, !isDark && styles.textDark]}
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.2}
                >
                  Cânticos
                </Text>
              </View>
            </Pressable>
          ) : (
            <View
              style={[
                styles.card,
                styles.cardCentered,
                styles.cardLocked,
                styles.cardFlex,
                isSmallScreen && styles.cardCenteredSmall,
                !isDark && styles.cardLight,
              ]}
              accessibilityState={{ disabled: true }}
              accessibilityLabel="Cânticos Grupo 39 (Em breve)"
            >
              <View style={styles.cardIconBox}>
                <GlassChantsIcon size={34} isDark={isDark} />
              </View>
              <View style={styles.textColCentered}>
                <Text
                  style={[styles.title, styles.titleCentered, !isDark && styles.textDark]}
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.2}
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
            style={({ pressed, hovered }) => [
              styles.card,
              styles.cardCentered,
              styles.cardWide,
              isSmallScreen && styles.cardCenteredSmall,
              !isDark && styles.cardLight,
              (hovered || pressed) && styles.cardHoverOrPressed,
            ]}
            onPress={() => {
              triggerHaptic('light');
              onOpenPlantel && onOpenPlantel();
            }}
            accessibilityRole="button"
            accessibilityLabel="Abrir Rio-Ave"
            accessibilityHint="Mostra o plantel, os top, estatísticas e equipa técnica"
          >
            <View style={styles.cardIconBox}>
              <ClubBadge name="Rio Ave FC" size="md" showContainer={false} />
            </View>
            <View style={styles.textColCentered}>
              <Text
                style={[styles.title, styles.titleCentered, !isDark && styles.textDark]}
                numberOfLines={1}
                maxFontSizeMultiplier={1.2}
              >
                Rio-Ave
              </Text>
            </View>
          </Pressable>
        </View>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    width: '100%',
    marginTop: 82,
    marginBottom: 0,
  },
  sectionSmall: {
    marginTop: 56,
  },
  grid: {
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  cardFlex: {
    flex: 1,
    minWidth: 0,
  },
  card: {
    flex: 1,
    backgroundColor: 'rgba(12, 20, 16, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 14,
    ...Platform.select({
      web: {
        backgroundColor: 'transparent',
        backgroundImage: 'linear-gradient(180deg, rgba(16, 185, 129, 0.14) 0%, rgba(12, 20, 16, 0.65) 100%)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.12), inset 0 8px 20px rgba(16, 185, 129, 0.08), 0 4px 12px rgba(0, 0, 0, 0.4)',
        transition: 'border-color 160ms ease, box-shadow 160ms ease, transform 140ms ease',
        cursor: 'pointer',
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 4,
      },
    }),
  },
  cardLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    borderColor: 'rgba(16, 185, 129, 0.35)',
    ...Platform.select({
      web: {
        backgroundColor: 'transparent',
        backgroundImage: 'linear-gradient(180deg, rgba(16, 185, 129, 0.10) 0%, rgba(255, 255, 255, 0.78) 100%)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.9), inset 0 8px 20px rgba(16, 185, 129, 0.06), 0 4px 12px rgba(15, 31, 22, 0.08)',
      },
    }),
  },
  cardHoverOrPressed: {
    borderColor: 'rgba(16, 185, 129, 0.68)',
    transform: [{ scale: 0.985 }],
    ...Platform.select({
      web: {
        boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.18), inset 0 8px 24px rgba(16, 185, 129, 0.14), 0 0 18px rgba(16, 185, 129, 0.25)',
      },
    }),
  },
  cardCentered: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    minHeight: 82,
    paddingVertical: 11,
    paddingHorizontal: 10,
  },
  cardCenteredSmall: {
    minHeight: 74,
    paddingVertical: 9,
    gap: 2,
  },
  cardWide: {
    minHeight: 76,
    paddingVertical: 11,
  },
  cardLocked: {
    opacity: 0.72,
  },
  cardIconBox: {
    width: 42,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  textColCentered: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: '#FFFFFF',
    fontFamily: RETRO_FONTS.sans,
    fontSize: 12.5,
    lineHeight: 16,
    fontWeight: '600',
    letterSpacing: 0.2,
    textTransform: 'uppercase',
  },
  titleCentered: {
    textAlign: 'center',
  },
  textDark: {
    color: '#0E1712',
  },
  eventLivePill: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: '#10B981',
  },
  eventLiveDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#05120B',
  },
  eventLiveText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#05120B',
    fontSize: 8.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  lockBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockBadgeLight: {
    backgroundColor: 'rgba(0, 135, 81, 0.1)',
  },
});

export default memo(QuickShortcutsSection);
