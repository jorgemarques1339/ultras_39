import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { TriangleAlert, BellRing, X, ExternalLink } from 'lucide-react-native';
import { triggerHaptic } from '../utils/haptics';

export default function UrgentAlertPopupModal({
  alert,
  visible,
  isDark = true,
  onDismiss,
  onAction,
}) {
  if (!visible || !alert) return null;

  const isUrgent = alert.priority === 'urgent';
  const Icon = isUrgent ? TriangleAlert : BellRing;
  const accent = isUrgent ? '#FF5252' : '#00A859';

  const handleClose = () => {
    triggerHaptic('light');
    onDismiss && onDismiss(alert.id);
  };

  const handleAction = () => {
    triggerHaptic('medium');
    onDismiss && onDismiss(alert.id);
    if (alert.actionType && onAction) {
      onAction(alert.actionType);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={handleClose}
        />
        <LinearGradient
          colors={
            isDark
              ? ['#111D15', '#0B120D']
              : ['#FFFFFF', '#F3FAF6']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.card,
            isDark ? styles.cardDark : styles.cardLight,
          ]}
        >
          <View style={[styles.topAccentBar, { backgroundColor: accent }]} />

          <View style={styles.headerRow}>
            <View
              style={[
                styles.badgePill,
                isUrgent
                  ? (isDark ? styles.badgeUrgentDark : styles.badgeUrgentLight)
                  : (isDark ? styles.badgeNormalDark : styles.badgeNormalLight),
              ]}
            >
              <Icon size={13} color={accent} strokeWidth={2.5} />
              <Text style={[styles.badgeText, { color: accent }]}>
                {isUrgent ? 'ALERTA URGENTE' : 'AVISO OFICIAL'} · {alert.badge || 'G39'}
              </Text>
            </View>
            <TouchableOpacity
              onPress={handleClose}
              style={[styles.closeBtn, !isDark && styles.closeBtnLight]}
              accessibilityLabel="Fechar alerta"
            >
              <X size={16} color={isDark ? '#B7C7BE' : '#334155'} />
            </TouchableOpacity>
          </View>

          <Text
            style={[styles.title, !isDark && styles.titleLight]}
            maxFontSizeMultiplier={1.25}
          >
            {alert.title}
          </Text>

          {Boolean(alert.timeLabel) && (
            <Text
              style={[styles.timeText, !isDark && styles.timeTextLight]}
              maxFontSizeMultiplier={1.15}
            >
              {alert.timeLabel}
            </Text>
          )}

          <ScrollView
            style={styles.descScroll}
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            <Text
              style={[styles.desc, !isDark && styles.descLight]}
              maxFontSizeMultiplier={1.2}
            >
              {alert.description || alert.summary}
            </Text>
          </ScrollView>

          <View style={styles.actionsCol}>
            {Boolean(alert.actionLabel && alert.actionType) && (
              <TouchableOpacity
                style={[styles.primaryBtn, { backgroundColor: isUrgent ? '#00A859' : accent }]}
                onPress={handleAction}
                activeOpacity={0.86}
              >
                <Text style={styles.primaryBtnText}>{alert.actionLabel}</Text>
                <ExternalLink size={15} color="#FFFFFF" />
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.secondaryBtn, !isDark && styles.secondaryBtnLight]}
              onPress={handleClose}
              activeOpacity={0.85}
            >
              <Text style={[styles.secondaryBtnText, !isDark && styles.secondaryBtnTextLight]}>
                Entendido
              </Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    maxHeight: '86%',
    borderRadius: 22,
    padding: 20,
    paddingTop: 22,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 14 },
        shadowOpacity: 0.4,
        shadowRadius: 24,
      },
      android: {
        elevation: 14,
      },
      web: {
        boxShadow: '0 16px 40px rgba(0, 0, 0, 0.45)',
      },
    }),
  },
  cardDark: {
    borderColor: 'rgba(0, 168, 89, 0.35)',
  },
  cardLight: {
    borderColor: 'rgba(0, 135, 78, 0.22)',
  },
  topAccentBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 14,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  badgeUrgentDark: {
    backgroundColor: 'rgba(255, 82, 82, 0.14)',
    borderColor: 'rgba(255, 82, 82, 0.4)',
  },
  badgeUrgentLight: {
    backgroundColor: 'rgba(220, 38, 38, 0.08)',
    borderColor: 'rgba(220, 38, 38, 0.25)',
  },
  badgeNormalDark: {
    backgroundColor: 'rgba(0, 168, 89, 0.14)',
    borderColor: 'rgba(0, 168, 89, 0.4)',
  },
  badgeNormalLight: {
    backgroundColor: 'rgba(0, 135, 78, 0.08)',
    borderColor: 'rgba(0, 135, 78, 0.24)',
  },
  badgeText: {
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnLight: {
    backgroundColor: 'rgba(15, 23, 42, 0.06)',
  },
  title: {
    color: '#F4FAF6',
    fontSize: 18,
    fontWeight: '900',
    lineHeight: 24,
    marginBottom: 4,
  },
  titleLight: {
    color: '#0F1F16',
  },
  timeText: {
    color: '#7E9689',
    fontSize: 11.5,
    fontWeight: '700',
    marginBottom: 10,
  },
  timeTextLight: {
    color: '#64748B',
  },
  descScroll: {
    maxHeight: 200,
    marginBottom: 18,
  },
  desc: {
    color: '#C3D3CA',
    fontSize: 13.5,
    lineHeight: 20,
    fontWeight: '500',
  },
  descLight: {
    color: '#334155',
  },
  actionsCol: {
    gap: 9,
  },
  primaryBtn: {
    width: '100%',
    borderRadius: 13,
    paddingVertical: 13,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },
  secondaryBtn: {
    width: '100%',
    borderRadius: 13,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  secondaryBtnLight: {
    backgroundColor: 'rgba(15, 31, 22, 0.05)',
    borderColor: 'rgba(15, 31, 22, 0.12)',
  },
  secondaryBtnText: {
    color: '#E2ECE6',
    fontSize: 13,
    fontWeight: '700',
  },
  secondaryBtnTextLight: {
    color: '#1E293B',
  },
});
