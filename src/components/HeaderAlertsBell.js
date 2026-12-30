import React, { memo, useEffect, useMemo, useRef } from 'react';
import { TouchableOpacity, View, Animated, StyleSheet, Platform } from 'react-native';
import { Bell } from 'lucide-react-native';
import { useAlerts } from '../context/AlertsContext';
import { useAppSettings } from '../context/AppSettingsContext';
import { triggerHaptic } from '../utils/haptics';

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

  useEffect(() => {
    if (!hasUrgentAlert) {
      pulseScale.setValue(1);
      return undefined;
    }

    const useNative = Platform.OS !== 'web';
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseScale, {
          toValue: 1.08,
          duration: 700,
          useNativeDriver: useNative,
        }),
        Animated.timing(pulseScale, {
          toValue: 1,
          duration: 700,
          useNativeDriver: useNative,
        }),
      ])
    );

    loop.start();
    return () => loop.stop();
  }, [hasUrgentAlert, pulseScale]);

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
        activeOpacity={0.8}
        style={[styles.bellBtn, !isDark && styles.bellBtnLight]}
        accessibilityRole="button"
        accessibilityLabel={
          effectiveUnreadCount > 0
            ? `Abrir alertas (${effectiveUnreadCount} por ler)`
            : 'Abrir alertas do Grupo 39'
        }
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Bell
          size={18}
          color={isDark ? '#FFFFFF' : '#0E1712'}
          strokeWidth={1.9}
        />
        {(effectiveUnreadCount > 0 || hasUrgentAlert) && (
          <View
            style={[
              styles.notifDot,
              !isDark && styles.notifDotLight,
            ]}
          />
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bellBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(18, 28, 23, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    ...Platform.select({
      web: {
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        cursor: 'pointer',
      },
    }),
  },
  bellBtnLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderColor: 'rgba(15, 31, 22, 0.14)',
  },
  notifDot: {
    position: 'absolute',
    top: 7,
    right: 8,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#10B981',
    borderWidth: 1,
    borderColor: '#090D0B',
  },
  notifDotLight: {
    borderColor: '#FFFFFF',
  },
});

export default memo(HeaderAlertsBell);
