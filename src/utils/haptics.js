import { Platform, Vibration } from 'react-native';

/**
 * Feedback háptico ligeiro multiplataforma (iOS, Android e Web) sem dependências externas.
 */
export function triggerHaptic(type = 'light') {
  try {
    const duration = type === 'success' ? 24 : type === 'medium' ? 16 : 10;
    if (Platform.OS === 'web') {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(duration);
      }
      return;
    }
    Vibration.vibrate(duration);
  } catch (_) {}
}
