import React, { useEffect, useRef, memo, useCallback, useState, useMemo } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Platform,
  useWindowDimensions,
  Animated,
  Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  GlassView,
  isLiquidGlassAvailable,
  isGlassEffectAPIAvailable,
} from 'expo-glass-effect';
import {
  Home,
  Bot,
  User,
  ShoppingBag,
  Lock,
  LayoutGrid,
  X,
  ChevronRight,
} from 'lucide-react-native';
import ClubBadge from './ClubBadge';
import LiquidGlassSurface from './LiquidGlassSurface';
import {
  GlassEventsIcon,
  GlassTrophyIcon,
  GlassMagazineIcon,
  GlassChantsIcon,
} from './QuickShortcutsIcons';
import { triggerHaptic } from '../utils/haptics';
import { MOTION, enterConfig, exitConfig } from '../theme/motion';

const LEFT_TABS = [
  { id: 'home', label: 'Início', icon: Home, index: 0 },
  { id: 'store', label: 'Loja', icon: ShoppingBag, index: 1 },
];

const RIGHT_TABS = [
  { id: 'apoio', label: 'Apoio', icon: Bot, index: 2 },
  { id: 'profile', label: 'Perfil', icon: User, index: 3 },
];

const ALL_TABS = [...LEFT_TABS, ...RIGHT_TABS];

const USE_NATIVE_DRIVER = Platform.OS !== 'web';
const USE_NATIVE_GLASS = (() => {
  if (Platform.OS !== 'ios') return false;
  try {
    return (
      typeof isGlassEffectAPIAvailable === 'function' &&
      typeof isLiquidGlassAvailable === 'function' &&
      isGlassEffectAPIAvailable() &&
      isLiquidGlassAvailable()
    );
  } catch (_) {
    return false;
  }
})();
const PILL_HORIZONTAL_PADDING = 7;
const PILL_HEIGHT = 58;
const ACTIVE_INDICATOR_HEIGHT = 46;

function getTabOffsetX(tabIndex, itemWidth, centerWidth) {
  if (tabIndex < 2) {
    return tabIndex * itemWidth;
  }
  return tabIndex * itemWidth + centerWidth;
}

const NavBarItem = memo(function NavBarItem({
  item,
  isActive,
  isItemLocked,
  isDark,
  hasVisitedApoio,
  itemWidth,
  compactAnim,
  onPressTab,
}) {
  const IconComponent = item.icon;

  const pressScale = useRef(new Animated.Value(1)).current;
  const activeAnim = useRef(new Animated.Value(isActive ? 1 : 0)).current;
  const tapAnim = useRef(new Animated.Value(0)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const spinAnim = useRef(new Animated.Value(0)).current;
  const spinStepRef = useRef(0);

  useEffect(() => {
    Animated.spring(activeAnim, {
      toValue: isActive ? 1 : 0,
      stiffness: 340,
      damping: 22,
      mass: 0.7,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  }, [isActive, activeAnim]);

  const handlePressIn = useCallback(() => {
    Animated.spring(pressScale, {
      toValue: 0.82,
      stiffness: 420,
      damping: 20,
      mass: 0.6,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  }, [pressScale]);

  const handlePressOut = useCallback(() => {
    Animated.spring(pressScale, {
      toValue: 1,
      stiffness: 360,
      damping: 14,
      mass: 0.7,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  }, [pressScale]);

  const triggerIconAnimation = useCallback(() => {
    if (isItemLocked) {
      shakeAnim.setValue(0);
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: -5, duration: 45, useNativeDriver: USE_NATIVE_DRIVER }),
        Animated.timing(shakeAnim, { toValue: 5, duration: 55, useNativeDriver: USE_NATIVE_DRIVER }),
        Animated.timing(shakeAnim, { toValue: -3.5, duration: 50, useNativeDriver: USE_NATIVE_DRIVER }),
        Animated.timing(shakeAnim, { toValue: 3.5, duration: 50, useNativeDriver: USE_NATIVE_DRIVER }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 45, useNativeDriver: USE_NATIVE_DRIVER }),
      ]).start();
      return;
    }

    if (item.id === 'settings') {
      spinStepRef.current += 1;
      Animated.spring(spinAnim, {
        toValue: spinStepRef.current,
        stiffness: 240,
        damping: 16,
        mass: 0.8,
        useNativeDriver: USE_NATIVE_DRIVER,
      }).start();
    }

    tapAnim.setValue(0);
    Animated.sequence([
      Animated.timing(tapAnim, {
        toValue: 1,
        duration: 140,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.spring(tapAnim, {
        toValue: 0,
        stiffness: 280,
        damping: 11,
        mass: 0.75,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  }, [isItemLocked, item.id, shakeAnim, spinAnim, tapAnim]);

  const handlePress = useCallback(() => {
    triggerHaptic('light');
    triggerIconAnimation();
    onPressTab(item.id);
  }, [triggerIconAnimation, onPressTab, item.id]);

  const activeScale = activeAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.08],
  });

  const tapPopScale = tapAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.18],
  });

  const translateY =
    item.id === 'home' || item.id === 'profile' || item.id === 'apoio'
      ? tapAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [0, item.id === 'home' ? -5 : -4],
        })
      : activeAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [0, -1],
        });

  const rotate =
    item.id === 'settings'
      ? spinAnim.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', '90deg'],
        })
      : item.id === 'store'
        ? tapAnim.interpolate({
            inputRange: [0, 0.35, 0.7, 1],
            outputRange: ['0deg', '-14deg', '11deg', '0deg'],
          })
        : '0deg';

  const activeColor = isDark ? '#FFFFFF' : '#008751';
  const activeFill =
    item.id === 'home' || item.id === 'profile'
      ? activeColor
      : isDark
        ? 'rgba(255, 255, 255, 0.22)'
        : 'rgba(0, 135, 81, 0.18)';
  const inactiveColor = isItemLocked
    ? isDark
      ? 'rgba(255, 255, 255, 0.34)'
      : 'rgba(15, 31, 22, 0.34)'
    : isDark
      ? 'rgba(255, 255, 255, 0.78)'
      : 'rgba(21, 36, 28, 0.78)';

  const labelOpacity = compactAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 0, 0],
    extrapolate: 'clamp',
  });
  const labelScale = compactAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.7],
    extrapolate: 'clamp',
  });
  const labelTranslateY = compactAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -6],
    extrapolate: 'clamp',
  });
  const iconCompactOffsetY = compactAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 6],
    extrapolate: 'clamp',
  });

  const transforms = [
    { translateX: shakeAnim },
    { translateY },
    { translateY: iconCompactOffsetY },
    { scale: pressScale },
    { scale: activeScale },
    { scale: tapPopScale },
    { rotate },
  ];

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[styles.navItem, { width: itemWidth }]}
      hitSlop={{ top: 8, bottom: 8, left: 2, right: 2 }}
      accessibilityRole="tab"
      accessibilityState={{ selected: isActive, disabled: isItemLocked }}
      accessibilityLabel={
        isItemLocked ? `${item.label} (Requer início de sessão)` : item.label
      }
    >
      <Animated.View style={[styles.iconWrap, { transform: transforms }]}>
        <IconComponent
          size={17}
          color={isActive ? activeColor : inactiveColor}
          fill={isActive ? activeFill : 'none'}
          strokeWidth={isActive ? 2.6 : 2.25}
        />

        {isItemLocked && (
          <View
            style={[
              styles.lockBadge,
              !isDark && styles.lockBadgeLight,
            ]}
          >
            <Lock size={8} color="#FFFFFF" strokeWidth={2.5} />
          </View>
        )}
      </Animated.View>
      <Animated.Text
        style={[
          styles.navLabel,
          {
            color: isActive ? activeColor : inactiveColor,
            opacity: labelOpacity,
            transform: [
              { translateY: labelTranslateY },
              { scale: labelScale },
            ],
          },
        ]}
        numberOfLines={1}
        allowFontScaling={false}
      >
        {item.label}
      </Animated.Text>
    </Pressable>
  );
});

