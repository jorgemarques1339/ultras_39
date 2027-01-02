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
    blur: 20,
    intensity: 38,
    rimInset: 20,
    glassStyle: 'regular',
    darkBg: 'rgba(11, 17, 13, 0.72)',
    darkBorder: 'rgba(242, 239, 230, 0.16)',
    darkGradient: [
      'rgba(242, 239, 230, 0.1)',
      'rgba(242, 239, 230, 0.015)',
      'rgba(0, 93, 53, 0.07)',
    ],
    lightBg: 'rgba(255, 255, 255, 0.78)',
    lightBorder: 'rgba(15, 31, 22, 0.1)',
    lightGradient: [
      'rgba(255, 255, 255, 0.9)',
      'rgba(255, 255, 255, 0.4)',
      'rgba(0, 135, 81, 0.04)',
    ],
  },
  pill: {
    radius: 999,
    blur: 26,
    intensity: 52,
    rimInset: 26,
    glassStyle: 'regular',
    darkBg: 'rgba(12, 18, 15, 0.64)',
    darkBorder: 'rgba(242, 239, 230, 0.2)',
    darkGradient: [
      'rgba(242, 239, 230, 0.18)',
      'rgba(242, 239, 230, 0.02)',
      'rgba(0, 135, 81, 0.08)',
    ],
    lightBg: 'rgba(255, 255, 255, 0.72)',
    lightBorder: 'rgba(255, 255, 255, 0.8)',
    lightGradient: [
      'rgba(255, 255, 255, 0.92)',
      'rgba(255, 255, 255, 0.35)',
      'rgba(0, 135, 81, 0.05)',
    ],
  },
  bar: {
    radius: 0,
    blur: 20,
    intensity: 44,
    rimInset: 0,
    glassStyle: 'regular',
    darkBg: 'rgba(9, 13, 11, 0.76)',
    darkBorder: 'rgba(242, 239, 230, 0.1)',
    darkGradient: [
      'rgba(242, 239, 230, 0.08)',
      'rgba(9, 13, 11, 0.14)',
      'rgba(0, 93, 53, 0.05)',
    ],
    lightBg: 'rgba(255, 255, 255, 0.8)',
    lightBorder: 'rgba(15, 31, 22, 0.08)',
    lightGradient: [
      'rgba(255, 255, 255, 0.92)',
      'rgba(255, 255, 255, 0.55)',
      'rgba(0, 135, 81, 0.03)',
    ],
  },
  menu: {
    radius: 32,
    blur: 30,
    intensity: 58,
    rimInset: 30,
    glassStyle: 'regular',
    darkBg: 'rgba(10, 15, 12, 0.78)',
    darkBorder: 'rgba(242, 239, 230, 0.2)',
    darkGradient: [
      'rgba(242, 239, 230, 0.14)',
      'rgba(11, 17, 13, 0.32)',
      'rgba(0, 93, 53, 0.16)',
    ],
    lightBg: 'rgba(255, 255, 255, 0.84)',
    lightBorder: 'rgba(255, 255, 255, 0.85)',
    lightGradient: [
      'rgba(255, 255, 255, 0.94)',
      'rgba(245, 247, 245, 0.6)',
      'rgba(0, 135, 81, 0.06)',
    ],
  },
  toast: {
    radius: 16,
    blur: 20,
    intensity: 42,
    rimInset: 18,
    glassStyle: 'regular',
    darkBg: 'rgba(11, 17, 13, 0.78)',
    darkBorder: 'rgba(242, 239, 230, 0.16)',
    darkGradient: [
      'rgba(242, 239, 230, 0.12)',
      'rgba(242, 239, 230, 0.015)',
      'rgba(0, 135, 81, 0.06)',
    ],
    lightBg: 'rgba(255, 255, 255, 0.84)',
    lightBorder: 'rgba(15, 31, 22, 0.1)',
    lightGradient: [
      'rgba(255, 255, 255, 0.94)',
      'rgba(255, 255, 255, 0.5)',
      'rgba(0, 135, 81, 0.04)',
    ],
  },
  urgent: {
    radius: 16,
    blur: 20,
    intensity: 42,
    rimInset: 18,
    glassStyle: 'regular',
    tint: 'rgba(239, 68, 68, 0.24)',
    darkBg: 'rgba(24, 12, 12, 0.82)',
    darkBorder: 'rgba(255, 82, 82, 0.5)',
    darkGradient: [
      'rgba(255, 82, 82, 0.18)',
      'rgba(24, 12, 12, 0.28)',
      'rgba(255, 82, 82, 0.08)',
    ],
    lightBg: 'rgba(255, 248, 248, 0.88)',
    lightBorder: 'rgba(220, 38, 38, 0.38)',
    lightGradient: [
      'rgba(255, 255, 255, 0.92)',
      'rgba(254, 242, 242, 0.6)',
      'rgba(239, 68, 68, 0.1)',
    ],
  },
  button: {
    radius: 999,
    blur: 18,
    intensity: 38,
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
            backdropFilter: `blur(${cfg.blur}px) saturate(200%) brightness(${isDark ? 1.06 : 1.03})`,
            WebkitBackdropFilter: `blur(${cfg.blur}px) saturate(200%) brightness(${isDark ? 1.06 : 1.03})`,
            boxShadow: isDark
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
        {variant !== 'bar' && (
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
      {variant !== 'bar' && (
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
