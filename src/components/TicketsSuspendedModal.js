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
import { Store, AlertCircle, MapPin, X } from 'lucide-react-native';
import SwipeDownSheet from './SwipeDownSheet';
import { triggerHaptic } from '../utils/haptics';
import { RETRO_FONTS, RETRO_UI } from '../theme/colors';

function TicketsSuspendedModal({ visible, onClose, isDark = true, mode = 'deslocacao' }) {
  if (!visible) return null;

  const isBigThree = mode === 'big3';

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
                  <Store size={24} color={isDark ? '#00E676' : '#008751'} strokeWidth={2.3} />
                </View>
                <View style={styles.headerTitleCol}>
                  <Text style={[styles.eyebrow, !isDark && styles.eyebrowLight]} numberOfLines={1}>
                    {isBigThree
                      ? 'VENDA NÃO DISPONÍVEL NA APP'
                      : 'INFORMAÇÕES DE DESLOCAÇÃO'}
                  </Text>
                  <Text style={[styles.largeTitle, !isDark && styles.largeTitleLight]} numberOfLines={1}>
                    {isBigThree ? 'Bilhetes & Deslocações' : 'Deslocações'}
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
                accessibilityLabel="Fechar"
              >
                <X size={18} color={isDark ? '#F2EFE6' : '#0F1F16'} strokeWidth={2.4} />
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView
            style={styles.scrollBody}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.innerCol}>
              {isBigThree ? (
                <View style={[styles.alertBox, !isDark && styles.alertBoxLight]}>
                  <View style={[styles.alertIconWrap, !isDark && styles.alertIconWrapLight]}>
                    <AlertCircle size={20} color={isDark ? '#D4AF37' : '#B45309'} strokeWidth={2.3} />
                  </View>
                  <Text style={[styles.message, !isDark && styles.textDark]}>
                    Os jogos frente ao Sporting CP, FC Porto e SL Benfica (em casa ou fora) não podem ser vendidos pela aplicação. Dirige-te à Loja do Rio Ave FC para dares o teu nome e efetuares o pagamento na loja.
                  </Text>
                </View>
              ) : (
                <View style={[styles.deslocacaoCard, !isDark && styles.deslocacaoCardLight]}>
                  <Text style={[styles.deslocacaoGreeting, !isDark && styles.textDark]}>
                    Bom dia Rioavistas 🟢⚪
                  </Text>
                  <Text style={[styles.deslocacaoParagraph, !isDark && styles.textDark]}>
                    Temos um número razoável de pessoas para irmos de autocarro, arranca às 19h.
                  </Text>
                  <Text style={[styles.deslocacaoParagraph, !isDark && styles.textDark]}>
                    <Text style={[styles.deslocacaoBold, !isDark && styles.textDark]}>Às 17h30 reunimos o Grupo na Sede</Text> para conviver antes do jogo e criar espírito.
                  </Text>
                  <Text style={[styles.deslocacaoParagraph, !isDark && styles.textDark]}>
                    Pagamento da deslocação efetuado no próprio dia na sede, por isso cheguem com tempo.
                  </Text>
                  <Text style={[styles.deslocacaoSignoff, !isDark && styles.deslocacaoSignoffLight]}>
                    RIO AVE SEMPRE
                  </Text>
                </View>
              )}

              <View style={[styles.storeRow, !isDark && styles.storeRowLight]}>
                <MapPin size={16} color={isDark ? '#00E676' : '#008751'} strokeWidth={2.3} />
                <Text style={[styles.storeText, !isDark && styles.textDark]}>
                  {isBigThree
                    ? 'Loja Oficial do Rio Ave FC · Estádio dos Arcos'
                    : 'Sede do Grupo 39 · Concentração às 17h30'}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.doneBtn}
                onPress={() => {
                  triggerHaptic('light');
                  onClose();
                }}
                activeOpacity={0.85}
              >
                <Text style={styles.doneBtnText}>Entendido</Text>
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
    color: '#10B981',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    marginBottom: 1,
  },
  eyebrowLight: {
    color: '#008751',
  },
  largeTitle: {
    fontFamily: RETRO_FONTS.display,
    color: '#FFFFFF',
    fontSize: 21,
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
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 18,
  },
  innerCol: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    gap: 14,
  },
  alertBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: 'rgba(24, 20, 10, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.45)',
    borderRadius: 16,
    padding: 16,
    ...Platform.select({
      web: {
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.1), 0 4px 12px rgba(0, 0, 0, 0.35)',
      },
    }),
  },
  alertBoxLight: {
    backgroundColor: 'rgba(255, 251, 235, 0.88)',
    borderColor: 'rgba(217, 119, 6, 0.35)',
  },
  alertIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(212, 175, 55, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertIconWrapLight: {
    backgroundColor: '#FEF3C7',
    borderColor: 'rgba(217, 119, 6, 0.35)',
  },
  message: {
    flex: 1,
    color: '#F2EFE6',
    fontSize: 13.5,
    lineHeight: 20,
    fontWeight: '600',
  },
  deslocacaoCard: {
    ...RETRO_UI.cardDark,
    borderRadius: 16,
    padding: 18,
    gap: 12,
  },
  deslocacaoCardLight: {
    ...RETRO_UI.cardLight,
    borderRadius: 16,
  },
  deslocacaoGreeting: {
    color: '#FFFFFF',
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '700',
  },
  deslocacaoParagraph: {
    color: '#DCE7E0',
    fontSize: 13.5,
    lineHeight: 20,
    fontWeight: '500',
  },
  deslocacaoBold: {
    fontWeight: '800',
    color: '#FFFFFF',
  },
  deslocacaoSignoff: {
    fontFamily: RETRO_FONTS.mono,
    color: '#10B981',
    fontSize: 12.5,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 2,
  },
  deslocacaoSignoffLight: {
    color: '#008751',
  },
  storeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 13,
    paddingHorizontal: 14,
    ...RETRO_UI.cardDark,
  },
  storeRowLight: {
    ...RETRO_UI.cardLight,
  },
  storeText: {
    flex: 1,
    fontFamily: RETRO_FONTS.mono,
    color: '#F2EFE6',
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  doneBtn: {
    ...RETRO_UI.btnPrimary,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  doneBtnText: {
    ...RETRO_UI.btnPrimaryText,
    fontSize: 12.5,
  },
  textDark: {
    color: '#0F1F16',
  },
});

export default memo(TicketsSuspendedModal);