const MenuActionButton = memo(function MenuActionButton({
  action,
  index,
  menuAnim,
  isDark,
  onPressAction,
}) {
  const pressScale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(pressScale, {
      toValue: 0.92,
      stiffness: 420,
      damping: 22,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressScale, {
      toValue: 1,
      stiffness: 340,
      damping: 16,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  };

  return (
    <Animated.View
      style={[
        styles.menuActionWrap,
        {
          transform: [{ scale: pressScale }],
        },
      ]}
    >
      <Pressable
        onPress={() => onPressAction(action.id)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.menuActionCard,
          action.isShortScreen && styles.menuActionCardShort,
          !isDark && styles.menuActionCardLight,
        ]}
        accessibilityRole="button"
        accessibilityLabel={action.label}
      >
        <View
          style={[
            styles.menuActionIconBox,
            action.isShortScreen && styles.menuActionIconBoxShort,
          ]}
        >
          {action.renderIcon()}
        </View>
        <Text
          style={[
            styles.menuActionLabel,
            action.isShortScreen && styles.menuActionLabelShort,
            !isDark && styles.menuActionLabelLight,
          ]}
          numberOfLines={1}
          maxFontSizeMultiplier={1.12}
        >
          {action.label}
        </Text>
        <Text
          style={[
            styles.menuActionSub,
            !isDark && styles.menuActionSubLight,
          ]}
          numberOfLines={1}
          maxFontSizeMultiplier={1.12}
        >
          {action.subtitle}
        </Text>
      </Pressable>
    </Animated.View>
  );
});

const FeaturedRioAveCard = memo(function FeaturedRioAveCard({
  menuAnim,
  isDark,
  isShortScreen,
  onPress,
}) {
  const pressScale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(pressScale, {
      toValue: 0.96,
      stiffness: 420,
      damping: 22,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressScale, {
      toValue: 1,
      stiffness: 340,
      damping: 16,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  };

  return (
    <Animated.View
      style={[
        styles.featuredWrap,
        {
          transform: [{ scale: pressScale }],
        },
      ]}
    >
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.featuredCard,
          isShortScreen && styles.featuredCardShort,
          !isDark && styles.featuredCardLight,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Abrir Rio-Ave"
        accessibilityHint="Mostra o plantel, estatísticas e equipa técnica"
      >
        <LinearGradient
          colors={
            isDark
              ? [
                  'rgba(16, 185, 129, 0.28)',
                  'rgba(0, 135, 81, 0.16)',
                  'rgba(16, 185, 129, 0.08)',
                ]
              : [
                  'rgba(16, 185, 129, 0.18)',
                  'rgba(0, 135, 81, 0.1)',
                  'rgba(255, 255, 255, 0.65)',
                ]
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <View style={styles.featuredBadgeWrap}>
          <ClubBadge name="Rio Ave FC" size="md" showContainer={false} />
        </View>
        <View style={styles.featuredTextCol}>
          <View style={styles.featuredTitleRow}>
            <Text
              style={[
                styles.featuredTitle,
                isShortScreen && styles.featuredTitleShort,
                !isDark && styles.featuredTitleLight,
              ]}
              numberOfLines={1}
              maxFontSizeMultiplier={1.12}
            >
              Rio-Ave
            </Text>
            <View
              style={[
                styles.featuredPill,
                !isDark && styles.featuredPillLight,
              ]}
            >
              <Text
                style={[
                  styles.featuredPillText,
                  !isDark && styles.featuredPillTextLight,
                ]}
                allowFontScaling={false}
              >
                CLUBE
              </Text>
            </View>
          </View>
          <Text
            style={[
              styles.featuredSub,
              !isDark && styles.featuredSubLight,
            ]}
            numberOfLines={1}
            maxFontSizeMultiplier={1.12}
          >
            Plantel, estatísticas e equipa técnica
          </Text>
        </View>
        <ChevronRight
          size={22}
          color={isDark ? '#34D399' : '#008751'}
          strokeWidth={2.5}
        />
      </Pressable>
    </Animated.View>
  );
});

function LiquidGlassNavBar({
  activeTab,
  onSelectTab,
  isDark = true,
  isLoggedIn = false,
  hasVisitedApoio = false,
  isCompact: isCompactScroll = false,
  onExpand,
  onOpenEventos,
  onOpenTabela,
  onOpenMagazine,
  onOpenChants,
  onOpenRioAve,
}) {
  const { width, height } = useWindowDimensions();
  const isShortScreen = height < 700;
  const maxAllowedPillWidth = Math.max(264, width - 20);
  const rawCenterWidth = isLoggedIn
    ? width < 360
      ? 58
      : width >= 650
        ? 68
        : 64
    : 0;
  const rawItemWidth = width < 360 ? 54 : width >= 650 ? 64 : 58;
  const rawTotalWidth =
    rawItemWidth * ALL_TABS.length + rawCenterWidth + PILL_HORIZONTAL_PADDING * 2;
  const scaleDown = rawTotalWidth > maxAllowedPillWidth ? maxAllowedPillWidth / rawTotalWidth : 1;
  const itemWidth = Math.floor(rawItemWidth * scaleDown);
  const centerWidth = Math.floor(rawCenterWidth * scaleDown);
  const indicatorWidth = itemWidth - 8;
  const pillWidth =
    itemWidth * ALL_TABS.length + centerWidth + PILL_HORIZONTAL_PADDING * 2;
  const menuWidth = Math.min(width - 24, 420);

  const [menuOpen, setMenuOpen] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);

  const matchedIndex = ALL_TABS.findIndex((tab) => tab.id === activeTab);
  const isTabInBar = matchedIndex !== -1;
  const activeIndex = isTabInBar ? matchedIndex : 0;
  const targetOffsetX = getTabOffsetX(activeIndex, itemWidth, centerWidth);

  const indicatorX = useRef(new Animated.Value(targetOffsetX)).current;
  const indicatorStretch = useRef(new Animated.Value(1)).current;
  const indicatorSquashY = useRef(new Animated.Value(1)).current;
  const prevOffsetXRef = useRef(targetOffsetX);
  const compactAnim = useRef(new Animated.Value(isCompactScroll ? 1 : 0)).current;
  const menuAnim = useRef(new Animated.Value(0)).current;
  const centerPressScale = useRef(new Animated.Value(1)).current;
  const centerIconSpinAnim = useRef(new Animated.Value(0)).current;
  const centerIconBounceAnim = useRef(new Animated.Value(1)).current;
  const hasMountedRef = useRef(false);
  const prevLayoutRef = useRef(`${itemWidth}-${centerWidth}`);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
  }, []);

  // Anima abertura (300ms desacelera) e fecho (200ms sai rápido) do menu central
  useEffect(() => {
    if (menuOpen) {
      setMenuMounted(true);
      Animated.timing(menuAnim, enterConfig(1, 200)).start();
    } else {
      Animated.timing(menuAnim, exitConfig(0, 160)).start(({ finished }) => {
        if (finished) {
          setMenuMounted(false);
        }
      });
    }
  }, [menuOpen, menuAnim]);

  // Fecha o menu automaticamente se o separador ativo mudar ou se terminar sessão
  useEffect(() => {
    setMenuOpen(false);
  }, [activeTab, isLoggedIn]);

  // Animação discreta no ícone central (rotação 90° + micro-salto a cada 2 s)
  useEffect(() => {
    if (!isLoggedIn || menuOpen) {
      centerIconSpinAnim.setValue(0);
      centerIconBounceAnim.setValue(1);
      return;
    }

    const iconLoop = Animated.loop(
      Animated.sequence([
        Animated.delay(1600),
        Animated.parallel([
          Animated.timing(centerIconSpinAnim, {
            toValue: 1,
            duration: 380,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.timing(centerIconBounceAnim, {
              toValue: 1.14,
              duration: 180,
              easing: Easing.out(Easing.cubic),
              useNativeDriver: true,
            }),
            Animated.timing(centerIconBounceAnim, {
              toValue: 1,
              duration: 220,
              easing: Easing.inOut(Easing.cubic),
              useNativeDriver: true,
            }),
          ]),
        ]),
        Animated.timing(centerIconSpinAnim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );

    iconLoop.start();

    return () => {
      iconLoop.stop();
    };
  }, [isLoggedIn, menuOpen, centerIconSpinAnim, centerIconBounceAnim]);

  // Transição rápida e sedosa na GPU (300ms / 280ms) sem re-blur pesado em smartphones
  useEffect(() => {
    const shouldCompact = isCompactScroll && !menuOpen;
    compactAnim.stopAnimation();
    Animated.timing(compactAnim, {
      toValue: shouldCompact ? 1 : 0,
      duration: shouldCompact ? 300 : 280,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  }, [isCompactScroll, menuOpen, compactAnim]);

  // Tap Pill Glide: um movimento limpo de 300ms que entra suave e desacelera
  useEffect(() => {
    const layoutKey = `${itemWidth}-${centerWidth}`;
    if (!hasMountedRef.current || prevLayoutRef.current !== layoutKey) {
      hasMountedRef.current = true;
      prevLayoutRef.current = layoutKey;
      prevOffsetXRef.current = targetOffsetX;
      indicatorX.setValue(targetOffsetX);
      indicatorStretch.setValue(1);
      indicatorSquashY.setValue(1);
      return;
    }

    const travelPx = Math.abs(targetOffsetX - prevOffsetXRef.current);
    prevOffsetXRef.current = targetOffsetX;
    const isLongGlide = travelPx > itemWidth * 1.4;
    const peakScaleX = isLongGlide ? 1.24 : 1.12;
    const peakScaleY = isLongGlide ? 0.92 : 0.96;

    indicatorStretch.stopAnimation();
    indicatorSquashY.stopAnimation();

    Animated.parallel([
      Animated.timing(indicatorX, enterConfig(targetOffsetX, MOTION.move)),
      Animated.sequence([
        Animated.parallel([
          Animated.timing(indicatorStretch, exitConfig(peakScaleX, 110)),
          Animated.timing(indicatorSquashY, exitConfig(peakScaleY, 110)),
        ]),
        Animated.parallel([
          Animated.timing(indicatorStretch, enterConfig(1, 200)),
          Animated.timing(indicatorSquashY, enterConfig(1, 200)),
        ]),
      ]),
    ]).start();
  }, [targetOffsetX, itemWidth, centerWidth, indicatorX, indicatorStretch, indicatorSquashY]);

  const handlePressTab = useCallback(
    (tabId) => {
      if (menuOpen) {
        setMenuOpen(false);
      }
      if (isCompactScroll && onExpand) {
        onExpand();
      }
      onSelectTab(tabId);
    },
    [menuOpen, isCompactScroll, onExpand, onSelectTab]
  );

  const handleToggleMenu = useCallback(() => {
    triggerHaptic('medium');
    if (isCompactScroll && onExpand) {
      onExpand();
    }
    setMenuOpen((prev) => !prev);
  }, [isCompactScroll, onExpand]);

  const handleCenterPressIn = useCallback(() => {
    Animated.spring(centerPressScale, {
      toValue: 0.84,
      stiffness: 420,
      damping: 18,
      mass: 0.6,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  }, [centerPressScale]);

  const handleCenterPressOut = useCallback(() => {
    Animated.spring(centerPressScale, {
      toValue: 1,
      stiffness: 340,
      damping: 13,
      mass: 0.7,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  }, [centerPressScale]);

  const handleMenuAction = useCallback(
    (actionId) => {
      triggerHaptic('light');
      setMenuOpen(false);
      if (isCompactScroll && onExpand) {
        onExpand();
      }

      // Abre imediatamente sem atraso artificial
      if (actionId === 'eventos') {
        onOpenEventos && onOpenEventos();
      } else if (actionId === 'tabela') {
        onOpenTabela && onOpenTabela();
      } else if (actionId === 'magazine') {
        onOpenMagazine && onOpenMagazine();
      } else if (actionId === 'canticos') {
        onOpenChants && onOpenChants();
      } else if (actionId === 'rioave') {
        onOpenRioAve && onOpenRioAve();
      }
    },
    [
      isCompactScroll,
      onExpand,
      onOpenEventos,
      onOpenTabela,
      onOpenMagazine,
      onOpenChants,
      onOpenRioAve,
    ]
  );

  const menuIconSize = isShortScreen ? 32 : 40;
  const quickActions = useMemo(
    () => [
      {
        id: 'eventos',
        label: 'Eventos',
        subtitle: 'Agenda Grupo 39',
        isShortScreen,
        renderIcon: () => <GlassEventsIcon size={menuIconSize} isDark={isDark} />,
      },
      {
        id: 'tabela',
        label: 'Tabela',
        subtitle: 'Classificação',
        isShortScreen,
        renderIcon: () => <GlassTrophyIcon size={menuIconSize} isDark={isDark} />,
      },
      {
        id: 'magazine',
        label: 'Magazine',
        subtitle: 'Galeria oficial',
        isShortScreen,
        renderIcon: () => <GlassMagazineIcon size={menuIconSize} isDark={isDark} />,
      },
      {
        id: 'canticos',
        label: 'Cânticos',
        subtitle: 'Bancada',
        isShortScreen,
        renderIcon: () => <GlassChantsIcon size={menuIconSize} isDark={isDark} />,
      },
    ],
    [isDark, isShortScreen, menuIconSize]
  );

  // Ao fazer scroll, a pílula recolhe para o ícone ativo e desliza para o canto inferior esquerdo
  const COMPACT_FAB_SIZE = 54;
  const dockLeftOffset = -Math.max(0, (width - COMPACT_FAB_SIZE) / 2 - 16);
  const pillTranslateX = compactAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, dockLeftOffset],
  });
  const pillScaleX = compactAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.24],
  });
  const pillScaleY = compactAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.9],
  });
  const pillTranslateY = compactAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 4],
  });
  const pillOpacity = compactAnim.interpolate({
    inputRange: [0, 0.55, 0.92, 1],
    outputRange: [1, 0.35, 0.04, 0],
  });
  const compactFabOpacity = compactAnim.interpolate({
    inputRange: [0, 0.22, 0.78, 1],
    outputRange: [0, 0.35, 0.92, 1],
  });
  const compactFabScale = compactAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.78, 1],
  });
  const activeTabItem = ALL_TABS[activeIndex] || ALL_TABS[0];
  const ActiveTabIcon = activeTabItem.icon;

  // Transformações do menu que cresce do botão central
  const menuScale = menuAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.18, 1],
  });
  const menuTranslateY = menuAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [42, 0],
  });
  const menuOpacity = menuAnim.interpolate({
    inputRange: [0, 0.25, 1],
    outputRange: [0, 0.75, 1],
  });
  const backdropOpacity = menuAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  // Transição suave entre LayoutGrid (fechado) e X (aberto)
  const gridOpacity = menuAnim.interpolate({
    inputRange: [0, 0.45, 1],
    outputRange: [1, 0, 0],
  });
  const gridScale = menuAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.6],
  });
  const closeOpacity = menuAnim.interpolate({
    inputRange: [0, 0.45, 1],
    outputRange: [0, 0, 1],
  });
  const closeRotate = menuAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['-45deg', '0deg'],
  });
  const centerActiveScale = menuAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.05],
  });

  const menuShellContent = (
    <>
      <Text
        style={[
          styles.menuHeaderTitle,
          !isDark && styles.menuHeaderTitleLight,
        ]}
      >
        Ações Rápidas
      </Text>

      <FeaturedRioAveCard
        menuAnim={menuAnim}
        isDark={isDark}
        isShortScreen={isShortScreen}
        onPress={() => handleMenuAction('rioave')}
      />

      <View style={styles.menuGrid}>
        {quickActions.map((action, idx) => (
          <MenuActionButton
            key={action.id}
            action={action}
            index={idx}
            menuAnim={menuAnim}
            isDark={isDark}
            onPressAction={handleMenuAction}
          />
        ))}
      </View>
    </>
  );

  const navPillTrack = (
    <View style={styles.itemsTrack}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.slidingPill,
          !USE_NATIVE_GLASS && !isDark && styles.slidingPillLight,
          {
            width: indicatorWidth,
            left: 4,
            opacity: !isTabInBar ? 0 : menuOpen ? 0.35 : 1,
            transform: [
              { translateX: indicatorX },
              { scaleX: indicatorStretch },
              { scaleY: indicatorSquashY },
            ],
          },
        ]}
      >
        {USE_NATIVE_GLASS && (
          <GlassView
            glassEffectStyle="clear"
            colorScheme={isDark ? 'dark' : 'light'}
            tintColor={
              isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(16, 185, 129, 0.16)'
            }
            style={StyleSheet.absoluteFill}
          />
        )}
      </Animated.View>

      {/* Início & Loja */}
      {LEFT_TABS.map((item) => {
        const isActive = activeTab === item.id;

        return (
          <NavBarItem
            key={item.id}
            item={item}
            isActive={isActive}
            isItemLocked={false}
            isDark={isDark}
            hasVisitedApoio={hasVisitedApoio}
            itemWidth={itemWidth}
            compactAnim={compactAnim}
            onPressTab={handlePressTab}
          />
        );
      })}

      {/* Botão de Menu Rápido integrado na pílula (apenas com Login feito) */}
      {isLoggedIn && (
      <View style={[styles.centerSlot, { width: centerWidth }]}>
        <Animated.View
          style={{
            transform: [
              { scale: centerPressScale },
              { scale: centerActiveScale },
            ],
          }}
        >
          <Pressable
            onPress={handleToggleMenu}
            onPressIn={handleCenterPressIn}
            onPressOut={handleCenterPressOut}
            style={[
              styles.centerButton,
              !isDark && styles.centerButtonLight,
              menuOpen && styles.centerButtonOpen,
            ]}
            hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
            accessibilityRole="button"
            accessibilityState={{ expanded: menuOpen }}
            accessibilityLabel={menuOpen ? 'Fechar menu rápido' : 'Abrir menu rápido'}
          >
            <LinearGradient
              colors={
                menuOpen
                  ? ['#34D399', '#059669']
                  : ['#10B981', '#008751']
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.centerButtonGradient}
            >
              <View pointerEvents="none" style={styles.centerSpecularRim} />
              <Animated.View
                style={[
                  styles.centerIconLayer,
                  {
                    opacity: gridOpacity,
                    transform: [
                      { scale: gridScale },
                      { scale: centerIconBounceAnim },
                      {
                        rotate: centerIconSpinAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: ['0deg', '90deg'],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <LayoutGrid
                  size={22}
                  color="#FFFFFF"
                  strokeWidth={2.6}
                />
              </Animated.View>
              <Animated.View
                style={[
                  styles.centerIconLayer,
                  {
                    opacity: closeOpacity,
                    transform: [{ rotate: closeRotate }],
                  },
                ]}
              >
                <X size={22} color="#FFFFFF" strokeWidth={2.7} />
              </Animated.View>
            </LinearGradient>
          </Pressable>
        </Animated.View>
      </View>
      )}

      {/* Apoio & Perfil */}
      {RIGHT_TABS.map((item) => {
        const isActive = activeTab === item.id;
        const isItemLocked = !isLoggedIn && item.id === 'profile';

        return (
          <NavBarItem
            key={item.id}
            item={item}
            isActive={isActive}
            isItemLocked={isItemLocked}
            isDark={isDark}
            hasVisitedApoio={hasVisitedApoio}
            itemWidth={itemWidth}
            compactAnim={compactAnim}
            onPressTab={handlePressTab}
          />
        );
      })}
    </View>
  );

  return (
    <>
      {/* Fundo translúcido para fechar o menu ao tocar fora */}
      {menuMounted && (
        <Animated.View
          style={[
            styles.backdrop,
            !isDark && styles.backdropLight,
            { opacity: backdropOpacity },
          ]}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={closeMenu}
            accessibilityRole="button"
            accessibilityLabel="Fechar menu rápido"
          />
        </Animated.View>
      )}

      <View style={styles.outerContainer} pointerEvents="box-none">
        {/* Menu líquido que cresce a partir do botão central */}
        {menuMounted && (
          <Animated.View
            pointerEvents={menuOpen ? 'auto' : 'none'}
            renderToHardwareTextureAndroid
            style={[
              styles.menuShadow,
              {
                width: menuWidth,
                opacity: menuOpacity,
                transform: [
                  { translateY: menuTranslateY },
                  { scale: menuScale },
                ],
              },
              !isDark && styles.menuShadowLight,
            ]}
          >
            {USE_NATIVE_GLASS ? (
              <GlassView
                glassEffectStyle="regular"
                colorScheme={isDark ? 'dark' : 'light'}
                style={[
                  styles.menuCard,
                  styles.nativeGlassMenu,
                  { borderRadius: isShortScreen ? 26 : 32 },
                  isShortScreen && styles.menuCardShort,
                ]}
              >
                {menuShellContent}
              </GlassView>
            ) : (
              <LiquidGlassSurface
                isDark={isDark}
                variant="menu"
                borderRadius={isShortScreen ? 26 : 32}
                style={[
                  styles.menuCard,
                  isShortScreen && styles.menuCardShort,
                ]}
              >
                {menuShellContent}
              </LiquidGlassSurface>
            )}
          </Animated.View>
        )}

        {/* Pílula flutuante principal com expo-glass-effect nativo no iOS */}
        <Animated.View
          renderToHardwareTextureAndroid
          shouldRasterizeIOS
          pointerEvents={isCompactScroll && !menuOpen ? 'none' : 'auto'}
          style={[
            styles.pillShadow,
            {
              width: pillWidth,
              opacity: pillOpacity,
              transform: [
                { translateX: pillTranslateX },
                { translateY: pillTranslateY },
                { scaleX: pillScaleX },
                { scaleY: pillScaleY },
              ],
            },
            !isDark && styles.pillShadowLight,
          ]}
        >
          {USE_NATIVE_GLASS ? (
            <GlassView
              glassEffectStyle="regular"
              colorScheme={isDark ? 'dark' : 'light'}
              isInteractive
              style={[styles.dockBar, styles.nativeGlassPill]}
            >
              {navPillTrack}
            </GlassView>
          ) : (
            <LiquidGlassSurface
              isDark={isDark}
              variant="pill"
              borderRadius={999}
              isInteractive
              hideTopHighlight
              style={styles.dockBar}
            >
              {navPillTrack}
            </LiquidGlassSurface>
          )}
        </Animated.View>

        {/* Botão circular compacto (apenas ícone ativo) estacionado no canto inferior esquerdo */}
        <Animated.View
          renderToHardwareTextureAndroid
          shouldRasterizeIOS
          pointerEvents={isCompactScroll && !menuOpen ? 'auto' : 'none'}
          style={[
            styles.compactFabWrap,
            {
              opacity: compactFabOpacity,
              transform: [
                { translateX: pillTranslateX },
                { translateY: pillTranslateY },
                { scale: compactFabScale },
              ],
            },
          ]}
        >
          <Pressable
            onPress={() => {
              triggerHaptic('light');
              if (onExpand) onExpand();
            }}
            style={styles.compactFabPress}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel="Expandir barra de navegação"
          >
            {USE_NATIVE_GLASS ? (
              <GlassView
                glassEffectStyle="regular"
                colorScheme={isDark ? 'dark' : 'light'}
                isInteractive
                style={[styles.compactFabSurface, styles.nativeGlassPill]}
              >
                <ActiveTabIcon
                  size={22}
                  color={isDark ? '#34D399' : '#008751'}
                  strokeWidth={2.5}
                />
              </GlassView>
            ) : (
              <View
                style={[
                  styles.compactFabSurface,
                  isDark ? styles.compactFabSolidDark : styles.compactFabSolidLight,
                ]}
              >
                <ActiveTabIcon
                  size={22}
                  color={isDark ? '#34D399' : '#008751'}
                  strokeWidth={2.5}
                />
              </View>
            )}
          </Pressable>
        </Animated.View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(4, 9, 6, 0.72)',
    zIndex: 998,
    ...Platform.select({
      web: {
        position: 'fixed',
      },
    }),
  },
  backdropLight: {
    backgroundColor: 'rgba(6, 36, 22, 0.34)',
  },
  outerContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: Platform.OS === 'ios' ? 20 : 14,
    alignItems: 'center',
    justifyContent: 'flex-end',
    zIndex: 999,
    ...Platform.select({
      web: {
        position: 'fixed',
        bottom: 'max(14px, calc(env(safe-area-inset-bottom, 0px) + 10px))',
      },
    }),
  },
  menuShadow: {
    marginBottom: 14,
    borderRadius: 32,
    ...Platform.select({
      web: {
        boxShadow:
          '0 24px 60px rgba(0, 0, 0, 0.68), 0 0 38px rgba(0, 135, 81, 0.32), inset 0 1px 0 rgba(0, 230, 118, 0.24)',
      },
      ios: {
        shadowColor: '#008751',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.48,
        shadowRadius: 28,
      },
      android: {
        elevation: 20,
      },
    }),
  },
  menuShadowLight: {
    ...Platform.select({
      web: {
        boxShadow:
          '0 24px 54px rgba(0, 93, 53, 0.22), 0 8px 20px rgba(15, 31, 22, 0.12)',
      },
      ios: {
        shadowColor: '#005D35',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.24,
        shadowRadius: 24,
      },
      android: {
        elevation: 18,
      },
    }),
  },
  menuCard: {
    padding: 20,
    paddingTop: 18,
  },
  menuCardShort: {
    padding: 15,
    paddingTop: 14,
  },
  menuHeaderTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: 'rgba(242, 239, 230, 0.78)',
    textAlign: 'center',
    marginBottom: 14,
  },
  menuHeaderTitleLight: {
    color: '#005D35',
  },
  menuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
  },
  menuActionWrap: {
    width: '47.5%',
  },
  menuActionCard: {
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(242, 239, 230, 0.1)',
    backgroundColor: 'rgba(242, 239, 230, 0.05)',
    paddingVertical: 20,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      web: {
        cursor: 'pointer',
      },
    }),
  },
  menuActionCardShort: {
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderRadius: 18,
  },
  menuActionCardLight: {
    backgroundColor: 'rgba(15, 31, 22, 0.035)',
    borderColor: 'rgba(15, 31, 22, 0.08)',
  },
  menuActionIconBox: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  menuActionIconBoxShort: {
    width: 38,
    height: 38,
    marginBottom: 5,
  },
  featuredWrap: {
    marginBottom: 14,
  },
  featuredCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.42)',
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    paddingVertical: 18,
    paddingHorizontal: 16,
    overflow: 'hidden',
    ...Platform.select({
      web: {
        cursor: 'pointer',
        boxShadow: '0 8px 22px rgba(16, 185, 129, 0.18)',
      },
    }),
  },
  featuredCardShort: {
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderRadius: 18,
  },
  featuredCardLight: {
    borderColor: 'rgba(0, 135, 81, 0.34)',
    backgroundColor: 'rgba(16, 185, 129, 0.06)',
  },
  featuredBadgeWrap: {
    marginRight: 14,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ scale: 1.15 }],
  },
  featuredTextCol: {
    flex: 1,
    minWidth: 0,
  },
  featuredTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 3,
  },
  featuredTitle: {
    fontSize: 17.5,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  featuredTitleShort: {
    fontSize: 15.5,
  },
  featuredTitleLight: {
    color: '#0F1F16',
  },
  featuredPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(52, 211, 153, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.35)',
  },
  featuredPillLight: {
    backgroundColor: 'rgba(0, 135, 81, 0.12)',
    borderColor: 'rgba(0, 135, 81, 0.28)',
  },
  featuredPillText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
    color: '#6EE7B7',
  },
  featuredPillTextLight: {
    color: '#008751',
  },
  featuredSub: {
    fontSize: 12.5,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.68)',
  },
  featuredSubLight: {
    color: 'rgba(15, 31, 22, 0.62)',
  },
  menuActionLabel: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  menuActionLabelShort: {
    fontSize: 13.5,
  },
  menuActionLabelLight: {
    color: '#0F1F16',
  },
  menuActionSub: {
    fontSize: 11.5,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.56)',
  },
  menuActionSubLight: {
    color: 'rgba(15, 31, 22, 0.55)',
  },
  pillShadow: {
    borderRadius: 999,
    ...Platform.select({
      web: {
        willChange: 'transform, opacity',
        boxShadow:
          '0 18px 42px rgba(0, 0, 0, 0.48), 0 4px 14px rgba(0, 0, 0, 0.28)',
      },
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.42,
        shadowRadius: 22,
      },
      android: {
        elevation: 16,
      },
    }),
  },
  pillShadowLight: {
    ...Platform.select({
      web: {
        boxShadow:
          '0 18px 40px rgba(15, 31, 22, 0.16), 0 4px 12px rgba(15, 31, 22, 0.08)',
      },
      ios: {
        shadowColor: '#0F1F16',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.18,
        shadowRadius: 20,
      },
      android: {
        elevation: 14,
      },
    }),
  },
  compactFabWrap: {
    position: 'absolute',
    bottom: 2,
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
    ...Platform.select({
      web: {
        willChange: 'transform, opacity',
        boxShadow: '0 8px 20px rgba(0, 0, 0, 0.36)',
      },
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.34,
        shadowRadius: 14,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  compactFabPress: {
    width: 54,
    height: 54,
    borderRadius: 27,
  },
  compactFabSurface: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  compactFabSolidDark: {
    backgroundColor: 'rgba(14, 20, 18, 0.94)',
    borderWidth: 1,
    borderColor: 'rgba(242, 239, 230, 0.16)',
  },
  compactFabSolidLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.12)',
  },
  dockBar: {
    height: PILL_HEIGHT,
    paddingHorizontal: PILL_HORIZONTAL_PADDING,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nativeGlassPill: {
    borderRadius: 999,
    overflow: 'hidden',
  },
  nativeGlassMenu: {
    overflow: 'hidden',
  },
  itemsTrack: {
    flexDirection: 'row',
    alignItems: 'center',
    height: '100%',
    position: 'relative',
  },
  slidingPill: {
    position: 'absolute',
    top: (PILL_HEIGHT - 2 - ACTIVE_INDICATOR_HEIGHT) / 2,
    height: ACTIVE_INDICATOR_HEIGHT,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    ...Platform.select({
      web: {
        boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.2)',
      },
    }),
  },
  slidingPillLight: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderColor: 'rgba(16, 185, 129, 0.26)',
    ...Platform.select({
      web: {
        boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.65)',
      },
    }),
  },
  centerSlot: {
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
  },
  centerButton: {
    width: 57,
    height: 51,
    borderRadius: 17,
    overflow: 'hidden',
    borderWidth: 1.25,
    borderColor: 'rgba(167, 243, 208, 0.55)',
    ...Platform.select({
      web: {
        cursor: 'pointer',
        boxShadow:
          '0 0 18px rgba(16, 185, 129, 0.52), 0 4px 14px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.38)',
      },
      ios: {
        shadowColor: '#10B981',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.55,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  centerButtonLight: {
    borderColor: 'rgba(255, 255, 255, 0.65)',
    ...Platform.select({
      web: {
        boxShadow:
          '0 0 16px rgba(0, 135, 81, 0.42), 0 4px 12px rgba(15, 31, 22, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.5)',
      },
    }),
  },
  centerButtonOpen: {
    borderColor: 'rgba(236, 253, 245, 0.8)',
    ...Platform.select({
      web: {
        boxShadow:
          '0 0 24px rgba(52, 211, 153, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.45)',
      },
    }),
  },
  centerSpecularRim: {
    position: 'absolute',
    top: 0,
    left: 10,
    right: 10,
    height: 1.5,
    borderRadius: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.42)',
  },
  centerIconLayer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerButtonGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navItem: {
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
    ...Platform.select({
      web: {
        outlineStyle: 'none',
        cursor: 'pointer',
      },
    }),
  },
  iconWrap: {
    width: 21,
    height: 21,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  navLabel: {
    fontSize: 9.5,
    fontWeight: '400',
    letterSpacing: 0.15,
    marginTop: 1.5,
    lineHeight: 11,
  },
  lockBadge: {
    position: 'absolute',
    top: -2,
    right: -4,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: 'rgba(30, 41, 35, 0.95)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockBadgeLight: {
    backgroundColor: '#6B7C73',
    borderColor: '#FFFFFF',
  },
});

export default memo(LiquidGlassNavBar);
