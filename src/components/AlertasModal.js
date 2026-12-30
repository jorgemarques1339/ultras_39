import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
} from 'react-native';
import {
  X,
  Bell,
  BellRing,
  IdCard,
  Flame,
  ShoppingBag,
  MapPin,
  ChevronRight,
  CheckCheck,
  CircleCheckBig,
  Send,
  Clock,
  Pin,
} from 'lucide-react-native';
import { COLORS, DARK_ICON_BOX, LIGHT_ICON_BOX, RETRO_FONTS, RETRO_UI } from '../theme/colors';
import SwipeDownSheet from './SwipeDownSheet';
import { useAlerts } from '../context/AlertsContext';
import {
  isNotificationSupported,
  getNotificationPermission,
  requestNotificationPermission,
  sendSmartphoneNotification,
} from '../services/notificationService';

const CATEGORY_FILTERS = [
  { id: 'all', label: 'Todos' },
  { id: 'jogo', label: 'Dia de Jogo' },
  { id: 'bancada', label: 'Bancada' },
  { id: 'quota', label: 'Quotas' },
  { id: 'loja', label: 'Loja' },
];

function getAlertVisuals(alert, isDark) {
  switch (alert.category) {
    case 'jogo':
      return {
        Icon: MapPin,
        accent: '#FF6B6B',
        badgeBg: isDark ? 'rgba(255, 82, 82, 0.2)' : 'rgba(220, 38, 38, 0.1)',
        badgeText: isDark ? '#FF9A9A' : '#C62828',
      };
    case 'bancada':
      return {
        Icon: Flame,
        accent: '#00E676',
        badgeBg: isDark ? 'rgba(0, 179, 104, 0.2)' : 'rgba(0, 135, 78, 0.1)',
        badgeText: isDark ? '#00E676' : '#00874E',
      };
    case 'quota':
      return {
        Icon: IdCard,
        accent: '#00B368',
        badgeBg: isDark ? 'rgba(0, 179, 104, 0.18)' : 'rgba(0, 135, 78, 0.1)',
        badgeText: isDark ? '#00E676' : '#00874E',
      };
    case 'loja':
      return {
        Icon: ShoppingBag,
        accent: '#38BDF8',
        badgeBg: isDark ? 'rgba(56, 189, 248, 0.18)' : 'rgba(2, 132, 199, 0.1)',
        badgeText: isDark ? '#7DD3FC' : '#0369A1',
      };
    default:
      return {
        Icon: Bell,
        accent: COLORS.primaryLight,
        badgeBg: isDark ? 'rgba(0, 179, 104, 0.18)' : 'rgba(0, 135, 78, 0.1)',
        badgeText: isDark ? COLORS.primaryLight : '#00874E',
      };
  }
}

