import React, { useRef, useMemo, memo } from 'react';
import { View, Animated, PanResponder, StyleSheet, Dimensions, Platform } from 'react-native';

/**
 * Wrapper para modais com suporte a gestos de fechar em smartphones e tablets:
 * - Deslizar da esquerda para a direita em qualquer ponto do ecrã
 * - Deslizar de baixo para cima (na zona inferior ou em modais sem scroll)
 * - Deslizar de cima para baixo (na barra superior)
 */
function SwipeDownSheet({
  children,
  onDismiss,
  style,
  isDark = true,
  showHandle = true,
  allowSwipeUpAnywhere = false,
  disableSwipeUp = false,
}) {
  const translateY = useRef(new Animated.Value(0)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const gestureModeRef = useRef(null); // 'right' | 'down' | 'up' | null

  const useNativeDriver = Platform.OS !== 'web';

  const resetPosition = useMemo(
    () => () => {
      Animated.parallel([
        Animated.spring(translateX, {
          toValue: 0,
          useNativeDriver,
          bounciness: 6,
        }),
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver,
          bounciness: 6,
        }),
      ]).start();
    },
    [translateX, translateY, useNativeDriver]
  );

  const dismissAnimated = useMemo(
    () => (mode) => {
      const target =
        mode === 'right'
          ? Animated.timing(translateX, {
              toValue: 380,
              duration: 105,
              useNativeDriver,
            })
          : Animated.timing(translateY, {
              toValue: mode === 'up' ? -360 : 340,
              duration: 105,
              useNativeDriver,
            });

      target.start(() => {
        translateX.setValue(0);
        translateY.setValue(0);
        onDismiss && onDismiss();
      });
    },
    [onDismiss, translateX, translateY, useNativeDriver]
  );

  // PanResponder principal no contentor da aba (esquerda->direita em qualquer ponto + baixo->cima na zona inferior)
  const sheetPanResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_, gesture) => {
          const absDx = Math.abs(gesture.dx);
          const absDy = Math.abs(gesture.dy);
          const windowHeight = Dimensions.get('window').height;

          // Deslizar da esquerda para a direita em qualquer zona do ecrã
          if (gesture.dx > 12 && absDx > absDy * 1.3) {
            gestureModeRef.current = 'right';
            return true;
          }

          // Deslizar de baixo para cima apenas na borda inferior (ou em qualquer ponto se não houver scroll)
          if (!disableSwipeUp) {
            const startedNearBottom = gesture.y0 >= windowHeight - 52;
            if ((startedNearBottom || allowSwipeUpAnywhere) && gesture.dy < -18 && absDy > absDx * 1.5) {
              gestureModeRef.current = 'up';
              return true;
            }
          }

          // Deslizar de cima para baixo a partir do topo do ecrã
          const startedNearTop = gesture.y0 <= 120;
          if (startedNearTop && gesture.dy > 12 && absDy > absDx * 1.3) {
            gestureModeRef.current = 'down';
            return true;
          }

          return false;
        },
        onPanResponderMove: (_, gesture) => {
          const mode = gestureModeRef.current;
          if (mode === 'right' && gesture.dx > 0) {
            translateX.setValue(gesture.dx);
          } else if (mode === 'up' && gesture.dy < 0) {
            translateY.setValue(gesture.dy);
          } else if (mode === 'down' && gesture.dy > 0) {
            translateY.setValue(gesture.dy);
          }
        },
        onPanResponderRelease: (_, gesture) => {
          const mode = gestureModeRef.current;
          gestureModeRef.current = null;

          if (mode === 'right' && (gesture.dx > 80 || gesture.vx > 0.65)) {
            dismissAnimated('right');
          } else if (mode === 'up' && (gesture.dy < -65 || gesture.vy < -0.65)) {
            dismissAnimated('up');
          } else if (mode === 'down' && (gesture.dy > 75 || gesture.vy > 0.75)) {
            dismissAnimated('down');
          } else {
            resetPosition();
          }
        },
        onPanResponderTerminate: () => {
          gestureModeRef.current = null;
          resetPosition();
        },
      }),
    [allowSwipeUpAnywhere, disableSwipeUp, dismissAnimated, resetPosition, translateX, translateY]
  );

  // PanResponder dedicado à barra superior (arrastar para baixo)
  const topHandleResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_, gesture) =>
          gesture.dy > 8 && Math.abs(gesture.dy) > Math.abs(gesture.dx) * 1.3,
        onPanResponderMove: (_, gesture) => {
          if (gesture.dy > 0) {
            translateY.setValue(gesture.dy);
          }
        },
        onPanResponderRelease: (_, gesture) => {
          if (gesture.dy > 75 || gesture.vy > 0.75) {
            dismissAnimated('down');
          } else {
            resetPosition();
          }
        },
        onPanResponderTerminate: resetPosition,
      }),
    [dismissAnimated, resetPosition, translateY]
  );

  return (
    <Animated.View
      {...sheetPanResponder.panHandlers}
      style={[
        style,
        {
          transform: [{ translateX }, { translateY }],
        },
      ]}
    >
      {showHandle && (
        <View
          {...topHandleResponder.panHandlers}
          style={styles.dragArea}
          accessibilityLabel="Arrastar para fechar"
        >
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
