import React, { useRef, useMemo, useEffect, memo } from 'react';
import { View, Animated, PanResponder, StyleSheet } from 'react-native';
import { MOTION, enterConfig, exitConfig } from '../theme/motion';

/**
 * Wrapper para abas/modais em tela cheia:
 * - Animação de expandir o cartão ao abrir (280ms, entra suave e desacelera)
 * - Gesto de deslizar da esquerda para a direita para fechar (200ms, sai rápido)
 */
function SwipeDownSheet({
  children,
  onDismiss,
  style,
  isDark = true,
  showHandle = true,
}) {
  const translateX = useRef(new Animated.Value(0)).current;
  const expandAnim = useRef(new Animated.Value(0)).current;
  const isSwipingRightRef = useRef(false);

  // Expansão de cartão: começa compacto como um card e cresce até virar a tela inteira (340ms)
  useEffect(() => {
    expandAnim.setValue(0);
    Animated.timing(expandAnim, enterConfig(1, 340)).start();
  }, [expandAnim]);

  const resetPosition = useMemo(
    () => () => {
      Animated.timing(translateX, enterConfig(0, MOTION.enter)).start();
    },
    [translateX]
  );

  const dismissAnimated = useMemo(
    () => () => {
      Animated.timing(translateX, exitConfig(380, MOTION.exit)).start(() => {
        translateX.setValue(0);
        onDismiss && onDismiss();
      });
    },
    [onDismiss, translateX]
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

  const enterScale = expandAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.62, 1],
  });
  const enterTranslateY = expandAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [96, 0],
  });
  const enterOpacity = expandAnim.interpolate({
    inputRange: [0, 0.25, 1],
    outputRange: [0, 0.85, 1],
  });

  return (
    <Animated.View
      {...sheetPanResponder.panHandlers}
      renderToHardwareTextureAndroid
      style={[
        style,
        styles.responsiveMaxWidth,
        {
          opacity: enterOpacity,
          transform: [
            { translateX },
            { translateY: enterTranslateY },
            { scale: enterScale },
          ],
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
  responsiveMaxWidth: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
  },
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
