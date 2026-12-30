import React, { useEffect, useRef, memo } from 'react';
import {
  View,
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
          const activeColor = isDark ? '#FFFFFF' : '#008751';
          const activeFill =
            item.id === 'home' || item.id === 'profile'
              ? activeColor
              : isDark
                ? 'rgba(255, 255, 255, 0.2)'
                : 'rgba(0, 135, 81, 0.18)';
          const inactiveColor = isItemLocked
            ? (isDark ? 'rgba(255, 255, 255, 0.35)' : 'rgba(15, 31, 22, 0.35)')
            : (isDark ? 'rgba(255, 255, 255, 0.85)' : '#15241C');

          return (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.75}
              onPress={() => {
                triggerHaptic('light');
                onSelectTab(item.id);
              }}
              style={styles.navItem}
              hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive, disabled: isItemLocked }}
              accessibilityLabel={isItemLocked ? `${item.label} (Requer início de sessão)` : item.label}
            >
              <View
                style={[
                  styles.iconPill,
                  isActive && (isDark ? styles.iconPillActive : styles.iconPillActiveLight),
                ]}
              >
                <View style={styles.iconWrap}>
                  {item.id === 'apoio' && !isActive && !hasVisitedApoio ? (
                    <Animated.View style={{ transform: [{ scale: apoioScale }] }}>
                      <IconComponent
                        size={20}
                        color={isDark ? '#10B981' : '#008751'}
                        strokeWidth={2}
                      />
                    </Animated.View>
                  ) : (
                    <IconComponent
                      size={20}
                      color={isActive ? activeColor : inactiveColor}
                      fill={isActive ? activeFill : 'none'}
                      strokeWidth={isActive ? 2.2 : 1.9}
                    />
                  )}

                  {item.id === 'apoio' && !isActive && !hasVisitedApoio && !isItemLocked && (
                    <View style={styles.apoioDot} />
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
              </View>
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
    bottom: Platform.OS === 'ios' ? 22 : 12,
    paddingHorizontal: 14,
    alignItems: 'center',
    zIndex: 999,
    ...Platform.select({
      web: {
        position: 'fixed',
        bottom: 'max(12px, calc(env(safe-area-inset-bottom, 0px) + 8px))',
      },
    }),
  },
  outerContainerTablet: {
    alignItems: 'center',
  },
  dockBar: {
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(20, 25, 23, 0.86)',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.09)',
    height: 52,
    paddingHorizontal: 8,
    ...Platform.select({
      web: {
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.45,
        shadowRadius: 16,
        elevation: 10,
      },
    }),
  },
  dockBarLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderColor: 'rgba(15, 31, 22, 0.1)',
    ...Platform.select({
      web: {
        boxShadow: '0 10px 28px rgba(15, 31, 22, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.85)',
      },
    }),
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    ...Platform.select({
      web: {
        outlineStyle: 'none',
        cursor: 'pointer',
      },
    }),
  },
  iconPill: {
    width: '94%',
    maxWidth: 68,
    height: 38,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPillActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  iconPillActiveLight: {
    backgroundColor: 'rgba(16, 185, 129, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.22)',
  },
  iconWrap: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  apoioDot: {
    position: 'absolute',
    bottom: 0,
    right: -1,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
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
