import { Easing, Platform } from 'react-native';

/**
 * Regra global de movimento do Grupo 39:
 * - Durações sempre entre 200ms e 400ms
 * - Um movimento limpo por vez
 * - Entra suave e desacelera (easeOutCubic)
 * - Sai rápido (easeInCubic)
 */
export const MOTION = {
  // Durações rápidas e fluidas (ms)
  enter: 220,
  move: 240,
  exit: 200,
  quick: 200,
  slow: 300,

  // Curvas de aceleração
  easeEnter: Easing.out(Easing.cubic),
  easeExit: Easing.in(Easing.cubic),
  easeMove: Easing.out(Easing.cubic),

  // Driver nativo seguro
  useNativeDriver: Platform.OS !== 'web',
};

/**
 * Helper para animações de entrada suave com desaceleração.
 */
export const enterConfig = (toValue, duration = MOTION.enter, useNativeDriver = MOTION.useNativeDriver) => ({
  toValue,
  duration,
  easing: MOTION.easeEnter,
  useNativeDriver,
});

/**
 * Helper para animações de saída rápida.
 */
export const exitConfig = (toValue, duration = MOTION.exit, useNativeDriver = MOTION.useNativeDriver) => ({
  toValue,
  duration,
  easing: MOTION.easeExit,
  useNativeDriver,
});
