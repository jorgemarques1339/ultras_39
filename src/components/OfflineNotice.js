import React, { memo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { WifiOff } from 'lucide-react-native';

const OfflineNotice = memo(function OfflineNotice({
  message = 'Sem ligação. A exibir dados guardados em cache.',
  onRetry,
  retryLabel = 'Tentar de novo',
  isDark = true,
  style,
}) {
  const iconColor = isDark ? '#FFB74D' : '#B45309';

  return (
    <View
      style={[styles.container, !isDark && styles.containerLight, style]}
      accessibilityRole="alert"
    >
      <WifiOff size={13} color={iconColor} />
      <Text style={[styles.text, !isDark && styles.textLight]} numberOfLines={2}>
        {message}
      </Text>
      {typeof onRetry === 'function' && (
        <TouchableOpacity
          onPress={onRetry}
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel={retryLabel}
        >
          <Text style={[styles.retryText, !isDark && styles.retryTextLight]}>
            {retryLabel}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(255, 183, 77, 0.1)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 183, 77, 0.22)',
  },
  containerLight: {
    backgroundColor: 'rgba(217, 119, 6, 0.08)',
    borderBottomColor: 'rgba(217, 119, 6, 0.2)',
  },
  text: {
    flex: 1,
    color: '#FFB74D',
    fontSize: 11.5,
    fontWeight: '600',
  },
  textLight: {
    color: '#B45309',
  },
  retryText: {
    color: '#00E676',
    fontSize: 11.5,
    fontWeight: '800',
  },
  retryTextLight: {
    color: '#008751',
  },
});

export default OfflineNotice;
