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
import LiquidGlassSurface from './LiquidGlassSurface';
import StaggerItem from './StaggerItem';
import { triggerHaptic } from '../utils/haptics';
import { RETRO_FONTS, RETRO_UI } from '../theme/colors';

function formatPresenceDate(raw) {
  if (!raw) return 'Data indisponível';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return String(raw);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${d.getFullYear()} · ${hh}:${min}`;
}

function FidelidadeModal({
  visible,
  onClose,
  hasCheckedIn = false,
  presences = [],
  isDark = true,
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
                <View style={styles.headerIconWrap}>
                  <Award size={25} color={isDark ? '#10B981' : '#008751'} strokeWidth={2.1} />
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
                <X size={18} color={isDark ? '#FFFFFF' : '#0E1712'} strokeWidth={2.2} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Corpo full screen com todas as presenças registadas */}
          <ScrollView
            style={styles.scrollBody}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {Array.isArray(presences) && presences.length > 0 ? (
              <View style={styles.presencesList}>
                <Text style={[styles.listSummaryText, !isDark && styles.textMutedDark]}>
                  {presences.length}{' '}
                  {presences.length === 1 ? 'presença validada' : 'presenças validadas'}
                </Text>

                {presences.map((item, idx) => (
                  <StaggerItem key={item?.id || `pres-full-${idx}`} index={idx} step={45}>
                  <LiquidGlassSurface
                    isDark={isDark}
                    variant="card"
                    borderRadius={16}
                    style={styles.presenceCard}
                  >
                    <View style={styles.presenceIconBox}>
                      <CheckCircle2
                        size={18}
                        color={isDark ? '#00E676' : '#008751'}
                        strokeWidth={2.3}
                      />
                    </View>
                    <View style={styles.presenceTextCol}>
                      <Text
                        style={[styles.presenceTitle, !isDark && styles.textDark]}
                        numberOfLines={1}
                      >
                        {item?.title || 'Check-In NFC · Bancada Poente'}
                      </Text>
                      <Text
                        style={[styles.presenceMeta, !isDark && styles.textMutedDark]}
                        numberOfLines={1}
                      >
                        {formatPresenceDate(item?.date)}
                        {item?.venue ? ` · ${item.venue}` : ''}
                      </Text>
                    </View>
                    <View style={styles.presenceBadge}>
                      <Text style={styles.presenceBadgeText}>OK</Text>
                    </View>
                  </LiquidGlassSurface>
                  </StaggerItem>
                ))}
              </View>
            ) : (
              <LiquidGlassSurface
                isDark={isDark}
                variant="card"
                borderRadius={20}
                style={styles.emptyCard}
              >
                <View style={[styles.emptyIconWrap, !isDark && styles.emptyIconWrapLight]}>
                  {hasCheckedIn ? (
                    <CheckCircle2 size={30} color={isDark ? '#10B981' : '#008751'} strokeWidth={2.1} />
                  ) : (
                    <Nfc size={30} color={isDark ? '#10B981' : '#008751'} strokeWidth={2.1} />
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
                    : 'Ainda não existem registos de atividade de bancada disponíveis. Assim que validares a tua presença via NFC no ecrã Início, os teus registos oficiais vão aparecer aqui.'}
                </Text>

                <TouchableOpacity
                  style={styles.primaryBtn}
                  onPress={() => {
                    triggerHaptic('light');
                    onClose();
                  }}
                  activeOpacity={0.85}
                >
                  <Text style={styles.primaryBtnText}>Voltar ao Perfil</Text>
                </TouchableOpacity>
              </LiquidGlassSurface>
            )}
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
    color: '#10B981',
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
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '400',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  largeTitleLight: {
    color: '#0E1712',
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
  scrollBody: {
    flex: 1,
    zIndex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 18,
    paddingBottom: 34,
  },
  presencesList: {
    width: '100%',
    gap: 10,
  },
  listSummaryText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(242, 239, 230, 0.65)',
    marginBottom: 4,
    paddingHorizontal: 2,
  },
  presenceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  presenceIconBox: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  presenceTextCol: {
    flex: 1,
    minWidth: 0,
  },
  presenceTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F2EFE6',
  },
  presenceMeta: {
    fontSize: 11.5,
    fontWeight: '500',
    color: '#B8C8BF',
    marginTop: 2,
  },
  presenceBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(0, 230, 118, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.34)',
  },
  presenceBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#00E676',
    letterSpacing: 0.4,
  },
  emptyCard: {
    width: '100%',
    maxWidth: 420,
    paddingVertical: 28,
    paddingHorizontal: 22,
    alignItems: 'center',
    gap: 12,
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
    letterSpacing: 0.8,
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
    backgroundColor: '#10B981',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
  },
  primaryBtnText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#05120B',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  secondaryBtn: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    ...RETRO_UI.cardDark,
    borderRadius: 14,
  },
  secondaryBtnLight: {
    ...RETRO_UI.cardLight,
    borderRadius: 14,
  },
  secondaryBtnText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  secondaryBtnTextLight: {
    color: '#0E1712',
  },
  textDark: {
    color: '#0E1712',
  },
  textMutedDark: {
    color: '#556A5E',
  },
});

export default memo(FidelidadeModal);
