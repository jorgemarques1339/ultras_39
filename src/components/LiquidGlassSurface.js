import React, { memo } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import {
  GlassView,
  isLiquidGlassAvailable,
  isGlassEffectAPIAvailable,
} from 'expo-glass-effect';

function checkNativeLiquidGlass() {
  if (Platform.OS !== 'ios') return false;
  try {
    return (
      typeof isGlassEffectAPIAvailable === 'function' &&
      typeof isLiquidGlassAvailable === 'function' &&
      isGlassEffectAPIAvailable() &&
      isLiquidGlassAvailable()
    );
  } catch (_) {
    return false;
  }
}

const USE_NATIVE_LIQUID_GLASS = checkNativeLiquidGlass();

const VARIANT_CONFIG = {
  card: {
    radius: 20,
    blur: 10,
    intensity: 22,
    rimInset: 20,
    glassStyle: 'regular',
    darkBg: 'rgba(11, 17, 13, 0.88)',
    darkBorder: 'rgba(242, 239, 230, 0.13)',
    darkGradient: [
      'rgba(242, 239, 230, 0.08)',
      'rgba(242, 239, 230, 0.015)',
      'rgba(11, 17, 13, 0.18)',
    ],
    lightBg: 'rgba(255, 255, 255, 0.9)',
    lightBorder: 'rgba(15, 23, 42, 0.09)',
    lightGradient: [
      'rgba(255, 255, 255, 0.96)',
      'rgba(248, 250, 252, 0.6)',
      'rgba(241, 245, 249, 0.45)',
    ],
  },
  pill: {
    radius: 999,
    blur: 14,
    intensity: 32,
    rimInset: 26,
    glassStyle: 'regular',
    darkBg: 'rgba(12, 16, 14, 0.8)',
    darkBorder: 'rgba(242, 239, 230, 0.16)',
    darkGradient: [
      'rgba(242, 239, 230, 0.14)',
      'rgba(242, 239, 230, 0.02)',
      'rgba(12, 16, 14, 0.2)',
    ],
    lightBg: 'rgba(255, 255, 255, 0.88)',
    lightBorder: 'rgba(15, 23, 42, 0.1)',
    lightGradient: [
      'rgba(255, 255, 255, 0.96)',
      'rgba(248, 250, 252, 0.52)',
      'rgba(241, 245, 249, 0.35)',
    ],
  },
  bar: {
    radius: 0,
    blur: 12,
    intensity: 26,
    rimInset: 0,
    glassStyle: 'regular',
    darkBg: '#0E1412',
    darkBorder: 'rgba(242, 239, 230, 0.08)',
    darkGradient: [
      'rgba(14, 20, 18, 0.2)',
      'rgba(14, 20, 18, 0.1)',
      'rgba(14, 20, 18, 0.05)',
    ],
    lightBg: 'rgba(255, 255, 255, 0.94)',
    lightBorder: 'rgba(15, 23, 42, 0.08)',
    lightGradient: [
      'rgba(255, 255, 255, 0.98)',
      'rgba(255, 255, 255, 0.86)',
      'rgba(248, 250, 252, 0.65)',
    ],
  },
  menu: {
    radius: 32,
    blur: 16,
    intensity: 36,
    rimInset: 30,
    glassStyle: 'regular',
    darkBg: 'rgba(10, 14, 12, 0.94)',
    darkBorder: 'rgba(242, 239, 230, 0.15)',
    darkGradient: [
      'rgba(242, 239, 230, 0.1)',
      'rgba(11, 15, 13, 0.45)',
      'rgba(10, 14, 12, 0.2)',
    ],
    lightBg: 'rgba(255, 255, 255, 0.94)',
    lightBorder: 'rgba(15, 23, 42, 0.1)',
    lightGradient: [
      'rgba(255, 255, 255, 0.98)',
      'rgba(248, 250, 252, 0.78)',
      'rgba(241, 245, 249, 0.5)',
    ],
  },
  toast: {
    radius: 16,
    blur: 10,
    intensity: 24,
    rimInset: 18,
    glassStyle: 'regular',
    darkBg: 'rgba(11, 15, 13, 0.9)',
    darkBorder: 'rgba(242, 239, 230, 0.13)',
    darkGradient: [
      'rgba(242, 239, 230, 0.09)',
      'rgba(242, 239, 230, 0.015)',
      'rgba(11, 15, 13, 0.2)',
    ],
    lightBg: 'rgba(255, 255, 255, 0.94)',
    lightBorder: 'rgba(15, 23, 42, 0.09)',
    lightGradient: [
      'rgba(255, 255, 255, 0.98)',
      'rgba(248, 250, 252, 0.72)',
      'rgba(241, 245, 249, 0.4)',
    ],
  },
  urgent: {
    radius: 16,
    blur: 10,
    intensity: 24,
    rimInset: 18,
    glassStyle: 'regular',
    tint: 'rgba(185, 28, 28, 0.42)',
    darkBg: 'rgba(32, 12, 13, 0.92)',
    darkBorder: 'rgba(255, 82, 82, 0.58)',
    darkGradient: [
      'rgba(220, 38, 38, 0.28)',
      'rgba(34, 12, 13, 0.55)',
      'rgba(185, 28, 28, 0.18)',
    ],
    lightBg: 'rgba(254, 236, 236, 0.93)',
    lightBorder: 'rgba(220, 38, 38, 0.46)',
    lightGradient: [
      'rgba(255, 245, 245, 0.94)',
      'rgba(254, 218, 218, 0.74)',
      'rgba(239, 68, 68, 0.14)',
    ],
  },
  button: {
    radius: 999,
    blur: 10,
    intensity: 22,
    rimInset: 10,
    glassStyle: 'clear',
    darkBg: 'rgba(18, 28, 23, 0.66)',
    darkBorder: 'rgba(242, 239, 230, 0.2)',
    darkGradient: [
      'rgba(242, 239, 230, 0.18)',
      'rgba(242, 239, 230, 0.02)',
      'rgba(0, 135, 81, 0.06)',
    ],
    lightBg: 'rgba(255, 255, 255, 0.78)',
    lightBorder: 'rgba(15, 31, 22, 0.12)',
    lightGradient: [
      'rgba(255, 255, 255, 0.95)',
      'rgba(255, 255, 255, 0.42)',
      'rgba(0, 135, 81, 0.04)',
    ],
  },
};

