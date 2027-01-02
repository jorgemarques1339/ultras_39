import React, { useEffect, useRef, memo } from 'react';
import { View, Animated, StyleSheet, Platform } from 'react-native';

function SkeletonLoader({ isDark = true, variant = 'card', count = 4 }) {
  const pulse = useRef(new Animated.Value(0.38)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.85,
          duration: 720,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(pulse, {
          toValue: 0.38,
          duration: 720,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [pulse]);

  const blockBg = isDark ? 'rgba(242, 239, 230, 0.09)' : 'rgba(15, 31, 22, 0.08)';
  const softBg = isDark ? 'rgba(242, 239, 230, 0.055)' : 'rgba(15, 31, 22, 0.05)';
  const rows = Array.from({ length: count }, (_, i) => i);

  if (variant === 'chat') {
    return (
      <View style={styles.chatWrap}>
        <Animated.View style={[styles.chatBubbleLeft, { backgroundColor: blockBg, opacity: pulse }]} />
        <Animated.View style={[styles.chatBubbleRight, { backgroundColor: blockBg, opacity: pulse }]} />
        <Animated.View style={[styles.chatBubbleLeftShort, { backgroundColor: blockBg, opacity: pulse }]} />
      </View>
    );
  }

  if (variant === 'list') {
    return (
      <View style={styles.listWrap}>
        {rows.map((idx) => (
          <Animated.View
            key={`sk-list-${idx}`}
            style={[styles.listCard, { backgroundColor: softBg, opacity: pulse }]}
          >
            <View style={[styles.listTopBar, { backgroundColor: blockBg }]} />
            <View style={styles.listTeamsRow}>
              <View style={[styles.listCircle, { backgroundColor: blockBg }]} />
              <View style={[styles.listScore, { backgroundColor: blockBg }]} />
              <View style={[styles.listCircle, { backgroundColor: blockBg }]} />
            </View>
            <View style={[styles.listBottomBar, { backgroundColor: blockBg }]} />
          </Animated.View>
        ))}
      </View>
    );
  }

  if (variant === 'table') {
    return (
      <View style={styles.tableWrap}>
        {rows.map((idx) => (
          <Animated.View
            key={`sk-table-${idx}`}
            style={[styles.tableRow, { backgroundColor: softBg, opacity: pulse }]}
          >
            <View style={[styles.tablePos, { backgroundColor: blockBg }]} />
            <View style={[styles.tableAvatar, { backgroundColor: blockBg }]} />
            <View style={[styles.tableName, { backgroundColor: blockBg }]} />
            <View style={[styles.tablePts, { backgroundColor: blockBg }]} />
          </Animated.View>
        ))}
      </View>
    );
  }

  if (variant === 'store') {
    return (
      <View style={styles.storeWrap}>
        {[0, 1].map((rowIdx) => (
          <View key={`sk-store-row-${rowIdx}`} style={styles.row}>
            <Animated.View style={[styles.storeCard, { backgroundColor: softBg, opacity: pulse }]}>
              <View style={[styles.storeImg, { backgroundColor: blockBg }]} />
              <View style={[styles.storeLineLong, { backgroundColor: blockBg }]} />
              <View style={[styles.storeLineShort, { backgroundColor: blockBg }]} />
            </Animated.View>
            <Animated.View style={[styles.storeCard, { backgroundColor: softBg, opacity: pulse }]}>
              <View style={[styles.storeImg, { backgroundColor: blockBg }]} />
              <View style={[styles.storeLineLong, { backgroundColor: blockBg }]} />
              <View style={[styles.storeLineShort, { backgroundColor: blockBg }]} />
            </Animated.View>
          </View>
        ))}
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
  listWrap: {
    width: '100%',
    gap: 12,
    paddingVertical: 4,
  },
  listCard: {
    borderRadius: 18,
    padding: 16,
    gap: 14,
  },
  listTopBar: {
    width: '48%',
    height: 12,
    borderRadius: 6,
  },
  listTeamsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  listCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  listScore: {
    width: 64,
    height: 22,
    borderRadius: 8,
  },
  listBottomBar: {
    width: '65%',
    height: 10,
    borderRadius: 5,
    alignSelf: 'center',
  },
  tableWrap: {
    width: '100%',
    gap: 8,
    paddingVertical: 4,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    gap: 10,
  },
  tablePos: {
    width: 20,
    height: 14,
    borderRadius: 4,
  },
  tableAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  tableName: {
    flex: 1,
    height: 14,
    borderRadius: 6,
  },
  tablePts: {
    width: 30,
    height: 14,
    borderRadius: 4,
  },
  storeWrap: {
    width: '100%',
    gap: 12,
    paddingHorizontal: 14,
    paddingTop: 10,
  },
  storeCard: {
    flex: 1,
    borderRadius: 18,
    padding: 10,
    gap: 8,
  },
  storeImg: {
    width: '100%',
    height: 130,
    borderRadius: 12,
  },
  storeLineLong: {
    width: '82%',
    height: 12,
    borderRadius: 6,
  },
  storeLineShort: {
    width: '45%',
    height: 12,
    borderRadius: 6,
  },
});

export default memo(SkeletonLoader);
