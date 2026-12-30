import React, { memo } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  Platform,
} from 'react-native';
import { X, Wrench, ChevronRight } from 'lucide-react-native';
import { RETRO_FONTS, RETRO_UI } from '../theme/colors';
import { GlassChantsIcon } from './QuickShortcutsIcons';
import { triggerHaptic } from '../utils/haptics';
import SwipeDownSheet from './SwipeDownSheet';

function ChantsModal({ visible, onClose, isDark = true }) {
  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={[styles.overlay, !isDark && styles.overlayLight]}>
        <SwipeDownSheet
          onDismiss={onClose}
          isDark={isDark}
          showHandle={false}
          style={[styles.container, !isDark && styles.containerLight]}
        >
          {/* Brilho radial verde subtil no topo */}
          <View
            style={[styles.topRadialGlow, !isDark && styles.topRadialGlowLight]}
            pointerEvents="none"
          />

          {/* Header Glass + Tipografia Retro-Ultra */}
          <View style={[styles.header, !isDark && styles.headerLight]}>
            <View style={[styles.grabberPill, !isDark && styles.grabberPillLight]} />
            <View style={styles.headerTopRow}>
              <View style={styles.headerLeft}>
                <View style={styles.headerIconBadge}>
                  <GlassChantsIcon size={28} isDark={isDark} />
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={[styles.headerSubtitle, !isDark && styles.headerSubtitleLight]} numberOfLines={1}>
                    CANCIONEIRO DA BANCADA
                  </Text>
                  <Text style={[styles.headerTitle, !isDark && styles.headerTitleLight]} numberOfLines={1}>
                    Cânticos Grupo 39
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={() => {
                  triggerHaptic('light');
                  onClose();
                }}
                style={[styles.closeBtn, !isDark && styles.closeBtnLight]}
                activeOpacity={0.75}
                accessibilityLabel="Fechar Cânticos"
              >
                <X size={18} color={isDark ? '#FFFFFF' : '#0E1712'} strokeWidth={2.2} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Estado Em Construção Glassmorphism */}
          <View style={styles.bodyCenter}>
            <View style={[styles.emptyCard, !isDark && styles.emptyCardLight]}>
              <View style={[styles.emptyIconWrap, !isDark && styles.emptyIconWrapLight]}>
                <Wrench size={30} color={isDark ? '#10B981' : '#008751'} strokeWidth={2} />
              </View>

              <View style={[styles.statusBadge, !isDark && styles.statusBadgeLight]}>
                <Text style={[styles.statusBadgeText, !isDark && styles.statusBadgeTextLight]}>
                  EM CONSTRUÇÃO
                </Text>
              </View>

              <Text style={[styles.emptyTitle, !isDark && styles.headerTitleLight]}>
                Cânticos em Construção
              </Text>
              <Text style={[styles.emptySubtitle, !isDark && styles.descLight]}>
                Estamos a preparar os cânticos oficiais do Grupo 39 para apoiarmos juntos na bancada. Em breve disponível aqui!
              </Text>

              <Pressable
                onPress={() => {
                  triggerHaptic('light');
                  onClose();
                }}
                style={({ pressed }) => [
                  styles.ctaTouchable,
                  pressed && styles.ctaPressed,
                ]}
              >
                <View style={styles.ctaBtn}>
                  <Text style={styles.ctaText}>Voltar ao Início</Text>
                  <ChevronRight size={16} color="#05120B" strokeWidth={2.4} />
                </View>
              </Pressable>
            </View>
          </View>
        </SwipeDownSheet>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    justifyContent: 'flex-end',
  },
  overlayLight: {
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#090D0B',
    overflow: 'hidden',
    position: 'relative',
  },
  containerLight: {
    backgroundColor: '#F4F9F6',
  },
  topRadialGlow: {
    position: 'absolute',
    top: -40,
    left: 0,
    right: 0,
    height: 260,
    zIndex: 0,
    ...Platform.select({
      web: {
        backgroundImage: 'radial-gradient(ellipse at top, rgba(16, 185, 129, 0.14), transparent 65%)',
      },
      default: {
        backgroundColor: 'rgba(16, 185, 129, 0.05)',
      },
    }),
  },
  topRadialGlowLight: {
    ...Platform.select({
      web: {
        backgroundImage: 'radial-gradient(ellipse at top, rgba(16, 185, 129, 0.14), transparent 65%)',
      },
      default: {
        backgroundColor: 'rgba(16, 185, 129, 0.06)',
      },
    }),
  },
  header: {
    paddingHorizontal: 18,
    paddingTop: Platform.OS === 'ios' ? 54 : 16,
    paddingBottom: 15,
    backgroundColor: 'rgba(9, 13, 11, 0.88)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(16, 185, 129, 0.22)',
    zIndex: 2,
    ...Platform.select({
      web: {
        paddingTop: 'max(16px, calc(env(safe-area-inset-top, 0px) + 10px))',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
      },
    }),
  },
  headerLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderBottomColor: 'rgba(16, 185, 129, 0.2)',
  },
  grabberPill: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignSelf: 'center',
    marginBottom: 10,
  },
  grabberPillLight: {
    backgroundColor: 'rgba(15, 31, 22, 0.16)',
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    minWidth: 0,
  },
  headerIconBadge: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: RETRO_FONTS.display,
    fontSize: 21,
    fontWeight: '400',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: '#FFFFFF',
  },
  headerTitleLight: {
    color: '#0E1712',
  },
  headerSubtitle: {
    fontFamily: RETRO_FONTS.mono,
    fontSize: 9.5,
    fontWeight: '800',
    color: '#10B981',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 1,
  },
  headerSubtitleLight: {
    color: '#008751',
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(18, 28, 23, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderColor: 'rgba(15, 31, 22, 0.14)',
  },
  bodyCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
    zIndex: 1,
  },
  emptyCard: {
    width: '100%',
    maxWidth: 420,
    paddingVertical: 30,
    paddingHorizontal: 22,
    alignItems: 'center',
    ...RETRO_UI.cardDark,
  },
  emptyCardLight: {
    ...RETRO_UI.cardLight,
  },
  emptyIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 14,
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyIconWrapLight: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderColor: 'rgba(16, 185, 129, 0.32)',
  },
  statusBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 12,
  },
  statusBadgeLight: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderColor: 'rgba(16, 185, 129, 0.32)',
  },
  statusBadgeText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#10B981',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  statusBadgeTextLight: {
    color: '#008751',
  },
  emptyTitle: {
    fontFamily: RETRO_FONTS.display,
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '400',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtitle: {
    color: '#B8C8BF',
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 18,
  },
  descLight: {
    color: '#475E52',
  },
  ctaTouchable: {
    width: '100%',
  },
  ctaPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  ctaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    paddingHorizontal: 16,
    backgroundColor: '#10B981',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
  },
  ctaText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#05120B',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
});

export default memo(ChantsModal);