function LiquidGlassSurface({
  isDark = true,
  variant = 'card',
  borderRadius,
  glassEffectStyle,
  isInteractive = false,
  tintColor,
  hideTopHighlight = false,
  style,
  children,
  pointerEvents,
}) {
  const cfg = VARIANT_CONFIG[variant] || VARIANT_CONFIG.card;
  const radius = borderRadius !== undefined ? borderRadius : cfg.radius;
  const resolvedTint = tintColor !== undefined ? tintColor : cfg.tint;

  // 1) iOS com API nativa Liquid Glass (expo-glass-effect)
  if (USE_NATIVE_LIQUID_GLASS) {
    return (
      <GlassView
        pointerEvents={pointerEvents}
        glassEffectStyle={glassEffectStyle || cfg.glassStyle}
        colorScheme={isDark ? 'dark' : 'light'}
        isInteractive={isInteractive}
        tintColor={resolvedTint}
        style={[
          styles.surface,
          {
            borderRadius: radius,
            borderColor: isDark ? cfg.darkBorder : cfg.lightBorder,
            borderWidth: variant === 'bar' ? 0 : StyleSheet.hairlineWidth * 1.5,
          },
          style,
        ]}
      >
        {children}
      </GlassView>
    );
  }

  // 2) Web: Liquid Glass via CSS backdrop-filter + refração ótica multi-camada
  if (Platform.OS === 'web') {
    return (
      <View
        pointerEvents={pointerEvents}
        style={[
          styles.surface,
          {
            borderRadius: radius,
            backgroundColor: resolvedTint || (isDark ? cfg.darkBg : cfg.lightBg),
            borderColor: isDark ? cfg.darkBorder : cfg.lightBorder,
            borderWidth: variant === 'bar' ? 0 : 1,
            backdropFilter: `blur(${cfg.blur}px) saturate(150%)`,
            WebkitBackdropFilter: `blur(${cfg.blur}px) saturate(150%)`,
            boxShadow:
              variant === 'bar' || hideTopHighlight
                ? 'none'
                : isDark
                  ? 'inset 0 1px 0 rgba(255, 255, 255, 0.24), inset 0 -1px 0 rgba(0, 0, 0, 0.25)'
                  : 'inset 0 1px 0 rgba(255, 255, 255, 0.92), inset 0 -1px 0 rgba(15, 31, 22, 0.06)',
          },
          style,
        ]}
      >
        <LinearGradient
          colors={isDark ? cfg.darkGradient : cfg.lightGradient}
          start={{ x: 0.08, y: 0 }}
          end={{ x: 0.92, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        {variant !== 'bar' && !hideTopHighlight && (
          <View
            pointerEvents="none"
            style={[
              styles.topRim,
              {
                left: cfg.rimInset,
                right: cfg.rimInset,
                backgroundColor: isDark
                  ? 'rgba(242, 239, 230, 0.34)'
                  : 'rgba(255, 255, 255, 0.98)',
              },
            ]}
          />
        )}
        {variant !== 'bar' && (
          <View
            pointerEvents="none"
            style={[
              styles.bottomRim,
              {
                left: cfg.rimInset + 8,
                right: cfg.rimInset + 8,
                backgroundColor: isDark
                  ? 'rgba(0, 0, 0, 0.28)'
                  : 'rgba(15, 31, 22, 0.06)',
              },
            ]}
          />
        )}
        {children}
      </View>
    );
  }

  // 3) Android e iOS sem API Liquid Glass: BlurView nativo (expo-blur) + refração ótica
  return (
    <BlurView
      pointerEvents={pointerEvents}
      intensity={cfg.intensity}
      tint={isDark ? 'dark' : 'light'}
      blurMethod="dimezisBlurViewSdk31Plus"
      blurReductionFactor={4}
      style={[
        styles.surface,
        {
          borderRadius: radius,
          backgroundColor: resolvedTint || (isDark ? cfg.darkBg : cfg.lightBg),
          borderColor: isDark ? cfg.darkBorder : cfg.lightBorder,
          borderWidth: variant === 'bar' ? 0 : 1,
        },
        style,
      ]}
    >
      <LinearGradient
        colors={isDark ? cfg.darkGradient : cfg.lightGradient}
        start={{ x: 0.08, y: 0 }}
        end={{ x: 0.92, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      {variant !== 'bar' && !hideTopHighlight && (
        <View
          pointerEvents="none"
          style={[
            styles.topRim,
            {
              left: cfg.rimInset,
              right: cfg.rimInset,
              backgroundColor: isDark
                ? 'rgba(242, 239, 230, 0.32)'
                : 'rgba(255, 255, 255, 0.95)',
            },
          ]}
        />
      )}
      {variant !== 'bar' && (
        <View
          pointerEvents="none"
          style={[
            styles.bottomRim,
            {
              left: cfg.rimInset + 8,
              right: cfg.rimInset + 8,
              backgroundColor: isDark
                ? 'rgba(0, 0, 0, 0.28)'
                : 'rgba(15, 31, 22, 0.06)',
            },
          ]}
        />
      )}
      {children}
    </BlurView>
  );
}

const styles = StyleSheet.create({
  surface: {
    overflow: 'hidden',
    position: 'relative',
  },
  topRim: {
    position: 'absolute',
    top: 0,
    height: 1,
    zIndex: 1,
  },
  bottomRim: {
    position: 'absolute',
    bottom: 0,
    height: 1,
    zIndex: 1,
  },
});

export { USE_NATIVE_LIQUID_GLASS };
export default memo(LiquidGlassSurface);
