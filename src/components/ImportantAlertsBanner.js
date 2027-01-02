import React, { useEffect, useMemo, useRef, useState, useCallback, memo } from 'react';
import {
  View,
  Text,
  Pressable,
  Animated,
  Easing,
  StyleSheet,
  Platform,
  useWindowDimensions,
} from 'react-native';
import {
  Megaphone,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ChevronRight,
} from 'lucide-react-native';
import { useAlerts } from '../context/AlertsContext';
import { useAppSettings } from '../context/AppSettingsContext';
import { triggerHaptic } from '../utils/haptics';
import { COLORS, RETRO_FONTS } from '../theme/colors';
import LiquidGlassSurface from './LiquidGlassSurface';

const USE_NATIVE_DRIVER = Platform.OS !== 'web';
const CARD_HEIGHT = 64;
const CARD_GAP = 8;

function isAlertUrgent(alert) {
  return (
    String(alert?.priority || '').toLowerCase() === 'urgent' ||
    String(alert?.category || '').toLowerCase() === 'urgente' ||
    String(alert?.badge || '').toLowerCase() === 'urgente'
  );
}

const ToastItem = memo(function ToastItem({
  alert,
  displayIndex,
  originalIndex,
  totalVisible,
  expanded,
  isDark,
  isCompactPhone,
  pulseAnim,
  onPressCard,
  onToggleExpand,
}) {
  const urgent = isAlertUrgent(alert);
  const tag = String(alert?.badge || alert?.category || (urgent ? 'URGENTE' : 'ALERTA')).toUpperCase();
  const title = alert?.bannerTitle || alert?.title || 'Aviso importante do Grupo 39';
  const subtitle = alert?.summary || alert?.message || alert?.description || 'Toca para ver detalhes';
  const isFront = displayIndex === 0;
  const hasMore = totalVisible > 1;

  const targetY = expanded
    ? originalIndex * (CARD_HEIGHT + CARD_GAP)
    : displayIndex * 9;
  const targetScale = expanded ? 1 : 1 - displayIndex * 0.048;

  const posY = useRef(new Animated.Value(targetY)).current;
  const posScale = useRef(new Animated.Value(targetScale)).current;
  const posRotate = useRef(new Animated.Value(0)).current;
  const prevDisplayRef = useRef(displayIndex);
  const hasMountedRef = useRef(false);
  const [vaultPhase, setVaultPhase] = useState(false);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      prevDisplayRef.current = displayIndex;
      posY.setValue(targetY);
      posScale.setValue(targetScale);
      posRotate.setValue(0);
      return;
    }

    const wasFront = prevDisplayRef.current === 0;
    prevDisplayRef.current = displayIndex;

    // A carta que estava à frente salta em arco por cima e aterrissa atrás (sem pausa nem snap)
    if (!expanded && totalVisible > 1 && wasFront && displayIndex === totalVisible - 1) {
      setVaultPhase(true);
      posY.stopAnimation();
      posScale.stopAnimation();
      posRotate.stopAnimation();

      Animated.sequence([
        Animated.parallel([
          Animated.timing(posY, {
            toValue: -26,
            duration: 200,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(posScale, {
            toValue: 1.035,
            duration: 200,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(posRotate, {
            toValue: -1,
            duration: 200,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
        ]),
        Animated.parallel([
          Animated.timing(posY, {
            toValue: targetY,
            duration: 220,
            easing: Easing.in(Easing.cubic),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(posScale, {
            toValue: targetScale,
            duration: 220,
            easing: Easing.in(Easing.cubic),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(posRotate, {
            toValue: 0,
            duration: 220,
            easing: Easing.in(Easing.cubic),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
        ]),
      ]).start();

      // Troca de camada exatamente no pico do salto para descer naturalmente atrás
      const apexTimer = setTimeout(() => {
        setVaultPhase(false);
      }, 200);
      return () => clearTimeout(apexTimer);
    }

    setVaultPhase(false);
    Animated.parallel([
      Animated.timing(posY, {
        toValue: targetY,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(posScale, {
        toValue: targetScale,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(posRotate, {
        toValue: 0,
        duration: 200,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
    return undefined;
  }, [displayIndex, expanded, totalVisible, targetY, targetScale, posY, posScale, posRotate]);

  const rotate = posRotate.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-1.8deg', '0deg', '1.8deg'],
  });

  const zIndex = expanded
    ? totalVisible - originalIndex
    : vaultPhase
      ? totalVisible + 5
      : totalVisible - displayIndex;

  const handlePress = () => {
    triggerHaptic('light');
    if (isFront && hasMore && !expanded) {
      onToggleExpand();
      return;
    }
    onPressCard(alert);
  };

  return (
    <Animated.View
      renderToHardwareTextureAndroid
      style={[
        styles.toastPositioner,
        {
          zIndex,
          opacity: 1,
          transform: [{ translateY: posY }, { scale: posScale }, { rotate }],
        },
      ]}
    >
      <LiquidGlassSurface
        isDark={isDark}
        variant={urgent ? 'urgent' : 'toast'}
        borderRadius={isCompactPhone ? 14 : 16}
        style={[
          styles.toastCard,
          isCompactPhone && styles.toastCardCompact,
        ]}
      >
        {/* Acento lateral */}
        <View
          style={[
            styles.accentBar,
            urgent ? styles.accentBarUrgent : styles.accentBarDefault,
          ]}
        />

        {/* Área principal clicável (sem aninhar <button> dentro de <button> na web) */}
        <Pressable
          onPress={handlePress}
          style={({ pressed }) => [
            styles.toastMainPress,
            pressed && styles.toastPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={`${tag}: ${title}`}
        >
          {/* Ícone */}
          <View
            style={[
              styles.iconBox,
              !isDark && styles.iconBoxLight,
              urgent && styles.iconBoxUrgent,
            ]}
          >
            {urgent ? (
              <Animated.View style={{ opacity: pulseAnim }}>
                <AlertTriangle
                  size={16}
                  color={isDark ? '#FF6B6B' : '#DC2626'}
                  strokeWidth={2.3}
                />
              </Animated.View>
            ) : (
              <Megaphone
                size={15}
                color={isDark ? '#00E676' : '#008751'}
                strokeWidth={2.2}
              />
            )}
          </View>

          {/* Conteúdo */}
          <View style={styles.textCol}>
            <View style={styles.metaRow}>
              <View
                style={[
                  styles.tagPill,
                  !isDark && styles.tagPillLight,
                  urgent && styles.tagPillUrgent,
                ]}
              >
                <Text
                  style={[
                    styles.tagText,
                    !isDark && styles.tagTextLight,
                    urgent && styles.tagTextUrgent,
                  ]}
                  allowFontScaling={false}
                >
                  {tag}
                </Text>
              </View>
              {isFront && hasMore && !expanded && (
                <Text
                  style={[
                    styles.stackCountText,
                    !isDark && styles.stackCountTextLight,
                  ]}
                  allowFontScaling={false}
                >
                  +{totalVisible - 1} {totalVisible - 1 === 1 ? 'alerta' : 'alertas'}
                </Text>
              )}
            </View>
            <Text
              style={[
                styles.titleText,
                isCompactPhone && styles.titleTextCompact,
                !isDark && styles.titleTextLight,
              ]}
              numberOfLines={1}
              maxFontSizeMultiplier={1.1}
            >
              {title}
            </Text>
            {expanded && (
              <Text
                style={[
                  styles.subtitleText,
                  !isDark && styles.subtitleTextLight,
                ]}
                numberOfLines={1}
                maxFontSizeMultiplier={1.1}
              >
                {subtitle}
              </Text>
            )}
          </View>
        </Pressable>

        {/* Indicador direito (irmão do Pressable principal, nunca aninhado) */}
        <View style={styles.rightCol}>
          {isFront && hasMore ? (
            <Pressable
              onPress={() => {
                triggerHaptic('light');
                onToggleExpand();
              }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              style={({ pressed }) => [
                styles.expandBtn,
                !isDark && styles.expandBtnLight,
                pressed && styles.toastPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={expanded ? 'Recolher alertas' : 'Expandir alertas'}
            >
              {expanded ? (
                <ChevronUp size={15} color={isDark ? '#00E676' : '#008751'} strokeWidth={2.4} />
              ) : (
                <ChevronDown size={15} color={isDark ? '#00E676' : '#008751'} strokeWidth={2.4} />
              )}
            </Pressable>
          ) : (
            <Pressable
              onPress={handlePress}
              hitSlop={{ top: 10, bottom: 10, left: 6, right: 6 }}
              style={styles.chevronHit}
              accessibilityRole="button"
              accessibilityLabel="Abrir alerta"
            >
              <ChevronRight
                size={16}
                color={isDark ? 'rgba(242, 239, 230, 0.5)' : 'rgba(15, 31, 22, 0.42)'}
              />
            </Pressable>
          )}
        </View>
      </LiquidGlassSurface>
    </Animated.View>
  );
});

function ImportantAlertsBanner({ isDark = true }) {
  const { width } = useWindowDimensions();
  const isCompactPhone = width < 365;
  const { activeBannerAlerts, openAlertsModal } = useAlerts();
  const { appSettings } = useAppSettings();
  const notificationsEnabled = appSettings?.notifications !== false;

  const visibleAlerts = useMemo(
    () => (activeBannerAlerts || []).slice(0, 3),
    [activeBannerAlerts]
  );

  const hasUrgentAlert = useMemo(
    () => visibleAlerts.some(isAlertUrgent),
    [visibleAlerts]
  );

  const [expanded, setExpanded] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Se voltar a ter 1 ou 0 alertas, recolhe e reseta o índice
  useEffect(() => {
    if (visibleAlerts.length <= 1) {
      if (expanded) setExpanded(false);
      if (activeIndex !== 0) setActiveIndex(0);
    } else if (activeIndex >= visibleAlerts.length) {
      setActiveIndex(0);
    }
  }, [visibleAlerts.length, expanded, activeIndex]);

  // Rotação contínua sem resets: cada cartão anima o seu próprio arco
  useEffect(() => {
    if (!notificationsEnabled || expanded || visibleAlerts.length <= 1) {
      return undefined;
    }

    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % visibleAlerts.length);
    }, 3800);

    return () => clearInterval(interval);
  }, [notificationsEnabled, expanded, visibleAlerts.length]);

  useEffect(() => {
    if (!hasUrgentAlert) {
      pulseAnim.setValue(1);
      return undefined;
    }
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.35,
          duration: 650,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 650,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    );
    pulseLoop.start();
    return () => pulseLoop.stop();
  }, [hasUrgentAlert, pulseAnim]);

  const handleToggleExpand = useCallback(() => {
    setExpanded((prev) => !prev);
  }, []);

  const handlePressCard = useCallback(() => {
    openAlertsModal();
  }, [openAlertsModal]);

  if (!notificationsEnabled || visibleAlerts.length === 0) {
    return null;
  }

  const totalVisible = visibleAlerts.length;
  const stackContainerHeight = expanded
    ? totalVisible * CARD_HEIGHT + (totalVisible - 1) * CARD_GAP
    : CARD_HEIGHT + (totalVisible - 1) * 9;

  return (
    <View style={styles.wrapper}>
      <View
        style={[
          styles.stackStage,
          { height: stackContainerHeight },
        ]}
      >
        {visibleAlerts.map((alert, originalIndex) => {
          const displayIndex = (originalIndex - activeIndex + totalVisible) % totalVisible;
          return (
            <ToastItem
              key={alert?.id || `${originalIndex}-${alert?.title || 'alert'}`}
              alert={alert}
              displayIndex={displayIndex}
              originalIndex={originalIndex}
              totalVisible={totalVisible}
              expanded={expanded}
              isDark={isDark}
              isCompactPhone={isCompactPhone}
              pulseAnim={pulseAnim}
              onPressCard={handlePressCard}
              onToggleExpand={handleToggleExpand}
            />
          );
        })}
      </View>

      {expanded && totalVisible > 1 && (
        <Pressable
          onPress={() => {
            triggerHaptic('light');
            openAlertsModal();
          }}
          style={styles.seeAllFooter}
          accessibilityRole="button"
          accessibilityLabel="Ver todos os alertas"
        >
          <Text
            style={[
              styles.seeAllFooterText,
              !isDark && styles.seeAllFooterTextLight,
            ]}
            allowFontScaling={false}
          >
            Ver todos os alertas →
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    marginTop: 4,
    marginBottom: 22,
  },
  stackStage: {
    width: '100%',
    position: 'relative',
  },
  toastPositioner: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: CARD_HEIGHT,
  },
  toastCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 11,
    paddingVertical: 8,
    gap: 8,
    ...Platform.select({
      web: {
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.34,
        shadowRadius: 10,
        elevation: 6,
      },
    }),
  },
  toastMainPress: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    ...Platform.select({
      web: {
        cursor: 'pointer',
      },
    }),
  },
  chevronHit: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
    ...Platform.select({
      web: {
        cursor: 'pointer',
      },
    }),
  },
  toastCardCompact: {
    paddingHorizontal: 9,
    gap: 6,
  },
  toastPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.985 }],
  },
  accentBar: {
    position: 'absolute',
    left: 0,
    top: 10,
    bottom: 10,
    width: 3,
    borderTopRightRadius: 3,
    borderBottomRightRadius: 3,
  },
  accentBarDefault: {
    backgroundColor: '#00E676',
  },
  accentBarUrgent: {
    backgroundColor: '#FF5252',
  },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.26)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 2,
  },
  iconBoxLight: {
    backgroundColor: 'rgba(0, 135, 81, 0.1)',
    borderColor: 'rgba(0, 135, 81, 0.22)',
  },
  iconBoxUrgent: {
    backgroundColor: 'rgba(239, 68, 68, 0.18)',
    borderColor: 'rgba(239, 68, 68, 0.4)',
  },
  textCol: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    marginBottom: 2,
  },
  tagPill: {
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 5,
    backgroundColor: 'rgba(0, 230, 118, 0.16)',
  },
  tagPillLight: {
    backgroundColor: 'rgba(0, 135, 81, 0.12)',
  },
  tagPillUrgent: {
    backgroundColor: '#EF4444',
  },
  tagText: {
    fontFamily: RETRO_FONTS.mono,
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.5,
    color: '#00E676',
  },
  tagTextLight: {
    color: '#005D35',
  },
  tagTextUrgent: {
    color: '#FFFFFF',
  },
  stackCountText: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(242, 239, 230, 0.55)',
  },
  stackCountTextLight: {
    color: 'rgba(15, 31, 22, 0.5)',
  },
  titleText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.chalk,
    textAlign: 'center',
  },
  titleTextCompact: {
    fontSize: 12.2,
  },
  titleTextLight: {
    color: '#0F1F16',
  },
  subtitleText: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.textSecondary,
    marginTop: 1,
    textAlign: 'center',
  },
  subtitleTextLight: {
    color: 'rgba(15, 31, 22, 0.6)',
  },
  rightCol: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  expandBtn: {
    width: 28,
    height: 28,
    borderRadius: 9,
    backgroundColor: 'rgba(242, 239, 230, 0.07)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  expandBtnLight: {
    backgroundColor: 'rgba(15, 31, 22, 0.05)',
  },
  seeAllFooter: {
    alignSelf: 'center',
    marginTop: 8,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  seeAllFooterText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#00E676',
  },
  seeAllFooterTextLight: {
    color: '#008751',
  },
});

export default memo(ImportantAlertsBanner);
