import React, { useEffect, useRef, useCallback, memo } from 'react';
import {
  Pressable,
  Animated,
  Easing,
  StyleSheet,
  Platform,
  View,
} from 'react-native';
import { triggerHaptic } from '../utils/haptics';

const TRACK_WIDTH = 44;
const TRACK_HEIGHT = 24;
const THUMB_SIZE = 18;
const TRACK_PADDING = 3;
const MAX_TRANSLATE_X = TRACK_WIDTH - THUMB_SIZE - TRACK_PADDING * 2;
const USE_NATIVE_DRIVER = Platform.OS !== 'web';

function SquashToggle({
  value = false,
  onValueChange,
  isDark = true,
  accessibilityLabel,
}) {
  const posAnim = useRef(new Animated.Value(value ? 1 : 0)).current;
  const colorAnim = useRef(new Animated.Value(value ? 1 : 0)).current;
  const squashX = useRef(new Animated.Value(1)).current;
  const squashY = useRef(new Animated.Value(1)).current;
  const hasMountedRef = useRef(false);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      posAnim.setValue(value ? 1 : 0);
      colorAnim.setValue(value ? 1 : 0);
      return;
    }

    // Movimento de mola + squash & stretch horizontal durante a viagem
    Animated.parallel([
      Animated.spring(posAnim, {
        toValue: value ? 1 : 0,
        stiffness: 320,
        damping: 20,
        mass: 0.75,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(colorAnim, {
        toValue: value ? 1 : 0,
        duration: 200,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.sequence([
        Animated.parallel([
          Animated.timing(squashX, {
            toValue: 1.32,
            duration: 95,
            easing: Easing.out(Easing.quad),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(squashY, {
            toValue: 0.84,
            duration: 95,
            easing: Easing.out(Easing.quad),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
        ]),
        Animated.parallel([
          Animated.spring(squashX, {
            toValue: 1,
            stiffness: 300,
            damping: 12,
            mass: 0.7,
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.spring(squashY, {
            toValue: 1,
            stiffness: 300,
            damping: 12,
            mass: 0.7,
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
        ]),
      ]),
    ]).start();
  }, [value, posAnim, colorAnim, squashX, squashY]);

  const handlePressIn = useCallback(() => {
    Animated.parallel([
      Animated.spring(squashX, {
        toValue: 1.24,
        stiffness: 420,
        damping: 18,
        mass: 0.6,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.spring(squashY, {
        toValue: 0.88,
        stiffness: 420,
        damping: 18,
        mass: 0.6,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  }, [squashX, squashY]);

  const handlePressOut = useCallback(() => {
    Animated.parallel([
      Animated.spring(squashX, {
        toValue: 1,
        stiffness: 340,
        damping: 14,
        mass: 0.65,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.spring(squashY, {
        toValue: 1,
        stiffness: 340,
        damping: 14,
        mass: 0.65,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  }, [squashX, squashY]);

  const handlePress = useCallback(() => {
    triggerHaptic('light');
    if (onValueChange) {
      onValueChange(!value);
    }
  }, [onValueChange, value]);

  const translateX = posAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, MAX_TRANSLATE_X],
  });

  const trackBackgroundColor = colorAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [
      isDark ? '#22332A' : '#CBD5E1',
      '#008751',
    ],
  });

  const trackBorderColor = colorAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [
      isDark ? 'rgba(242, 239, 230, 0.14)' : 'rgba(15, 31, 22, 0.1)',
      'rgba(0, 230, 118, 0.5)',
    ],
  });

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
      accessibilityRole="switch"
      accessibilityState={{ checked: Boolean(value) }}
      accessibilityLabel={accessibilityLabel}
      style={styles.pressable}
    >
      <Animated.View
        style={[
          styles.track,
          {
            backgroundColor: trackBackgroundColor,
            borderColor: trackBorderColor,
          },
        ]}
      >
        <Animated.View
          style={[
            styles.thumbWrap,
            {
              transform: [
                { translateX },
                { scaleX: squashX },
                { scaleY: squashY },
              ],
            },
          ]}
        >
          <View
            style={[
              styles.thumb,
              value ? styles.thumbActive : styles.thumbInactive,
              !isDark && !value && styles.thumbInactiveLight,
            ]}
          />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      web: {
        cursor: 'pointer',
        outlineStyle: 'none',
      },
    }),
  },
  track: {
    width: TRACK_WIDTH,
    height: TRACK_HEIGHT,
    borderRadius: TRACK_HEIGHT / 2,
    borderWidth: 1,
    justifyContent: 'center',
    paddingHorizontal: TRACK_PADDING,
  },
  thumbWrap: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    ...Platform.select({
      web: {
        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.35)',
      },
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  thumbActive: {
    backgroundColor: '#00E676',
    ...Platform.select({
      web: {
        boxShadow: '0 0 10px rgba(0, 230, 118, 0.45), 0 2px 6px rgba(0, 0, 0, 0.25)',
      },
    }),
  },
  thumbInactive: {
    backgroundColor: '#94A3B8',
  },
  thumbInactiveLight: {
    backgroundColor: '#FFFFFF',
  },
});

export default memo(SquashToggle);
