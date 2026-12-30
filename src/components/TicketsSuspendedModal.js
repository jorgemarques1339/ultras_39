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
          {/* Cabeçalho Retro-Ultra Padronizado */}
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
                      : 'MARCAÇÃO TEMPORARIAMENTE SUSPENSA'}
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
              <View style={[styles.alertBox, !isDark && styles.alertBoxLight]}>
                <View style={[styles.alertIconWrap, !isDark && styles.alertIconWrapLight]}>
                  <AlertCircle size={20} color={isDark ? '#D4AF37' : '#B45309'} strokeWidth={2.3} />
                </View>
                <Text style={[styles.message, !isDark && styles.textDark]}>
                  {isBigThree
                    ? 'Os jogos frente ao Sporting CP, FC Porto e SL Benfica (em casa ou fora) não podem ser vendidos pela aplicação. Dirige-te à Loja do Rio Ave FC para dares o teu nome e efetuares o pagamento na loja.'
                    : 'De momento, a marcação de deslocações pela aplicação está suspensa. Para garantires o teu lugar, dirige-te à Loja do Rio Ave FC para dares o teu nome e efetuares o pagamento diretamente na loja.'}
                </Text>
              </View>

              <View style={[styles.storeRow, !isDark && styles.storeRowLight]}>
                <MapPin size={16} color={isDark ? '#00E676' : '#008751'} strokeWidth={2.3} />
                <Text style={[styles.storeText, !isDark && styles.textDark]}>
                  Loja Oficial do Rio Ave FC · Estádio dos Arcos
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
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    marginBottom: 1,
  },
  eyebrowLight: {
    color: '#008751',
  },
  largeTitle: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 21,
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
    backgroundColor: '#000000',
    borderWidth: 1.5,
    borderColor: 'rgba(212, 175, 55, 0.72)',
    borderRadius: 4,
    padding: 16,
    ...Platform.select({
      web: { boxShadow: '4px 4px 0 #D4AF37' },
      default: {
        shadowColor: '#D4AF37',
        shadowOffset: { width: 3, height: 3 },
        shadowOpacity: 0.85,
        shadowRadius: 0,
        elevation: 5,
      },
    }),
  },
  alertBoxLight: {
    backgroundColor: '#FFFBEB',
    borderColor: '#D97706',
    ...Platform.select({
      web: { boxShadow: '4px 4px 0 rgba(217, 119, 6, 0.35)' },
    }),
  },
  alertIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 2,
    backgroundColor: 'rgba(212, 175, 55, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertIconWrapLight: {
    backgroundColor: '#FEF3C7',
    borderColor: 'rgba(217, 119, 6, 0.45)',
  },
  message: {
    flex: 1,
    color: '#F2EFE6',
    fontSize: 13.5,
    lineHeight: 20,
    fontWeight: '600',
  },
  storeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#000000',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.65)',
    borderRadius: 4,
    paddingVertical: 13,
    paddingHorizontal: 14,
    ...Platform.select({
      web: { boxShadow: '4px 4px 0 #00C853' },
      default: {
        shadowColor: '#00C853',
        shadowOffset: { width: 3, height: 3 },
        shadowOpacity: 0.85,
        shadowRadius: 0,
        elevation: 5,
      },
    }),
  },
  storeRowLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#00E676',
    ...Platform.select({
      web: { boxShadow: '4px 4px 0 #00C853' },
    }),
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
