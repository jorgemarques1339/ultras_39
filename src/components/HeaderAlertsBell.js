import React, { memo, useEffect, useMemo, useRef } from 'react';
import { TouchableOpacity, View, Text, Animated, StyleSheet, Platform } from 'react-native';
import { Bell } from 'lucide-react-native';
import { useAlerts } from '../context/AlertsContext';
import { useAppSettings } from '../context/AppSettingsContext';
import { triggerHaptic } from '../utils/haptics';
import { RETRO_FONTS } from '../theme/colors';

function HeaderAlertsBell({ isDark = true, style }) {
  const { unreadCount, activeBannerAlerts, openAlertsModal } = useAlerts();
  const { appSettings } = useAppSettings();
  const notificationsEnabled = appSettings?.notifications !== false;
  const effectiveUnreadCount = notificationsEnabled ? unreadCount : 0;

  const hasUrgentAlert = useMemo(
    () =>
      notificationsEnabled &&
      (activeBannerAlerts || []).some(
        (a) =>
          String(a?.priority || '').toLowerCase() === 'urgent' ||
          String(a?.category || '').toLowerCase() === 'urgente' ||
          String(a?.badge || '').toLowerCase() === 'urgente'
      ),
    [activeBannerAlerts, notificationsEnabled]
  );

  const pulseScale = useRef(new Animated.Value(1)).current;
  const pulseGlowOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!hasUrgentAlert) {
      pulseScale.setValue(1);
      pulseGlowOpacity.setValue(0);
      return undefined;
    }

    const useNative = Platform.OS !== 'web';
    const loop = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(pulseScale, {
            toValue: 1.11,
            duration: 620,
            useNativeDriver: useNative,
          }),
          Animated.timing(pulseScale, {
            toValue: 1,
            duration: 620,
            useNativeDriver: useNative,
          }),
        ]),
        Animated.sequence([
          Animated.timing(pulseGlowOpacity, {
            toValue: 0.9,
            duration: 620,
            useNativeDriver: useNative,
          }),
          Animated.timing(pulseGlowOpacity, {
            toValue: 0.25,
            duration: 620,
            useNativeDriver: useNative,
          }),
        ]),
      ])
    );

    loop.start();
    return () => loop.stop();
  }, [hasUrgentAlert, pulseScale, pulseGlowOpacity]);

  return (
    <Animated.View
      style={[
        style,
        hasUrgentAlert && { transform: [{ scale: pulseScale }] },
      ]}
    >
      <TouchableOpacity
        onPress={() => {
          triggerHaptic('light');
          openAlertsModal();
        }}
        activeOpacity={0.82}
        style={[
          styles.bellBtn,
          !isDark && styles.bellBtnLight,
          hasUrgentAlert && styles.bellBtnUrgent,
        ]}
        accessibilityRole="button"
        accessibilityLabel={
          effectiveUnreadCount > 0
            ? `Abrir alertas (${effectiveUnreadCount} por ler)`
            : 'Abrir alertas do Grupo 39'
        }
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        {hasUrgentAlert && (
          <Animated.View
            pointerEvents="none"
            style={[styles.urgentPulseRing, { opacity: pulseGlowOpacity }]}
          />
        )}
        <Bell
          size={18}
          color={hasUrgentAlert ? '#FF5252' : (isDark ? '#00E676' : '#008751')}
          strokeWidth={2.3}
        />
        {effectiveUnreadCount > 0 && (
          <View style={[styles.badge, !isDark && styles.badgeLight]}>
            <Text style={styles.badgeText} numberOfLines={1}>
              {effectiveUnreadCount > 9 ? '9+' : String(effectiveUnreadCount)}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bellBtn: {
    width: 38,
    height: 38,
    borderRadius: 4,
    backgroundColor: '#000000',
    borderWidth: 2,
    borderColor: '#4D6156',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    ...Platform.select({
      web: {
        boxShadow: '3px 3px 0 #008751',
        cursor: 'pointer',
      },
      default: {
        shadowColor: '#008751',
        shadowOffset: { width: 2, height: 2 },
        shadowOpacity: 0.9,
        shadowRadius: 0,
        elevation: 5,
      },
    }),
  },
  bellBtnLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#BCC7C0',
    borderWidth: 2,
    ...Platform.select({
      web: {
        boxShadow: '3px 3px 0 #008751',
      },
      default: {
        shadowColor: '#008751',
        shadowOffset: { width: 2, height: 2 },
        shadowOpacity: 0.85,
        shadowRadius: 0,
        elevation: 4,
      },
    }),
  },
  bellBtnUrgent: {
    borderColor: '#FF5252',
    ...Platform.select({
      web: {
        boxShadow: '3px 3px 0 #FF3B30',
      },
      default: {
        shadowColor: '#FF3B30',
      },
    }),
  },
  urgentPulseRing: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 3,
    borderWidth: 2,
    borderColor: 'rgba(255, 82, 82, 0.75)',
  },
  badge: {
    position: 'absolute',
    top: -6,
    right: -6,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 2,
    backgroundColor: '#FF3B30',
    borderWidth: 1.5,
    borderColor: '#031008',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeLight: {
    borderColor: '#FFFFFF',
  },
  badgeText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '800',
    lineHeight: 11,
  },
});

export default memo(HeaderAlertsBell);
