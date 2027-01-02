import React, { useState, useEffect, useRef, useCallback, memo } from 'react';
import { Text, TouchableOpacity, Animated, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Check } from 'lucide-react-native';
import { enterConfig } from '../theme/motion';
import { triggerHaptic } from '../utils/haptics';

const ProgressButton = memo(function ProgressButton({
  label,
  loadingLabel = 'A processar...',
  doneLabel = 'Concluído!',
  onPress,
  disabled = false,
  loading = false,
  duration = 360,
  resetDelay = 1000,
  colors = ['#00A859', '#00733D'],
  loadingColors = ['#0B1F16', '#06281A'],
  doneColors = ['#00C86B', '#008751'],
  disabledColors = ['#334155', '#1E293B'],
  progressBarColor = '#00B368',
  icon = null,
  style,
  contentStyle,
  textStyle,
  accessibilityLabel,
}) {
  const [phase, setPhase] = useState('idle'); // 'idle' | 'loading' | 'done'
  const progressAnim = useRef(new Animated.Value(0)).current;
  const resetTimerRef = useRef(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      progressAnim.stopAnimation();
    };
  }, [progressAnim]);

  const handlePress = useCallback(() => {
    if (disabled || loading || phase !== 'idle') return;
    triggerHaptic('light');
    setPhase('loading');
    progressAnim.setValue(0);

    Animated.timing(progressAnim, enterConfig(1, duration, false)).start(({ finished }) => {
      if (!finished || !mountedRef.current) return;
      triggerHaptic('success');
      setPhase('done');
      if (typeof onPress === 'function') {
        onPress();
      }

      resetTimerRef.current = setTimeout(() => {
        if (!mountedRef.current) return;
        setPhase('idle');
        progressAnim.setValue(0);
      }, resetDelay);
    });
  }, [disabled, loading, phase, progressAnim, duration, resetDelay, onPress]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const isLoading = phase === 'loading' || loading;
  const isDone = phase === 'done' && !loading;

  const activeColors = disabled
    ? disabledColors
    : isDone
      ? doneColors
      : isLoading
        ? loadingColors
        : colors;

  const currentLabel = isLoading ? loadingLabel : isDone ? doneLabel : label;

  return (
    <TouchableOpacity
      disabled={disabled || isLoading}
      activeOpacity={0.86}
      onPress={handlePress}
      style={[styles.wrap, disabled && styles.disabledWrap, style]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || currentLabel}
      accessibilityState={{ disabled: disabled || isLoading, busy: isLoading }}
    >
      <LinearGradient
        colors={activeColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.gradient, contentStyle]}
      >
        {isLoading && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.progressFill,
              { width: progressWidth, backgroundColor: progressBarColor },
            ]}
          />
        )}
        {isDone ? (
          <Check size={16} color="#FFFFFF" strokeWidth={2.6} />
        ) : (
          icon
        )}
        <Text style={[styles.text, textStyle]} numberOfLines={1}>
          {currentLabel}
        </Text>
      </LinearGradient>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  wrap: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  disabledWrap: {
    opacity: 0.5,
  },
  gradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 13,
    minHeight: 46,
    position: 'relative',
    overflow: 'hidden',
  },
  progressFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
  },
  text: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
});

export default ProgressButton;
