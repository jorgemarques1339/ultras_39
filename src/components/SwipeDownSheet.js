import React, { useRef, useMemo, memo } from 'react';
import { View, Animated, PanResponder, StyleSheet, Platform } from 'react-native';

/**
 * Wrapper para modais com suporte ao gesto de deslizar da esquerda para a direita
 * para retroceder/fechar em smartphones e tablets.
 */
function SwipeDownSheet({
  children,
  onDismiss,
  style,
  isDark = true,
  showHandle = true,
}) {
  const translateX = useRef(new Animated.Value(0)).current;
  const isSwipingRightRef = useRef(false);

  const useNativeDriver = Platform.OS !== 'web';

  const resetPosition = useMemo(
    () => () => {
      Animated.spring(translateX, {
        toValue: 0,
        useNativeDriver,
        bounciness: 6,
      }).start();
    },
    [translateX, useNativeDriver]
  );

  const dismissAnimated = useMemo(
    () => () => {
      Animated.timing(translateX, {
        toValue: 380,
        duration: 105,
        useNativeDriver,
      }).start(() => {
        translateX.setValue(0);
        onDismiss && onDismiss();
      });
    },
    [onDismiss, translateX, useNativeDriver]
  );

  const sheetPanResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_, gesture) => {
          const absDx = Math.abs(gesture.dx);
          const absDy = Math.abs(gesture.dy);

          // Deslizar da esquerda para a direita em qualquer zona do ecrã
          if (gesture.dx > 12 && absDx > absDy * 1.3) {
            isSwipingRightRef.current = true;
            return true;
          }

          return false;
        },
        onPanResponderMove: (_, gesture) => {
          if (isSwipingRightRef.current && gesture.dx > 0) {
            translateX.setValue(gesture.dx);
          }
        },
        onPanResponderRelease: (_, gesture) => {
          const wasSwiping = isSwipingRightRef.current;
          isSwipingRightRef.current = false;

          if (wasSwiping && (gesture.dx > 80 || gesture.vx > 0.65)) {
            dismissAnimated();
          } else {
            resetPosition();
          }
        },
        onPanResponderTerminate: () => {
          isSwipingRightRef.current = false;
          resetPosition();
        },
      }),
    [dismissAnimated, resetPosition, translateX]
  );

  return (
    <Animated.View
      {...sheetPanResponder.panHandlers}
      style={[
        style,
        {
          transform: [{ translateX }],
        },
      ]}
    >
      {showHandle && (
        <View style={styles.dragArea}>
          <View style={[styles.handlePill, !isDark && styles.handlePillLight]} />
        </View>
      )}
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  dragArea: {
    width: '100%',
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 4,
  },
  handlePill: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
  },
  handlePillLight: {
    backgroundColor: 'rgba(0, 135, 78, 0.25)',
  },
});

export default memo(SwipeDownSheet);
