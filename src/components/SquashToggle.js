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
import { MOTION, enterConfig, exitConfig } from '../theme/motion';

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

    // Um movimento limpo por vez: entra suave e desacelera (280ms)
    Animated.parallel([
      Animated.timing(posAnim, enterConfig(value ? 1 : 0, MOTION.enter)),
      Animated.timing(colorAnim, enterConfig(value ? 1 : 0, 240, false)),
      Animated.sequence([
        Animated.parallel([
          Animated.timing(squashX, exitConfig(1.26, 100)),
          Animated.timing(squashY, exitConfig(0.86, 100)),
        ]),
        Animated.parallel([
          Animated.timing(squashX, enterConfig(1, 200)),
          Animated.timing(squashY, enterConfig(1, 200)),
        ]),
      ]),
    ]).start();
  }, [value, posAnim, colorAnim, squashX, squashY]);

  const handlePressIn = useCallback(() => {
    Animated.parallel([
      Animated.timing(squashX, enterConfig(1.2, MOTION.quick)),
      Animated.timing(squashY, enterConfig(0.88, MOTION.quick)),
    ]).start();
  }, [squashX, squashY]);

  const handlePressOut = useCallback(() => {
    Animated.parallel([
      Animated.timing(squashX, exitConfig(1, MOTION.quick)),
      Animated.timing(squashY, exitConfig(1, MOTION.quick)),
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
