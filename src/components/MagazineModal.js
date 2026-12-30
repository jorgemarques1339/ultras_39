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
import { RioAveMagazineIcon } from './QuickShortcutsIcons';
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
          {/* Cabeçalho Retro-Ultra padronizado (igual a Eventos / Cânticos / Tabela) */}
          <View style={[styles.glassHeader, !isDark && styles.glassHeaderLight]}>
            <View style={[styles.grabberPill, !isDark && styles.grabberPillLight]} />
            <View style={styles.headerTopRow}>
              <View style={styles.headerTitleGroup}>
                <View style={styles.appleIconPill}>
                  <RioAveMagazineIcon size={30} />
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
                  <X size={18} color={isDark ? '#E2ECE6' : '#1E293B'} strokeWidth={2.4} />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Corpo em ecrã inteiro igual aos restantes modais */}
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
                <Newspaper size={30} color={isDark ? '#00E676' : '#008751'} strokeWidth={2} />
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
                  <ChevronRight size={16} color="#031008" strokeWidth={2.5} />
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
  },
  sheetDark: {
    backgroundColor: '#060907',
  },
  sheetLight: {
    backgroundColor: '#F5F9F6',
  },
  glassHeader: {
    paddingTop: Platform.OS === 'ios' ? 54 : 20,
    ...Platform.select({
      web: {
        paddingTop: 'max(20px, calc(env(safe-area-inset-top, 0px) + 12px))',
      },
    }),
    paddingBottom: 16,
    paddingHorizontal: 18,
    backgroundColor: '#060907',
    borderBottomWidth: 2,
    borderBottomColor: '#008751',
  },
  glassHeaderLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderBottomColor: 'rgba(15, 31, 22, 0.08)',
  },
  grabberPill: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    alignSelf: 'center',
    marginBottom: 10,
  },
  grabberPillLight: {
    backgroundColor: 'rgba(15, 31, 22, 0.18)',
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
    width: 40,
    height: 40,
    borderRadius: 0,
    backgroundColor: 'transparent',
    borderWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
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
    color: '#F2EFE6',
    fontSize: 23,
    fontWeight: '400',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    ...Platform.select({
      web: { textShadow: '3px 3px 0 #008751' },
    }),
  },
  largeTitleLight: {
    color: '#0F1F16',
    ...Platform.select({
      web: { textShadow: '2px 2px 0 rgba(0, 135, 81, 0.25)' },
    }),
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  countPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 2,
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.42)',
  },
  countPillLight: {
    backgroundColor: 'rgba(0, 135, 81, 0.08)',
    borderColor: '#008751',
  },
  countPillText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 10.5,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  countPillTextLight: {
    color: '#008751',
  },
  closeGlassBtn: {
    width: 36,
    height: 36,
    borderRadius: 4,
    backgroundColor: '#0B110D',
    borderWidth: 1.5,
    borderColor: 'rgba(242, 239, 230, 0.24)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeGlassBtnLight: {
    backgroundColor: 'rgba(15, 31, 22, 0.06)',
    borderColor: 'rgba(15, 31, 22, 0.1)',
  },
  bodyScroll: {
    flex: 1,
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
    borderRadius: 4,
    borderWidth: 1.5,
    ...Platform.select({
      web: { boxShadow: '4px 4px 0 #008751' },
      default: {
        shadowColor: '#008751',
        shadowOffset: { width: 3, height: 3 },
        shadowOpacity: 0.85,
        shadowRadius: 0,
        elevation: 5,
      },
    }),
  },
  cardDark: {
    backgroundColor: '#0B110D',
    borderColor: 'rgba(0, 230, 118, 0.45)',
  },
  cardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#008751',
  },
  emptyIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 4,
    backgroundColor: 'rgba(0, 230, 118, 0.12)',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyIconWrapLight: {
    backgroundColor: 'rgba(0, 135, 81, 0.08)',
    borderColor: 'rgba(0, 135, 81, 0.35)',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(212, 175, 55, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.55)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 2,
    marginBottom: 12,
  },
  statusBadgeLight: {
    backgroundColor: '#FEF3C7',
    borderColor: 'rgba(217, 119, 6, 0.45)',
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
    color: '#F2EFE6',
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
    color: '#0F1F16',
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
    ...RETRO_UI.btnPrimary,
  },
  ctaText: {
    ...RETRO_UI.btnPrimaryText,
    fontSize: 12.5,
  },
});

export default memo(MagazineModal);
