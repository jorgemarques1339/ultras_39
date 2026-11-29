import React, { memo, useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, useWindowDimensions, Image, Animated } from 'react-native';
import { Home, Bot, ShoppingBag, User, Settings, Lock } from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import { triggerHaptic } from '../utils/haptics';

const NAV_ITEMS = [
  { id: 'home', icon: Home, label: 'Início' },
  { id: 'store', icon: ShoppingBag, label: 'Loja' },
  { id: 'apoio', icon: Bot, label: 'Apoio' },
  { id: 'profile', icon: User, label: 'Perfil' },
  { id: 'settings', icon: Settings, label: 'Definições' },
];

function LiquidGlassNavBar({ activeTab, onSelectTab, isDark = true, isLoggedIn = false, unreadCount = 0 }) {
  const { width } = useWindowDimensions();
  const isTablet = width >= 650;
  const isSmallPhone = width < 360;
  const [barWidth, setBarWidth] = useState(0);
  const indicatorX = useRef(new Animated.Value(0)).current;

  const horizontalPadding = isTablet ? 12 : 6;
  const innerWidth = Math.max(0, barWidth - horizontalPadding * 2);
  const slotWidth = innerWidth / NAV_ITEMS.length;
  const activeIndex = Math.max(0, NAV_ITEMS.findIndex((item) => item.id === activeTab));

  useEffect(() => {
    if (slotWidth <= 0) return;
    Animated.spring(indicatorX, {
      toValue: horizontalPadding + activeIndex * slotWidth + 4,
      useNativeDriver: true,
      tension: 190,
      friction: 22,
    }).start();
  }, [activeIndex, slotWidth, horizontalPadding, indicatorX]);

  return (
    <View
      style={[
        styles.outerContainer,
        isTablet ? styles.outerContainerTablet : styles.outerContainerPhone,
        isSmallPhone && styles.outerContainerSmallPhone,
        { pointerEvents: 'box-none' },
      ]}
    >
      <View
        onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
        style={[
          styles.glassBar,
          isTablet ? styles.glassBarTablet : styles.glassBarPhone,
          !isDark && styles.glassBarLight,
        ]}
      >
        {/* Apple Specular Highlight Line (Reflexo de Vidro Líquido Superior) */}
        <View style={[styles.specularHighlight, !isDark && styles.specularHighlightLight]} />

        {slotWidth > 0 && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.activeIndicator,
              !isDark && styles.activeIndicatorLight,
              {
                width: Math.max(0, slotWidth - 8),
                transform: [{ translateX: indicatorX }],
              },
            ]}
          />
        )}

        {NAV_ITEMS.map((item) => {
          const IconComponent = item.icon;
          const isActive = activeTab === item.id;
          const isItemLocked = (item.id === 'apoio' || item.id === 'profile') && !isLoggedIn;
          const alertBadge =
            item.id === 'settings' && !isActive && unreadCount > 0
              ? unreadCount > 9
                ? '9+'
                : String(unreadCount)
              : null;
          const badgeValue = alertBadge || item.badge;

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
              <View
                style={[
                  styles.iconCapsule,
                  !isTablet && styles.iconCapsulePhone,
                  isActive && styles.iconCapsuleActiveLogo,
                  isItemLocked && (isDark ? styles.iconCapsuleLockedDark : styles.iconCapsuleLockedLight),
                ]}
              >
                {isActive ? (
                  <Image
                    source={require('../../assets/logo_39.png')}
                    style={styles.activeTabLogo}
                    resizeMode="contain"
                  />
                ) : (
                  <IconComponent
                    size={22}
                    color={
                      isItemLocked
                        ? isDark
                          ? '#6B7280'
                          : '#9CA3AF'
                        : isDark
                        ? 'rgba(255, 255, 255, 0.65)'
                        : '#5A6E63'
                    }
                    strokeWidth={1.9}
                  />
                )}

                {(badgeValue || isItemLocked) && (
                  <View
                    style={[
                      styles.badgeContainer,
                      !isDark && styles.badgeContainerLight,
                      alertBadge && styles.badgeContainerAlert,
                      isItemLocked && (isDark ? styles.badgeContainerLockedDark : styles.badgeContainerLockedLight),
                    ]}
                  >
                    {isItemLocked ? (
                      <Lock size={8} color="#FFFFFF" strokeWidth={2.5} />
                    ) : (
                      <Text style={styles.badgeText}>{badgeValue}</Text>
                    )}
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
                maxFontSizeMultiplier={1.25}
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
    alignItems: 'center',
    zIndex: 999,
  },
  outerContainerPhone: {
    bottom: Platform.OS === 'ios' ? 18 : 14,
    paddingHorizontal: 12,
    ...Platform.select({
      web: {
        bottom: 'max(12px, env(safe-area-inset-bottom, 12px))',
      },
    }),
  },
  outerContainerSmallPhone: {
    paddingHorizontal: 8,
  },
  outerContainerTablet: {
    bottom: 22,
    paddingHorizontal: 20,
  },
  glassBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderRadius: 36,
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    backgroundColor: 'rgba(12, 20, 16, 0.72)',
    height: 60,
    position: 'relative',
    overflow: 'hidden',
    ...Platform.select({
      web: {
        pointerEvents: 'auto',
        backdropFilter: 'blur(28px) saturate(210%)',
        WebkitBackdropFilter: 'blur(28px) saturate(210%)',
        boxShadow:
          '0 16px 36px -4px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(255, 255, 255, 0.08) inset, 0 1px 1px 0 rgba(255, 255, 255, 0.25) inset, 0 0 24px rgba(0, 179, 104, 0.14)',
      },
      default: {
        elevation: 18,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.45,
        shadowRadius: 18,
      },
    }),
  },
  glassBarPhone: {
    width: '100%',
    maxWidth: 420,
    height: 70,
    paddingHorizontal: 6,
  },
  glassBarTablet: {
    width: 468,
    maxWidth: '90%',
    height: 72,
    paddingHorizontal: 12,
  },
  glassBarLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.76)',
    borderColor: 'rgba(255, 255, 255, 0.85)',
    ...Platform.select({
      web: {
        boxShadow:
          '0 14px 34px -4px rgba(0, 0, 0, 0.12), 0 0 0 1px rgba(255, 255, 255, 0.7) inset, 0 1px 2px 0 rgba(255, 255, 255, 0.95) inset, 0 0 20px rgba(0, 135, 78, 0.08)',
      },
    }),
  },
  specularHighlight: {
    position: 'absolute',
    top: 0,
    left: 24,
    right: 24,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
  },
  specularHighlightLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  activeIndicator: {
    position: 'absolute',
    top: 6,
    bottom: 6,
    left: 0,
    borderRadius: 24,
    backgroundColor: 'rgba(0, 230, 118, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.24)',
  },
  activeIndicatorLight: {
    backgroundColor: 'rgba(0, 135, 78, 0.10)',
    borderColor: 'rgba(0, 135, 78, 0.20)',
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  iconCapsule: {
    width: 52,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  iconCapsulePhone: {
    width: 48,
    height: 34,
  },
  navLabel: {
    color: 'rgba(255, 255, 255, 0.56)',
    fontSize: 10.2,
    fontWeight: '700',
    marginTop: 2.5,
    letterSpacing: 0.1,
  },
  navLabelSmallPhone: {
    fontSize: 9.4,
    letterSpacing: 0,
  },
  navLabelLight: {
    color: '#5A6E63',
  },
  navLabelActive: {
    color: '#00E676',
    fontWeight: '800',
  },
  navLabelActiveLight: {
    color: '#00874E',
    fontWeight: '800',
  },
  navLabelLocked: {
    opacity: 0.65,
  },
  iconCapsuleActiveDark: {
    backgroundColor: 'rgba(0, 179, 104, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(0, 179, 104, 0.38)',
    ...Platform.select({
      web: {
        boxShadow: '0 0 16px rgba(0, 179, 104, 0.32), inset 0 1px 0 rgba(255, 255, 255, 0.15)',
      },
    }),
  },
  iconCapsuleActiveLight: {
    backgroundColor: 'rgba(0, 135, 78, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(0, 135, 78, 0.25)',
    ...Platform.select({
      web: {
        boxShadow: '0 2px 8px rgba(0, 135, 78, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
      },
    }),
  },
  iconCapsuleActiveLogo: {
    backgroundColor: 'transparent',
    borderWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      web: {
        boxShadow: 'none',
      },
    }),
  },
  activeTabLogo: {
    width: 31,
    height: 31,
    borderRadius: 15.5,
    ...Platform.select({
      web: {
        filter: 'drop-shadow(0 2px 8px rgba(0, 179, 104, 0.45))',
        transition: 'transform 0.2s ease',
      },
      default: {
        shadowColor: COLORS.primaryLight,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.45,
        shadowRadius: 6,
      },
    }),
  },
  iconCapsuleLockedDark: {
    opacity: 0.65,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  iconCapsuleLockedLight: {
    opacity: 0.65,
    backgroundColor: 'rgba(0, 0, 0, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.08)',
  },
  activeDot: {
    position: 'absolute',
    bottom: 3,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.primaryLight,
    ...Platform.select({
      web: {
        boxShadow: '0 0 6px #00B368',
      },
    }),
  },
  badgeContainer: {
    position: 'absolute',
    top: 2,
    right: 4,
    backgroundColor: '#00B368',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: '#0C1410',
  },
  badgeContainerLight: {
    borderColor: '#FFFFFF',
  },
  badgeContainerAlert: {
    backgroundColor: '#FF5252',
  },
  badgeContainerLockedDark: {
    backgroundColor: '#4B5563',
    borderColor: '#0C1410',
  },
  badgeContainerLockedLight: {
    backgroundColor: '#9CA3AF',
    borderColor: '#FFFFFF',
  },
  badgeText: {
    color: '#FFF',
    fontSize: 9,
    fontWeight: '900',
  },
});

export default memo(LiquidGlassNavBar);
