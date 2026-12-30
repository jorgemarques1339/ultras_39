import React, { useState, useEffect, memo } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import {
  X,
  CheckCircle2,
  ShieldCheck,
  ArrowLeft,
  ChevronRight,
  MapPin,
} from 'lucide-react-native';
import SwipeDownSheet from './SwipeDownSheet';
import { triggerHaptic } from '../utils/haptics';
import { RETRO_FONTS, RETRO_UI } from '../theme/colors';

const MEMBERSHIP_CRITERIA = [
  {
    id: 'rio-ave',
    title: 'Ser sócio do Rio Ave FC',
    desc: 'É obrigatório teres cartão de sócio ativo do Rio Ave FC.',
  },
  {
    id: 'form',
    title: 'Inscrição na Sede do Grupo',
    desc: 'Preencher o formulário presencialmente na Sede do Grupo 39.',
  },
  {
    id: 'fee',
    title: 'Custo de 12 euros / ano',
    desc: 'Quota anual oficial de apoio à claque Grupo 39.',
  },
];

function BecomeMemberModal({ visible, onClose, isDark = true }) {
  const [step, setStep] = useState('criteria'); // 'criteria' | 'sede'

  useEffect(() => {
    if (visible) {
      setStep('criteria');
    }
  }, [visible]);

  if (!visible) return null;

  const handleDismissOrBack = () => {
    triggerHaptic('light');
    if (step === 'sede') {
      setStep('criteria');
    } else {
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleDismissOrBack}
    >
      <View style={[styles.backdrop, !isDark && styles.backdropLight]}>
        <SwipeDownSheet
          onDismiss={handleDismissOrBack}
          isDark={isDark}
          showHandle={false}
          style={[styles.sheet, isDark ? styles.sheetDark : styles.sheetLight]}
        >
          {/* Cabeçalho Retro-Ultra Padronizado */}
          <View style={[styles.glassHeader, !isDark && styles.glassHeaderLight]}>
            <View style={[styles.grabberPill, !isDark && styles.grabberPillLight]} />
            <View style={styles.headerTopRow}>
              <View style={styles.headerTitleGroup}>
                {step === 'sede' ? (
                  <TouchableOpacity
                    onPress={() => {
                      triggerHaptic('light');
                      setStep('criteria');
                    }}
                    style={[styles.backBtn, !isDark && styles.closeBtnLight]}
                    activeOpacity={0.75}
                    accessibilityLabel="Voltar aos critérios"
                  >
                    <ArrowLeft size={16} color={isDark ? '#00E676' : '#008751'} strokeWidth={2.4} />
                  </TouchableOpacity>
                ) : (
                  <View style={styles.headerIconWrap}>
                    <ShieldCheck size={24} color={isDark ? '#00E676' : '#008751'} strokeWidth={2.3} />
                  </View>
                )}
                <View style={styles.headerTitleCol}>
                  <Text style={[styles.eyebrow, !isDark && styles.eyebrowLight]} numberOfLines={1}>
                    {step === 'sede'
                      ? 'COMO CONCLUIR A TUA ADESÃO'
                      : 'CRITÉRIOS OBRIGATÓRIOS DE ADESÃO'}
                  </Text>
                  <Text style={[styles.largeTitle, !isDark && styles.largeTitleLight]} numberOfLines={1}>
                    {step === 'sede' ? 'Inscrição na Sede G39' : 'Ser Sócio do Grupo 39'}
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
            keyboardShouldPersistTaps="handled"
          >
            {step === 'criteria' && (
              <>
                <View style={[styles.noticeBanner, !isDark && styles.noticeBannerLight]}>
                  <Text style={[styles.noticeBannerText, !isDark && styles.textDark]}>
                    Para seres sócio do <Text style={[styles.boldGreen, !isDark && styles.boldGreenLight]}>Grupo 39</Text>, tens de cumprir obrigatoriamente os seguintes critérios:
                  </Text>
                </View>

                <View style={styles.criteriaList}>
                  {MEMBERSHIP_CRITERIA.map((item) => (
                    <View
                      key={item.id}
                      style={[styles.criteriaCard, !isDark && styles.criteriaCardLight]}
                    >
                      <View style={[styles.criteriaCheckBox, !isDark && styles.criteriaCheckBoxLight]}>
                        <CheckCircle2 size={18} color={isDark ? '#00E676' : '#008751'} strokeWidth={2.3} />
                      </View>
                      <View style={styles.criteriaTextCol}>
                        <Text style={[styles.criteriaTitle, !isDark && styles.textDark]}>
                          {item.title}
                        </Text>
                        <Text style={[styles.criteriaDesc, !isDark && styles.textMutedDark]}>
                          {item.desc}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>

                <View style={[styles.questionBox, !isDark && styles.questionBoxLight]}>
                  <Text style={[styles.questionText, !isDark && styles.textDark]}>
                    Cumpres todos estes critérios (incluindo ser sócio do Rio Ave FC)?
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.primaryBtn}
                  onPress={() => {
                    triggerHaptic('light');
                    setStep('sede');
                  }}
                  activeOpacity={0.85}
                >
                  <Text style={styles.primaryBtnText}>
                    Sim, preencho os critérios
                  </Text>
                  <ChevronRight size={16} color="#031008" strokeWidth={2.5} />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.cancelBtn, !isDark && styles.cancelBtnLight]}
                  onPress={() => {
                    triggerHaptic('light');
                    onClose();
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.cancelBtnText, !isDark && styles.cancelBtnTextLight]}>
                    Ainda não cumpro os critérios
                  </Text>
                </TouchableOpacity>
              </>
            )}

            {step === 'sede' && (
              <View style={styles.confirmedWrap}>
                <View style={[styles.confirmedIconCircle, !isDark && styles.confirmedIconCircleLight]}>
                  <MapPin size={30} color={isDark ? '#00E676' : '#008751'} strokeWidth={2.2} />
                </View>
                <Text style={[styles.confirmedTitle, !isDark && styles.textDark]}>
                  Dirige-te à Sede do Grupo 39
                </Text>
                <Text style={[styles.confirmedSub, !isDark && styles.textMutedDark]}>
                  Para concluíres a tua inscrição, vais ter de te dirigir à <Text style={[styles.boldGreen, !isDark && styles.boldGreenLight]}>Sede do Grupo 39</Text> para preencher o formulário oficial, efetuar o pagamento da quota anual e receber os teus <Text style={[styles.boldGreen, !isDark && styles.boldGreenLight]}>dados de acesso</Text> para fazer login na app.
                </Text>

                <View style={[styles.summaryCard, !isDark && styles.summaryCardLight]}>
                  <View style={styles.summaryRow}>
                    <Text style={[styles.summaryLabel, !isDark && styles.textMutedDark]}>1. Formulário</Text>
                    <Text style={[styles.summaryVal, !isDark && styles.textDark]}>Preencher na Sede</Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={[styles.summaryLabel, !isDark && styles.textMutedDark]}>2. Pagamento</Text>
                    <Text style={[styles.summaryValGreen, !isDark && styles.boldGreenLight]}>12,00 € / ano</Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={[styles.summaryLabel, !isDark && styles.textMutedDark]}>3. Acesso à App</Text>
                    <Text style={[styles.summaryVal, !isDark && styles.textDark]}>Dados de Login</Text>
                  </View>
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
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 4,
    backgroundColor: '#0B110D',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.5)',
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
    padding: 18,
    paddingBottom: 30,
    gap: 12,
  },
  noticeBanner: {
    backgroundColor: '#000000',
    borderRadius: 4,
    padding: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.65)',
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
  noticeBannerLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#00E676',
    ...Platform.select({
      web: { boxShadow: '4px 4px 0 #00C853' },
    }),
  },
  noticeBannerText: {
    color: '#F2EFE6',
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '600',
  },
  boldGreen: {
    color: '#00E676',
    fontWeight: '800',
  },
  boldGreenLight: {
    color: '#008751',
  },
  criteriaList: {
    gap: 10,
  },
  criteriaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#000000',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.65)',
    borderRadius: 4,
    padding: 13,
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
  criteriaCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#00E676',
    ...Platform.select({
      web: { boxShadow: '4px 4px 0 #00C853' },
    }),
  },
  criteriaCheckBox: {
    width: 34,
    height: 34,
    borderRadius: 2,
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  criteriaCheckBoxLight: {
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    borderColor: '#00E676',
  },
  criteriaTextCol: {
    flex: 1,
  },
  criteriaTitle: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 15.5,
    fontWeight: '400',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  criteriaDesc: {
    color: '#B8C8BF',
    fontSize: 11.5,
    marginTop: 2,
    lineHeight: 16,
  },
  questionBox: {
    backgroundColor: '#000000',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.55)',
    borderRadius: 4,
    padding: 12,
  },
  questionBoxLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#00E676',
  },
  questionText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#F2EFE6',
    fontSize: 11.5,
    fontWeight: '700',
    textAlign: 'center',
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...RETRO_UI.btnPrimary,
    paddingVertical: 14,
  },
  primaryBtnText: {
    ...RETRO_UI.btnPrimaryText,
    fontSize: 12.5,
  },
  cancelBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: '#000000',
    borderRadius: 2,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.4)',
  },
  cancelBtnLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#00E676',
  },
  cancelBtnText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#B8C8BF',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  cancelBtnTextLight: {
    color: '#0F1F16',
  },
  confirmedWrap: {
    alignItems: 'center',
    paddingVertical: 10,
    gap: 12,
  },
  confirmedIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 4,
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    borderWidth: 1.5,
    borderColor: '#00E676',
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmedIconCircleLight: {
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    borderColor: '#00E676',
  },
  confirmedTitle: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 20,
    fontWeight: '400',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  confirmedSub: {
    color: '#B8C8BF',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  summaryCard: {
    width: '100%',
    backgroundColor: '#000000',
    borderRadius: 4,
    padding: 14,
    gap: 10,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.65)',
    marginTop: 4,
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
  summaryCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#00E676',
    ...Platform.select({
      web: { boxShadow: '4px 4px 0 #00C853' },
    }),
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontFamily: RETRO_FONTS.mono,
    color: '#7B8F84',
    fontSize: 11.5,
    fontWeight: '700',
  },
  summaryVal: {
    fontFamily: RETRO_FONTS.mono,
    color: '#F2EFE6',
    fontSize: 12,
    fontWeight: '800',
  },
  summaryValGreen: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 13,
    fontWeight: '800',
  },
  doneBtn: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    ...RETRO_UI.btnPrimary,
    marginTop: 6,
  },
  doneBtnText: {
    ...RETRO_UI.btnPrimaryText,
    fontSize: 12.5,
  },
  textDark: {
    color: '#0F1F16',
  },
  textMutedDark: {
    color: '#556A5E',
  },
});

export default memo(BecomeMemberModal);