export default function AlertasModal({
  visible,
  onClose,
  onSelectAction,
  isDark = true,
}) {
  const {
    alerts,
    unreadCount,
    selectedCategoryFilter,
    markAsRead,
    markAllAsRead,
  } = useAlerts();

  const [activeFilter, setActiveFilter] = useState('all');
  const [permStatus, setPermStatus] = useState('default');

  useEffect(() => {
    if (visible) {
      setActiveFilter(selectedCategoryFilter || 'all');
      setPermStatus(getNotificationPermission());
    }
  }, [visible, selectedCategoryFilter]);

  const filteredAlerts = useMemo(() => {
    const base =
      activeFilter === 'all'
        ? alerts
        : alerts.filter((a) => a.category === activeFilter);
    return [...base].sort((a, b) => {
      if (Boolean(b.pinned) !== Boolean(a.pinned)) {
        return Number(Boolean(b.pinned)) - Number(Boolean(a.pinned));
      }
      if (a.isRead !== b.isRead) {
        return Number(a.isRead) - Number(b.isRead);
      }
      return 0;
    });
  }, [alerts, activeFilter]);

  const handleActivatePush = async () => {
    const res = await requestNotificationPermission();
    setPermStatus(res);
    if (res === 'granted') {
      sendSmartphoneNotification('🟢⚪️ Alertas Grupo 39 Ativos!', {
        body: 'Receberás comunicados da claque, avisos de dia de jogo e golos no teu smartphone.',
      });
    }
  };

  const handleTestNotification = async () => {
    await sendSmartphoneNotification('⚽️ GOLO DO RIO AVE FC!', {
      body: 'Golaço nos Arcos! A Bancada Poente do Grupo 39 em festa!',
      tag: 'test-goal',
    });
  };

  const handleCardPress = (item) => {
    if (!item.isRead) {
      markAsRead(item.id);
    }
  };

  const handleActionPress = (item) => {
    markAsRead(item.id);
    onClose();
    if (onSelectAction && item.actionType) {
      onSelectAction(item.actionType, item);
    }
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <SwipeDownSheet
          onDismiss={onClose}
          isDark={isDark}
          showHandle={false}
          style={[styles.modalContent, !isDark && styles.modalContentLight]}
        >
          {/* Brilho radial esmeralda subtil no topo */}
          <View
            pointerEvents="none"
            style={[styles.topRadialGlow, !isDark && styles.topRadialGlowLight]}
          />

          {/* Header Unificado */}
          <View style={[styles.modalHeader, !isDark && styles.modalHeaderLight]}>
            <View style={styles.headerTitleRow}>
              <View style={[styles.headerIconWrapper, !isDark && styles.headerIconWrapperLight]}>
                <Bell size={18} color={isDark ? COLORS.primaryLight : '#00874E'} />
              </View>
              <View style={styles.headerTextCol}>
                <View style={styles.headerTitleLine}>
                  <Text style={[styles.headerTitle, !isDark && styles.textDark]} numberOfLines={1}>
                    Alertas & Comunicados
                  </Text>
                  {unreadCount > 0 && (
                    <View style={styles.headerUnreadPill}>
                      <Text style={styles.headerUnreadText}>{unreadCount} novos</Text>
                    </View>
                  )}
                </View>
                <Text style={[styles.headerSubtitle, !isDark && styles.textMutedDark]} numberOfLines={1}>
                  Central Oficial do Grupo 39
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.closeButton, !isDark && styles.closeButtonLight]}
              onPress={onClose}
              activeOpacity={0.7}
              accessibilityLabel="Fechar alertas"
            >
              <X size={18} color={isDark ? '#FFF' : '#333'} />
            </TouchableOpacity>
          </View>

          {/* Barra de Filtros + Marcar Todos como Lidos */}
          <View style={[styles.filtersBar, !isDark && styles.filtersBarLight]}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filtersScrollContent}
            >
              {CATEGORY_FILTERS.map((cat) => {
                const isSelected = activeFilter === cat.id;
                const count =
                  cat.id === 'all'
                    ? alerts.length
                    : alerts.filter((a) => a.category === cat.id).length;
                if (cat.id !== 'all' && count === 0) return null;

                return (
                  <TouchableOpacity
                    key={cat.id}
                    style={[
                      styles.filterChip,
                      !isDark && styles.filterChipLight,
                      isSelected && styles.filterChipActive,
                    ]}
                    onPress={() => setActiveFilter(cat.id)}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        !isDark && styles.filterChipTextLight,
                        isSelected && styles.filterChipTextActive,
                      ]}
                    >
                      {cat.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {unreadCount > 0 && (
              <TouchableOpacity
                style={[styles.markAllBtn, !isDark && styles.markAllBtnLight]}
                onPress={markAllAsRead}
                activeOpacity={0.75}
              >
                <CheckCheck size={13} color={isDark ? '#00E676' : '#00874E'} />
                <Text style={[styles.markAllText, !isDark && { color: '#00874E' }]}>
                  Ler todos
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Corpo Scrollável */}
          <ScrollView
            style={styles.scrollArea}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Lista de Comunicados */}
            {filteredAlerts.map((item) => {
              const { Icon, accent, badgeBg, badgeText } = getAlertVisuals(item, isDark);

              return (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.alertCard,
                    !isDark && styles.alertCardLight,
                    !item.isRead && styles.alertCardUnread,
                    !item.isRead && !isDark && styles.alertCardUnreadLight,
                    { borderLeftColor: accent },
                  ]}
                  onPress={() => handleCardPress(item)}
                  activeOpacity={0.88}
                >
                  <View style={styles.cardTopRow}>
                    <View style={styles.cardBadgesGroup}>
                      <View style={[styles.cardBadge, { backgroundColor: badgeBg }]}>
                        <Text style={[styles.cardBadgeText, { color: badgeText }]}>
                          {item.badge}
                        </Text>
                      </View>
                      {item.pinned && (
                        <View style={[styles.pinnedChip, !isDark && styles.pinnedChipLight]}>
                          <Pin size={9} color={isDark ? '#D5E4DC' : '#4A5D53'} />
                          <Text style={[styles.pinnedChipText, !isDark && styles.textMutedDark]}>
                            Fixado
                          </Text>
                        </View>
                      )}
                      {!item.isRead && (
                        <View style={styles.unreadDotPill}>
                          <View style={[styles.unreadDot, { backgroundColor: accent }]} />
                          <Text style={[styles.unreadLabel, { color: badgeText }]}>Novo</Text>
                        </View>
                      )}
                    </View>

                    <View style={styles.cardTimeRow}>
                      <Clock size={10} color={isDark ? '#7E9187' : '#6A7E74'} />
                      <Text style={[styles.cardTimeText, !isDark && styles.textMutedDark]}>
                        {item.timeLabel}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.cardTitleRow}>
                    <Icon size={15} color={accent} style={{ marginTop: 2 }} />
                    <Text style={[styles.cardTitle, !isDark && styles.textDark]}>
                      {item.title}
                    </Text>
                  </View>

                  <Text style={[styles.cardDesc, !isDark && styles.cardDescLight]}>
                    {item.description}
                  </Text>

                  {item.actionLabel && (
                    <TouchableOpacity
                      style={[styles.cardActionBtn, !isDark && styles.cardActionBtnLight]}
                      onPress={() => handleActionPress(item)}
                      activeOpacity={0.8}
                    >
                      <Text style={[styles.cardActionText, !isDark && { color: '#00874E' }]}>
                        {item.actionLabel}
                      </Text>
                      <ChevronRight size={14} color={isDark ? COLORS.primaryLight : '#00874E'} />
                    </TouchableOpacity>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Footer */}
          <View style={[styles.modalFooter, !isDark && styles.modalFooterLight]}>
            <TouchableOpacity
              style={styles.closeFooterBtn}
              onPress={onClose}
              activeOpacity={0.85}
            >
              <Text style={styles.closeFooterBtnText}>Fechar</Text>
            </TouchableOpacity>
          </View>
        </SwipeDownSheet>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.78)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 14,
  },
  modalContent: {
    width: '100%',
    maxWidth: 450,
    maxHeight: '88%',
    backgroundColor: 'rgba(9, 13, 11, 0.92)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    overflow: 'hidden',
    position: 'relative',
    ...Platform.select({
      web: {
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.1), 0 16px 40px rgba(0, 0, 0, 0.55)',
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.45,
        shadowRadius: 16,
        elevation: 8,
      },
    }),
  },
  modalContentLight: {
    backgroundColor: 'rgba(244, 249, 246, 0.95)',
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  topRadialGlow: {
    position: 'absolute',
    top: -60,
    left: '10%',
    right: '10%',
    height: 150,
    borderRadius: 999,
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    ...Platform.select({
      web: {
        filter: 'blur(42px)',
      },
    }),
  },
  topRadialGlowLight: {
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: 'rgba(9, 13, 11, 0.65)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(16, 185, 129, 0.22)',
    ...Platform.select({
      web: {
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
      },
    }),
  },
  modalHeaderLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    borderBottomColor: 'rgba(16, 185, 129, 0.2)',
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    marginRight: 8,
  },
  headerIconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerIconWrapperLight: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderColor: 'rgba(16, 185, 129, 0.32)',
  },
  headerTextCol: {
    flex: 1,
  },
  headerTitleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  headerTitle: {
    fontFamily: RETRO_FONTS.display,
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '400',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  headerUnreadPill: {
    backgroundColor: 'rgba(255, 82, 82, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 118, 118, 0.45)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },
  headerUnreadText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#FF9A9A',
    fontSize: 9,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  headerSubtitle: {
    fontFamily: RETRO_FONTS.mono,
    color: '#10B981',
    fontSize: 10,
    marginTop: 1,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(18, 28, 23, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderColor: 'rgba(16, 185, 129, 0.28)',
  },
  filtersBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(16, 185, 129, 0.14)',
    backgroundColor: 'rgba(9, 13, 11, 0.45)',
    gap: 8,
  },
  filtersBarLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.55)',
    borderBottomColor: 'rgba(16, 185, 129, 0.14)',
  },
  filtersScrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  filterChip: {
    paddingHorizontal: 11,
    paddingVertical: 5.5,
    borderRadius: 10,
    backgroundColor: 'rgba(18, 28, 23, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    ...Platform.select({
      web: {
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
      },
    }),
  },
  filterChipLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    borderColor: 'rgba(16, 185, 129, 0.25)',
  },
  filterChipActive: {
    backgroundColor: '#10B981',
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  filterChipText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#B8C8BF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  filterChipTextLight: {
    color: '#4A5D53',
  },
  filterChipTextActive: {
    color: '#05120B',
    fontWeight: '900',
  },
  markAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5.5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    flexShrink: 0,
  },
  markAllBtnLight: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderColor: 'rgba(16, 185, 129, 0.35)',
  },
  markAllText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 9.5,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  scrollArea: {
    flexGrow: 0,
  },
  scrollContent: {
    padding: 14,
    gap: 11,
  },
  pushCompactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    ...RETRO_UI.cardDark,
    borderRadius: 12,
  },
  pushCompactCardLight: {
    ...RETRO_UI.cardLight,
    borderRadius: 12,
  },
  pushLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    flex: 1,
  },
  pushIconCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    ...DARK_ICON_BOX,
  },
  pushIconCircleLight: {
    ...LIGHT_ICON_BOX,
    borderRadius: 15,
  },
  pushTextCol: {
    flex: 1,
  },
  pushTitle: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '800',
  },
  pushSub: {
    color: '#B5C8BE',
    fontSize: 10,
    marginTop: 1,
  },
  pushEnableBtn: {
    ...RETRO_UI.btnPrimary,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  pushEnableText: {
    ...RETRO_UI.btnPrimaryText,
    fontSize: 10,
  },
  pushTestBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.42)',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 2,
  },
  pushTestBtnLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#008751',
  },
  pushTestText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 9.5,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  alertCard: {
    ...RETRO_UI.cardDark,
    borderRadius: 16,
    padding: 14,
    borderLeftWidth: 3.5,
  },
  alertCardLight: {
    ...RETRO_UI.cardLight,
    borderRadius: 16,
    borderLeftWidth: 3.5,
  },
  alertCardUnread: {
    borderColor: 'rgba(16, 185, 129, 0.5)',
    ...Platform.select({
      web: {
        backgroundImage: 'linear-gradient(180deg, rgba(16, 185, 129, 0.2) 0%, rgba(12, 20, 16, 0.72) 100%)',
        boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.14), 0 4px 16px rgba(16, 185, 129, 0.14)',
      },
    }),
  },
  alertCardUnreadLight: {
    backgroundColor: 'rgba(235, 249, 241, 0.9)',
    borderColor: 'rgba(16, 185, 129, 0.45)',
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 8,
  },
  cardBadgesGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
    flex: 1,
  },
  cardBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  cardBadgeText: {
    fontFamily: RETRO_FONTS.mono,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  pinnedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 6.5,
    paddingVertical: 2.5,
    borderRadius: 6,
  },
  pinnedChipLight: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  pinnedChipText: {
    color: '#D5E4DC',
    fontSize: 9,
    fontWeight: '700',
  },
  unreadDotPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  unreadDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  unreadLabel: {
    fontSize: 9.5,
    fontWeight: '800',
  },
  cardTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  cardTimeText: {
    color: '#8EA398',
    fontSize: 10,
    fontWeight: '600',
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
    marginBottom: 5,
  },
  cardTitle: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 16,
    fontWeight: '400',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    flex: 1,
    lineHeight: 20,
  },
  cardDesc: {
    color: '#C5D5CC',
    fontSize: 12,
    lineHeight: 17.5,
  },
  cardDescLight: {
    color: '#495E52',
  },
  cardActionBtn: {
    ...RETRO_UI.btnGhost,
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
  },
  cardActionBtnLight: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderColor: 'rgba(16, 185, 129, 0.35)',
    ...Platform.select({
      web: {
        backgroundImage: 'none',
        boxShadow: 'none',
      },
    }),
  },
  cardActionText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#10B981',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  modalFooter: {
    padding: 13,
    backgroundColor: 'rgba(9, 13, 11, 0.55)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(16, 185, 129, 0.18)',
  },
  modalFooterLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.65)',
    borderTopColor: 'rgba(16, 185, 129, 0.18)',
  },
  closeFooterBtn: {
    ...RETRO_UI.btnPrimary,
    paddingVertical: 11,
    alignItems: 'center',
  },
  closeFooterBtnText: {
    ...RETRO_UI.btnPrimaryText,
    fontSize: 12,
  },
  textDark: {
    color: '#112219',
  },
  textMutedDark: {
    color: '#5E7266',
  },
});
