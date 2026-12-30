import React, { memo } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import { X, Award, Nfc, CheckCircle2, ChevronRight } from 'lucide-react-native';
import SwipeDownSheet from './SwipeDownSheet';
import { triggerHaptic } from '../utils/haptics';
import { RETRO_FONTS, RETRO_UI } from '../theme/colors';

function FidelidadeModal({
  visible,
  onClose,
  hasCheckedIn = false,
  isDark = true,
  onOpenNfcCheckIn,
}) {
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
          style={[styles.sheet, isDark ? styles.sheetDark : styles.sheetLight]}
        >
          {/* Cabeçalho Retro-Ultra Padronizado */}
          <View style={[styles.glassHeader, !isDark && styles.glassHeaderLight]}>
            <View style={[styles.grabberPill, !isDark && styles.grabberPillLight]} />
            <View style={styles.headerTopRow}>
              <View style={styles.headerTitleGroup}>
                <View style={styles.headerIconWrap}>
                  <Award size={26} color={isDark ? '#00E676' : '#008751'} strokeWidth={2.3} />
                </View>
                <View style={styles.headerTitleCol}>
                  <Text style={[styles.eyebrow, !isDark && styles.eyebrowLight]} numberOfLines={1}>
                    GRUPO 39 · REGISTO OFICIAL
                  </Text>
                  <Text style={[styles.largeTitle, !isDark && styles.largeTitleLight]} numberOfLines={1}>
                    Atividade de Bancada
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={[styles.closeBtn, !isDark && styles.closeBtnLight]}
                onPress={() => {
                  triggerHaptic('light');
                  onClose();
                }}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                activeOpacity={0.75}
                accessibilityLabel="Fechar Atividade de Bancada"
              >
                <X size={18} color={isDark ? '#F2EFE6' : '#0F1F16'} strokeWidth={2.4} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Corpo limpo sem dados provisórios */}
          <ScrollView
            style={styles.scrollBody}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={[styles.emptyCard, !isDark && styles.emptyCardLight]}>
              <View style={[styles.emptyIconWrap, !isDark && styles.emptyIconWrapLight]}>
                {hasCheckedIn ? (
                  <CheckCircle2 size={30} color={isDark ? '#00E676' : '#008751'} strokeWidth={2.1} />
                ) : (
                  <Nfc size={30} color={isDark ? '#00E676' : '#008751'} strokeWidth={2.1} />
                )}
              </View>

              <View style={[styles.statusBadge, !isDark && styles.statusBadgeLight]}>
                <Text style={[styles.statusBadgeText, !isDark && styles.statusBadgeTextLight]}>
                  {hasCheckedIn ? 'PRESENÇA VALIDADA' : 'SEM REGISTOS DE MOMENTO'}
                </Text>
              </View>

              <Text style={[styles.emptyTitle, !isDark && styles.textDark]}>
                {hasCheckedIn ? 'Check-In NFC Confirmado' : 'Histórico de Bancada'}
              </Text>

              <Text style={[styles.emptyDesc, !isDark && styles.textMutedDark]}>
                {hasCheckedIn
                  ? 'A tua presença via NFC nos Arcos foi registada com sucesso.'
                  : 'Ainda não existem registos de atividade de bancada disponíveis. Assim que validares a tua presença via NFC no estádio, os teus registos oficiais vão aparecer aqui.'}
              </Text>

              {!hasCheckedIn && onOpenNfcCheckIn && (
                <TouchableOpacity
                  style={styles.primaryBtn}
                  onPress={() => {
                    triggerHaptic('light');
                    onClose();
                    onOpenNfcCheckIn();
                  }}
                  activeOpacity={0.85}
                >
                  <Nfc size={16} color="#031008" strokeWidth={2.4} />
                  <Text style={styles.primaryBtnText}>Faça Check-In via NFC</Text>
                  <ChevronRight size={16} color="#031008" strokeWidth={2.5} />
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[
                  hasCheckedIn || !onOpenNfcCheckIn ? styles.primaryBtn : styles.secondaryBtn,
                  !isDark && !hasCheckedIn && onOpenNfcCheckIn && styles.secondaryBtnLight,
                ]}
                onPress={() => {
                  triggerHaptic('light');
                  onClose();
                }}
                activeOpacity={0.85}
              >
                <Text
                  style={[
                    hasCheckedIn || !onOpenNfcCheckIn ? styles.primaryBtnText : styles.secondaryBtnText,
                    !isDark && !hasCheckedIn && onOpenNfcCheckIn && styles.secondaryBtnTextLight,
                  ]}
                >
                  Voltar ao Perfil
                </Text>
              </TouchableOpacity>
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
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  },
  sheetDark: {
    backgroundColor: '#060907',
  },
  sheetLight: {
    backgroundColor: '#F5F9F6',
  },
  glassHeader: {
    paddingTop: Platform.OS === 'ios' ? 54 : 16,
    ...Platform.select({
      web: {
        paddingTop: 'max(16px, calc(env(safe-area-inset-top, 0px) + 10px))',
      },
    }),
    paddingBottom: 15,
    paddingHorizontal: 18,
    backgroundColor: '#060907',
    borderBottomWidth: 2,
    borderBottomColor: '#00E676',
  },
  glassHeaderLight: {
    backgroundColor: '#FFFFFF',
    borderBottomColor: '#00E676',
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
    flex: 1,
  },
  headerIconWrap: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleCol: {
    flex: 1,
  },
  eyebrow: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 1,
  },
  eyebrowLight: {
    color: '#008751',
  },
  largeTitle: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 20,
    fontWeight: '400',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    ...Platform.select({
      web: { textShadow: '2px 2px 0 #008751' },
    }),
  },
  largeTitleLight: {
    color: '#0F1F16',
    ...Platform.select({
      web: { textShadow: '2px 2px 0 rgba(0, 200, 83, 0.28)' },
    }),
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 4,
    backgroundColor: '#0B110D',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnLight: {
    backgroundColor: '#F3F8F5',
    borderColor: '#00E676',
  },
  scrollBody: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  emptyCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#000000',
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.72)',
    paddingVertical: 28,
    paddingHorizontal: 22,
    alignItems: 'center',
    gap: 12,
    ...Platform.select({
      web: { boxShadow: '4px 4px 0 #00C853' },
      default: {
        shadowColor: '#00C853',
        shadowOffset: { width: 3, height: 3 },
        shadowOpacity: 0.9,
        shadowRadius: 0,
        elevation: 6,
      },
    }),
  },
  emptyCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#00E676',
    ...Platform.select({
      web: { boxShadow: '4px 4px 0 #00C853' },
    }),
  },
  emptyIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 4,
    backgroundColor: 'rgba(0, 230, 118, 0.12)',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIconWrapLight: {
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    borderColor: '#00E676',
  },
  statusBadge: {
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.45)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 2,
  },
  statusBadgeLight: {
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    borderColor: '#00E676',
  },
  statusBadgeText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  statusBadgeTextLight: {
    color: '#008751',
  },
  emptyTitle: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 20,
    fontWeight: '400',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  emptyDesc: {
    color: '#B8C8BF',
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginBottom: 4,
  },
  primaryBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    ...RETRO_UI.btnPrimary,
  },
  primaryBtnText: {
    ...RETRO_UI.btnPrimaryText,
    fontSize: 12.5,
  },
  secondaryBtn: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    backgroundColor: '#000000',
    borderRadius: 2,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.4)',
  },
  secondaryBtnLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#00E676',
  },
  secondaryBtnText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#B8C8BF',
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  secondaryBtnTextLight: {
    color: '#0F1F16',
  },
  textDark: {
    color: '#0F1F16',
  },
  textMutedDark: {
    color: '#556A5E',
  },
});

export default memo(FidelidadeModal);
