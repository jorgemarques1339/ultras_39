import React, { useState, useEffect, useRef, useCallback, memo } from 'react';
import { Text, TouchableOpacity, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Check, ShoppingBag } from 'lucide-react-native';
import { enterConfig } from '../../theme/motion';
import { triggerHaptic } from '../../utils/haptics';
import styles from './storeModalsStyles';

export const ProgressAddToCartButton = memo(function ProgressAddToCartButton({
  disabled,
  isOut,
  isCompactPhone,
  onConfirmAdd,
}) {
  const [phase, setPhase] = useState('idle'); // 'idle' | 'loading' | 'done'
  const progressAnim = useRef(new Animated.Value(0)).current;
  const resetTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      progressAnim.stopAnimation();
    };
  }, [progressAnim]);

  const handlePress = useCallback(() => {
    if (disabled || isOut || phase !== 'idle') return;
    triggerHaptic('light');
    setPhase('loading');
    progressAnim.setValue(0);

    Animated.timing(progressAnim, enterConfig(1, 380, false)).start(({ finished }) => {
      if (!finished) return;
      triggerHaptic('success');
      setPhase('done');
      if (onConfirmAdd) onConfirmAdd();

      resetTimerRef.current = setTimeout(() => {
        setPhase('idle');
        progressAnim.setValue(0);
      }, 1100);
    });
  }, [disabled, isOut, phase, progressAnim, onConfirmAdd]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const isLoading = phase === 'loading';
  const isDone = phase === 'done';

  return (
    <TouchableOpacity
      disabled={disabled || isOut || isLoading}
      activeOpacity={0.85}
      onPress={handlePress}
      style={[styles.addBtnWrap, isOut && { opacity: 0.5 }]}
      accessibilityRole="button"
      accessibilityLabel={
        isOut
          ? 'Esgotado'
          : isLoading
            ? 'A adicionar ao carrinho'
            : isDone
              ? 'Adicionado ao carrinho'
              : 'Adicionar ao Carrinho'
      }
    >
      <LinearGradient
        colors={
          isOut
            ? ['#334155', '#1E293B']
            : isDone
              ? ['#00C86B', '#008751']
              : isLoading
                ? ['#0B1F16', '#06281A']
                : ['#00A859', '#00733D']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.addBtnGradient,
          { overflow: 'hidden', position: 'relative' },
          isCompactPhone && { paddingHorizontal: 13, paddingVertical: 12, gap: 6 },
        ]}
      >
        {isLoading && (
          <Animated.View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: progressWidth,
              backgroundColor: '#00B368',
            }}
          />
        )}
        {isDone ? (
          <Check size={isCompactPhone ? 15 : 16} color="#FFFFFF" strokeWidth={2.6} />
        ) : (
          <ShoppingBag size={isCompactPhone ? 15 : 16} color="#FFFFFF" />
        )}
        <Text style={[styles.addBtnText, isCompactPhone && { fontSize: 12.5 }]}>
          {isOut
            ? 'Esgotado'
            : isLoading
              ? 'A adicionar...'
              : isDone
                ? 'Adicionado!'
                : 'Adicionar ao Carrinho'}
        </Text>
      </LinearGradient>
    </TouchableOpacity>
  );
});

export const ProgressWhatsAppButton = memo(function ProgressWhatsAppButton({
  submitting,
  onConfirm,
}) {
  const [phase, setPhase] = useState('idle'); // 'idle' | 'loading' | 'done'
  const progressAnim = useRef(new Animated.Value(0)).current;
  const resetTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      progressAnim.stopAnimation();
    };
  }, [progressAnim]);

  const handlePress = useCallback(() => {
    if (submitting || phase !== 'idle') return;
    triggerHaptic('light');
    setPhase('loading');
    progressAnim.setValue(0);

    Animated.timing(progressAnim, enterConfig(1, 380, false)).start(({ finished }) => {
      if (!finished) return;
      triggerHaptic('success');
      setPhase('done');
      if (onConfirm) onConfirm();

      resetTimerRef.current = setTimeout(() => {
        setPhase('idle');
        progressAnim.setValue(0);
      }, 1100);
    });
  }, [submitting, phase, progressAnim, onConfirm]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const isLoading = phase === 'loading' || submitting;
  const isDone = phase === 'done' && !submitting;

  return (
    <TouchableOpacity
      disabled={isLoading}
      activeOpacity={0.85}
      onPress={handlePress}
      style={[
        styles.nextBtn,
        {
          flex: 1,
          overflow: 'hidden',
          position: 'relative',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 7,
          backgroundColor: isLoading ? '#0B1F16' : isDone ? '#00C86B' : styles.nextBtn.backgroundColor,
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel={
        isLoading
          ? 'A preparar encomenda via WhatsApp'
          : isDone
            ? 'Encomenda iniciada no WhatsApp'
            : 'Encomendar via WhatsApp'
      }
    >
      {isLoading && (
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: progressWidth,
            backgroundColor: '#00B368',
          }}
        />
      )}
      {isDone && <Check size={15} color="#FFFFFF" strokeWidth={2.6} />}
      <Text style={styles.nextBtnText}>
        {isLoading
          ? 'A preparar...'
          : isDone
            ? 'Enviado!'
            : 'Encomendar via WhatsApp'}
      </Text>
    </TouchableOpacity>
  );
});
