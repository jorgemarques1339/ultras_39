import React, { memo } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Pressable,
  ScrollView,
  StyleSheet,
  Platform,
} from 'react-native';
import { X, Newspaper, Wrench, ChevronRight } from 'lucide-react-native';
import { triggerHaptic } from '../utils/haptics';
import SwipeDownSheet from './SwipeDownSheet';
import { GlassMagazineIcon } from './QuickShortcutsIcons';
import { RETRO_FONTS, RETRO_UI } from '../theme/colors';

function MagazineModal({ visible, onClose, isDark = true }) {
  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={[styles.backdrop, !isDark && styles.backdropLight]}>
        <SwipeDownSheet
          onDismiss={onClose}
          isDark={isDark}
          showHandle={false}
          style={[
            styles.sheet,
            isDark ? styles.sheetDark : styles.sheetLight,
          ]}
        >
          {/* Brilho radial verde subtil no topo */}
          <View
            style={[styles.topRadialGlow, !isDark && styles.topRadialGlowLight]}
            pointerEvents="none"
          />

          {/* Cabeçalho Glass + Tipografia Retro-Ultra */}
          <View style={[styles.glassHeader, !isDark && styles.glassHeaderLight]}>
            <View style={[styles.grabberPill, !isDark && styles.grabberPillLight]} />
            <View style={styles.headerTopRow}>
              <View style={styles.headerTitleGroup}>
                <View style={styles.appleIconPill}>
                  <GlassMagazineIcon size={28} isDark={isDark} />
                </View>
                <View>
                  <Text style={[styles.eyebrow, !isDark && styles.eyebrowLight]}>
                    GRUPO 39 · REVISTA OFICIAL
                  </Text>
                  <Text style={[styles.largeTitle, !isDark && styles.largeTitleLight]}>
                    Magazine
                  </Text>
                </View>
              </View>

              <View style={styles.headerRight}>
                <View style={[styles.countPill, !isDark && styles.countPillLight]}>
                  <Text style={[styles.countPillText, !isDark && styles.countPillTextLight]}>
                    Em breve
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => {
                    triggerHaptic('light');
                    onClose();
                  }}
                  style={[styles.closeGlassBtn, !isDark && styles.closeGlassBtnLight]}
                  accessibilityLabel="Fechar Magazine"
                >
                  <X size={18} color={isDark ? '#FFFFFF' : '#0E1712'} strokeWidth={2.2} />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Corpo Glassmorphism */}
          <ScrollView
            style={styles.bodyScroll}
            contentContainerStyle={[styles.bodyContent, styles.bodyContentEmpty]}
            showsVerticalScrollIndicator={false}
          >
            <View
              style={[
                styles.emptyCard,
                isDark ? styles.cardDark : styles.cardLight,
              ]}
            >
              <View style={[styles.emptyIconWrap, !isDark && styles.emptyIconWrapLight]}>
                <Newspaper size={30} color={isDark ? '#10B981' : '#008751'} strokeWidth={2} />
              </View>

              <View style={[styles.statusBadge, !isDark && styles.statusBadgeLight]}>
                <Wrench size={11} color={isDark ? '#D4AF37' : '#B45309'} strokeWidth={2.4} />
                <Text style={[styles.statusBadgeText, !isDark && styles.statusBadgeTextLight]}>
                  EM CONSTRUÇÃO
                </Text>
              </View>

              <Text style={[styles.emptyTitle, !isDark && styles.textDark]}>
                Magazine em construção
              </Text>
              <Text style={[styles.emptySubtitle, !isDark && styles.descLight]}>
                Estamos a preparar a Magazine Oficial do Grupo 39 com crónicas de bancada, entrevistas e edições especiais da claque. Assim que estiver pronta, vai aparecer aqui!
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
          </ScrollView>
        </SwipeDownSheet>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    justifyContent: 'flex-end',
  },
  backdropLight: {
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  sheet: {
    flex: 1,
    height: '100%',
    width: '100%',
    overflow: 'hidden',
    position: 'relative',
  },
  sheetDark: {
    backgroundColor: '#090D0B',
  },
  sheetLight: {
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
  glassHeader: {
    paddingTop: Platform.OS === 'ios' ? 54 : 16,
    ...Platform.select({
      web: {
        paddingTop: 'max(16px, calc(env(safe-area-inset-top, 0px) + 10px))',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
      },
    }),
    paddingBottom: 15,
    paddingHorizontal: 18,
    backgroundColor: 'rgba(9, 13, 11, 0.88)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(16, 185, 129, 0.22)',
    zIndex: 2,
  },
  glassHeaderLight: {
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
  headerTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  appleIconPill: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: {
    fontFamily: RETRO_FONTS.mono,
    color: '#10B981',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 1,
  },
  eyebrowLight: {
    color: '#008751',
  },
  largeTitle: {
    fontFamily: RETRO_FONTS.display,
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '400',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
  largeTitleLight: {
    color: '#0E1712',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  countPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
  },
  countPillLight: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderColor: 'rgba(16, 185, 129, 0.32)',
  },
  countPillText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#10B981',
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  countPillTextLight: {
    color: '#008751',
  },
  closeGlassBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(18, 28, 23, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeGlassBtnLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderColor: 'rgba(15, 31, 22, 0.14)',
  },
  bodyScroll: {
    flex: 1,
    zIndex: 1,
  },
  bodyContent: {
    padding: 16,
    paddingBottom: 38,
    ...Platform.select({
      web: { paddingBottom: 'max(38px, calc(env(safe-area-inset-bottom, 0px) + 18px))' },
    }),
    gap: 14,
  },
  bodyContentEmpty: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyCard: {
    width: '100%',
    maxWidth: 420,
    paddingVertical: 30,
    paddingHorizontal: 22,
    alignItems: 'center',
  },
  cardDark: {
    ...RETRO_UI.cardDark,
  },
  cardLight: {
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(212, 175, 55, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.45)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 12,
  },
  statusBadgeLight: {
    backgroundColor: '#FEF3C7',
    borderColor: 'rgba(217, 119, 6, 0.35)',
  },
  statusBadgeText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#D4AF37',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  statusBadgeTextLight: {
    color: '#B45309',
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
  textDark: {
    color: '#0E1712',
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

export default memo(MagazineModal);
