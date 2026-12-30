import React, { useEffect, useRef, memo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  useWindowDimensions,
  Animated,
} from 'react-native';
import {
  Home,
  Bot,
  User,
  ShoppingBag,
  Settings,
  Lock,
} from 'lucide-react-native';
import { triggerHaptic } from '../utils/haptics';
import { RETRO_FONTS } from '../theme/colors';

const TABS = [
  { id: 'home', label: 'Início', icon: Home },
  { id: 'store', label: 'Loja', icon: ShoppingBag },
  { id: 'apoio', label: 'Apoio', icon: Bot },
  { id: 'profile', label: 'Perfil', icon: User },
  { id: 'settings', label: 'Definições', icon: Settings },
];

function LiquidGlassNavBar({
  activeTab,
  onSelectTab,
  isDark = true,
  isLoggedIn = false,
  hasVisitedApoio = false,
}) {
  const { width } = useWindowDimensions();
  const isTablet = width >= 650;
  const isSmallPhone = width < 380;

  const apoioPulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (hasVisitedApoio || activeTab === 'apoio') {
      apoioPulse.setValue(0);
      return;
    }

    const useNative = Platform.OS !== 'web';
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(apoioPulse, {
          toValue: 1,
          duration: 1400,
          useNativeDriver: useNative,
        }),
        Animated.timing(apoioPulse, {
          toValue: 0,
          duration: 1400,
          useNativeDriver: useNative,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [hasVisitedApoio, activeTab, apoioPulse]);

  const apoioScale = apoioPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.07],
  });

  return (
    <View
      style={[
        styles.outerContainer,
        isTablet && styles.outerContainerTablet,
      ]}
      pointerEvents="box-none"
    >
      <View
        style={[
          styles.dockBar,
          !isDark && styles.dockBarLight,
        ]}
      >
        {TABS.map((item) => {
          const isActive = activeTab === item.id;
          const isItemLocked = !isLoggedIn && (item.id === 'apoio' || item.id === 'profile');
          const IconComponent = item.icon;
          const activeColor = isDark ? '#10B981' : '#008751';
          const inactiveColor = isItemLocked
            ? (isDark ? '#5C6962' : '#9CA3AF')
            : (isDark ? '#8E9B94' : '#5A6E63');

          return (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.75}
              onPress={() => {
                triggerHaptic('light');
                onSelectTab(item.id);
              }}
              style={styles.navItem}
              hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive, disabled: isItemLocked }}
              accessibilityLabel={isItemLocked ? `${item.label} (Requer início de sessão)` : item.label}
            >
              {/* Pequena linha indicadora verde no topo do separador ativo */}
              {isActive && (
                <View style={[styles.topActiveLine, !isDark && styles.topActiveLineLight]} />
              )}

              <View style={styles.iconBox}>
                {item.id === 'apoio' && !isActive && !hasVisitedApoio ? (
                  <Animated.View style={{ transform: [{ scale: apoioScale }] }}>
                    <IconComponent
                      size={22}
                      color={isDark ? '#10B981' : '#008751'}
                      strokeWidth={1.9}
                    />
                  </Animated.View>
                ) : (
                  <IconComponent
                    size={22}
                    color={isActive ? activeColor : inactiveColor}
                    fill={isActive ? 'rgba(16, 185, 129, 0.24)' : 'none'}
                    strokeWidth={isActive ? 2.1 : 1.8}
                  />
                )}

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
              </View>

              <Text
                style={[
                  styles.navLabel,
                  isSmallPhone && styles.navLabelSmallPhone,
                  !isDark && styles.navLabelLight,
                  isActive && (isDark ? styles.navLabelActive : styles.navLabelActiveLight),
                  isItemLocked && styles.navLabelLocked,
                ]}
                numberOfLines={1}
                maxFontSizeMultiplier={1.2}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999,
    ...Platform.select({
      web: {
        position: 'fixed',
        bottom: 0,
      },
    }),
  },
  outerContainerTablet: {
    alignItems: 'center',
  },
  dockBar: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(10, 15, 12, 0.94)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
    height: Platform.OS === 'ios' ? 78 : 64,
    paddingTop: 4,
    paddingBottom: Platform.OS === 'ios' ? 18 : 6,
    paddingHorizontal: 6,
    ...Platform.select({
      web: {
        height: 'calc(64px + env(safe-area-inset-bottom, 0px))',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
      },
    }),
  },
  dockBarLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderTopColor: 'rgba(15, 31, 22, 0.09)',
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    position: 'relative',
  },
  topActiveLine: {
    position: 'absolute',
    top: -4,
    left: '50%',
    marginLeft: -17,
    width: 34,
    height: 2.5,
    borderRadius: 2,
    backgroundColor: '#10B981',
  },
  topActiveLineLight: {
    backgroundColor: '#008751',
  },
  iconBox: {
    width: 36,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  navLabel: {
    fontFamily: RETRO_FONTS.mono,
    color: '#8E9B94',
    fontSize: 9.5,
    fontWeight: '700',
    marginTop: 2,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  navLabelSmallPhone: {
    fontSize: 8.8,
    letterSpacing: 0.3,
  },
  navLabelLight: {
    color: '#5A6E63',
  },
  navLabelActive: {
    color: '#10B981',
    fontWeight: '800',
  },
  navLabelActiveLight: {
    color: '#008751',
    fontWeight: '800',
  },
  navLabelLocked: {
    opacity: 0.65,
  },
  lockBadge: {
    position: 'absolute',
    top: 0,
    right: 2,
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
