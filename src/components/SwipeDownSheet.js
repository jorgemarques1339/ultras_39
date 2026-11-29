import React, { useRef, useMemo, memo } from 'react';
import { View, Animated, PanResponder, StyleSheet } from 'react-native';

/**
 * Wrapper para modais tipo folha inferior com suporte a arrastar para baixo (swipe-to-dismiss).
 */
function SwipeDownSheet({ children, onDismiss, style, isDark = true }) {
  const translateY = useRef(new Animated.Value(0)).current;

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_, gesture) =>
          gesture.dy > 8 && Math.abs(gesture.dy) > Math.abs(gesture.dx) * 1.4,
        onPanResponderMove: (_, gesture) => {
          if (gesture.dy > 0) {
            translateY.setValue(gesture.dy);
          }
        },
        onPanResponderRelease: (_, gesture) => {
          if (gesture.dy > 75 || gesture.vy > 0.75) {
            Animated.timing(translateY, {
              toValue: 320,
              duration: 160,
              useNativeDriver: true,
            }).start(() => {
              translateY.setValue(0);
              onDismiss && onDismiss();
            });
          } else {
            Animated.spring(translateY, {
              toValue: 0,
              useNativeDriver: true,
              bounciness: 6,
            }).start();
          }
        },
      }),
    [onDismiss, translateY]
  );

  return (
    <Animated.View style={[style, { transform: [{ translateY }] }]}>
      <View
        {...panResponder.panHandlers}
        style={styles.dragArea}
        accessibilityLabel="Arrastar para baixo para fechar"
      >
        <View style={[styles.handlePill, !isDark && styles.handlePillLight]} />
      </View>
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
