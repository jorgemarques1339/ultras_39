import React, { useEffect, useRef, memo } from 'react';
import { View, Animated, StyleSheet, Platform } from 'react-native';

function SkeletonLoader({ isDark = true, variant = 'card' }) {
  const pulse = useRef(new Animated.Value(0.42)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.88,
          duration: 780,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(pulse, {
          toValue: 0.42,
          duration: 780,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [pulse]);

  const blockBg = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 135, 78, 0.09)';

  if (variant === 'chat') {
    return (
      <View style={styles.chatWrap}>
        <Animated.View style={[styles.chatBubbleLeft, { backgroundColor: blockBg, opacity: pulse }]} />
        <Animated.View style={[styles.chatBubbleRight, { backgroundColor: blockBg, opacity: pulse }]} />
        <Animated.View style={[styles.chatBubbleLeftShort, { backgroundColor: blockBg, opacity: pulse }]} />
      </View>
    );
  }

  return (
    <View style={styles.gridWrap}>
      <View style={styles.row}>
        <Animated.View style={[styles.cardBlock, { backgroundColor: blockBg, opacity: pulse }]} />
        <Animated.View style={[styles.cardBlock, { backgroundColor: blockBg, opacity: pulse }]} />
      </View>
      <Animated.View style={[styles.wideBlock, { backgroundColor: blockBg, opacity: pulse }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  gridWrap: {
    width: '100%',
    maxWidth: 320,
    gap: 10,
    marginTop: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  cardBlock: {
    flex: 1,
    height: 74,
    borderRadius: 16,
  },
  wideBlock: {
    width: '100%',
    height: 44,
    borderRadius: 14,
  },
  chatWrap: {
    width: '100%',
    maxWidth: 300,
    gap: 10,
    marginTop: 8,
  },
  chatBubbleLeft: {
    width: '78%',
    height: 36,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  chatBubbleRight: {
    width: '62%',
    height: 34,
    borderRadius: 16,
    alignSelf: 'flex-end',
  },
  chatBubbleLeftShort: {
    width: '54%',
    height: 32,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
});

export default memo(SkeletonLoader);
