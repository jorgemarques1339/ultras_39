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
import {
  MessageSquare,
  Lock,
  LogIn,
  UserPlus,
  X,
  ShieldCheck,
  Flame,
  User,
  CreditCard,
  Receipt,
} from 'lucide-react-native';
import SwipeDownSheet from './SwipeDownSheet';
import { triggerHaptic } from '../utils/haptics';
import { COLORS, RETRO_FONTS, RETRO_UI } from '../theme/colors';

function ForumLoginPromptModal({
  visible,
  onClose,
  onOpenLogin,
  onOpenRegister,
  isDark = true,
  type = 'forum', // 'forum' | 'profile' | 'pagamentos'
}) {
  if (!visible) return null;

  const isProfile = type === 'profile';
  const isPagamentos = type === 'pagamentos';
  const IconComponent = isProfile ? User : (isPagamentos ? CreditCard : MessageSquare);
  const tagLabel = isProfile
    ? 'CARTÃO DE SÓCIO DIGITAL'
    : (isPagamentos ? 'ÁREA RESERVADA · GRUPO 39' : 'ASSISTENTE VIRTUAL · G39');
  const title = isProfile
    ? 'Perfil do Sócio G39'
    : (isPagamentos ? 'Os Meus Pagamentos' : 'Apoio ao Adepto');
  const subtitle = isProfile
    ? 'CARTÃO DIGITAL & QUOTAS'
    : (isPagamentos ? 'HISTÓRICO & RECIBOS SIBS' : 'DÚVIDAS FREQUENTES & SUPORTE');
  const description = isProfile
    ? 'Para acederes ao teu Perfil, Cartão Digital de Sócio e histórico de quotas, precisas de iniciar sessão.'
    : (isPagamentos
      ? 'Para visualizar os Pagamentos e o histórico de transações executadas, tem que ter Login feito.'
      : 'Para acederes ao Assistente de Apoio e esclarecer dúvidas sobre o Grupo 39, precisas de iniciar sessão na tua conta.');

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
          {/* Cabeçalho Retro-Ultra Padronizado (igual a Eventos / Tabela / Magazine) */}
          <View style={[styles.glassHeader, !isDark && styles.glassHeaderLight]}>
            <View style={[styles.grabberPill, !isDark && styles.grabberPillLight]} />
            <View style={styles.headerTopRow}>
              <View style={styles.headerTitleGroup}>
                <View style={styles.headerIconWrap}>
                  <IconComponent size={24} color={isDark ? '#00E676' : '#008751'} strokeWidth={2.3} />
                </View>
                <View style={styles.headerTitleCol}>
                  <Text style={[styles.eyebrow, !isDark && styles.eyebrowLight]} numberOfLines={1}>
                    {subtitle}
                  </Text>
                  <Text style={[styles.largeTitle, !isDark && styles.largeTitleLight]} numberOfLines={1}>
                    {title}
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={[styles.closeBtn, !isDark && styles.closeBtnLight]}
                onPress={() => {
                  triggerHaptic('light');
                  onClose();
                }}
                activeOpacity={0.75}
                accessibilityLabel="Fechar aviso"
              >
                <X size={18} color={isDark ? '#F2EFE6' : '#0F1F16'} strokeWidth={2.4} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Corpo Scrollável em Ecrã Inteiro */}
          <ScrollView
            style={styles.scrollBody}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            removeClippedSubviews={Platform.OS !== 'web'}
            bounces
            overScrollMode="always"
          >
            {/* Card de Destaque Retro-Ultra */}
            <View style={[styles.heroCard, !isDark && styles.heroCardLight]}>
              <View style={styles.heroBadgeRow}>
                <View style={[styles.tagPill, !isDark && styles.tagPillLight]}>
                  <ShieldCheck size={12} color={isDark ? '#00E676' : '#008751'} />
                  <Text style={[styles.tagText, !isDark && styles.tagTextLight]}>
                    {tagLabel}
                  </Text>
                </View>
                <View style={[styles.statusBadge, !isDark && styles.statusBadgeLight]}>
                  <Lock size={10} color={isDark ? '#D4AF37' : '#B45309'} />
                  <Text style={[styles.statusBadgeText, !isDark && styles.statusBadgeTextLight]}>
                    REQUER LOGIN
                  </Text>
                </View>
              </View>

              <Text style={[styles.heroDescription, !isDark && styles.heroDescriptionLight]}>
                {description}
              </Text>
            </View>

            {/* Caixa de Benefícios Retro-Ultra */}
            <View style={[styles.benefitsCard, !isDark && styles.benefitsCardLight]}>
              {isProfile ? (
                <>
                  <View style={styles.benefitRow}>
                    <View style={[styles.benefitBullet, !isDark && styles.benefitBulletLight]}>
                      <CreditCard size={14} color={isDark ? '#00E676' : '#008751'} />
                    </View>
                    <Text style={[styles.benefitText, !isDark && styles.benefitTextLight]}>
                      Cartão Digital G39
                    </Text>
                  </View>

                  <View style={styles.benefitRow}>
                    <View style={[styles.benefitBullet, !isDark && styles.benefitBulletLight]}>
                      <ShieldCheck size={14} color={isDark ? '#00E676' : '#008751'} />
                    </View>
                    <Text style={[styles.benefitText, !isDark && styles.benefitTextLight]}>
                      Regularização das suas quotas
                    </Text>
                  </View>

                  <View style={styles.benefitRow}>
                    <View style={[styles.benefitBullet, !isDark && styles.benefitBulletLight]}>
                      <Receipt size={14} color={isDark ? '#00E676' : '#008751'} />
                    </View>
                    <Text style={[styles.benefitText, !isDark && styles.benefitTextLight]}>
                      Histórico e comprovativos
                    </Text>
                  </View>
                </>
              ) : isPagamentos ? (
                <>
                  <View style={styles.benefitRow}>
                    <View style={[styles.benefitBullet, !isDark && styles.benefitBulletLight]}>
                      <Receipt size={14} color={isDark ? '#00E676' : '#008751'} />
                    </View>
                    <Text style={[styles.benefitText, !isDark && styles.benefitTextLight]}>
                      Consulta todas as transações executadas pelo utilizador
                    </Text>
                  </View>

                  <View style={styles.benefitRow}>
                    <View style={[styles.benefitBullet, !isDark && styles.benefitBulletLight]}>
                      <ShieldCheck size={14} color={isDark ? '#00E676' : '#008751'} />
                    </View>
                    <Text style={[styles.benefitText, !isDark && styles.benefitTextLight]}>
                      Comprovativos e recibos oficiais com autenticação SIBS
                    </Text>
                  </View>

                  <View style={styles.benefitRow}>
                    <View style={[styles.benefitBullet, !isDark && styles.benefitBulletLight]}>
                      <CreditCard size={14} color={isDark ? '#00E676' : '#008751'} />
                    </View>
                    <Text style={[styles.benefitText, !isDark && styles.benefitTextLight]}>
                      Regularização de quotas de época e Loja Oficial via MB WAY
                    </Text>
                  </View>
                </>
              ) : (
                <>
                  <View style={styles.benefitRow}>
                    <View style={[styles.benefitBullet, !isDark && styles.benefitBulletLight]}>
                      <Flame size={14} color={isDark ? '#00E676' : '#008751'} />
                    </View>
                    <Text style={[styles.benefitText, !isDark && styles.benefitTextLight]}>
                      Respostas rápidas 24/7 às perguntas mais frequentes
                    </Text>
                  </View>

                  <View style={styles.benefitRow}>
                    <View style={[styles.benefitBullet, !isDark && styles.benefitBulletLight]}>
                      <ShieldCheck size={14} color={isDark ? '#00E676' : '#008751'} />
                    </View>
                    <Text style={[styles.benefitText, !isDark && styles.benefitTextLight]}>
                      Atendimento oficial dedicado a sócios do Grupo 39
                    </Text>
                  </View>
                </>
              )}
            </View>

            {/* Botões de Ação Retro-Ultra */}
            <View style={styles.actionsCol}>
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={() => {
                  triggerHaptic('light');
                  onOpenLogin && onOpenLogin();
                }}
                activeOpacity={0.85}
              >
                <LogIn size={17} color="#031008" strokeWidth={2.4} />
                <Text style={styles.primaryBtnText}>
                  Fazer Login
                </Text>
              </TouchableOpacity>

              {isPagamentos && (
                <TouchableOpacity
                  style={[styles.secondaryBtn, !isDark && styles.secondaryBtnLight]}
                  onPress={() => {
                    triggerHaptic('light');
                    onOpenRegister && onOpenRegister();
                  }}
                  activeOpacity={0.8}
                >
                  <UserPlus size={16} color={isDark ? '#F2EFE6' : '#0F1F16'} />
                  <Text style={[styles.secondaryBtnText, !isDark && styles.secondaryBtnTextLight]}>
                    Quero ser Sócio do Grupo 39
                  </Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[styles.cancelBtn, !isDark && styles.cancelBtnLight]}
                onPress={() => {
                  triggerHaptic('light');
                  onClose();
                }}
                activeOpacity={0.75}
              >
                <Text style={[styles.cancelBtnText, !isDark && styles.cancelBtnTextLight]}>
                  Mais Tarde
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
    fontSize: 21,
    fontWeight: '400',
    letterSpacing: 1,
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
    paddingHorizontal: 18,
    paddingVertical: 20,
    gap: 14,
  },
  heroCard: {
    backgroundColor: '#000000',
    borderRadius: 4,
    padding: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.72)',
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
  heroCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#00E676',
    ...Platform.select({
      web: { boxShadow: '4px 4px 0 #00C853' },
    }),
  },
  heroBadgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
    flexWrap: 'wrap',
  },
  tagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.48)',
  },
  tagPillLight: {
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    borderColor: '#00E676',
  },
  tagText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  tagTextLight: {
    color: '#008751',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(212, 175, 55, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.5)',
  },
  statusBadgeLight: {
    backgroundColor: '#FEF3C7',
    borderColor: 'rgba(217, 119, 6, 0.45)',
  },
  statusBadgeText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#D4AF37',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  statusBadgeTextLight: {
    color: '#B45309',
  },
  heroDescription: {
    fontSize: 13.5,
    color: '#C2D6CB',
    lineHeight: 20,
  },
  heroDescriptionLight: {
    color: '#3F5246',
  },
  benefitsCard: {
    backgroundColor: '#000000',
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.6)',
    padding: 14,
    gap: 10,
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
  benefitsCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#00E676',
    ...Platform.select({
      web: { boxShadow: '4px 4px 0 #00C853' },
    }),
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  benefitBullet: {
    width: 28,
    height: 28,
    borderRadius: 2,
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  benefitBulletLight: {
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    borderColor: '#00E676',
  },
  benefitText: {
    flex: 1,
    fontFamily: RETRO_FONTS.mono,
    fontSize: 11.5,
    fontWeight: '700',
    color: '#F2EFE6',
  },
  benefitTextLight: {
    color: '#0F1F16',
  },
  actionsCol: {
    width: '100%',
    gap: 10,
    marginTop: 4,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    ...RETRO_UI.btnPrimary,
  },
  primaryBtnText: {
    ...RETRO_UI.btnPrimaryText,
    fontSize: 13,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    ...RETRO_UI.btnGhost,
  },
  secondaryBtnLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#00E676',
  },
  secondaryBtnText: {
    ...RETRO_UI.btnGhostText,
    fontSize: 12,
  },
  secondaryBtnTextLight: {
    color: '#0F1F16',
  },
  cancelBtn: {
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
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
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  cancelBtnTextLight: {
    color: '#0F1F16',
  },
});

export default memo(ForumLoginPromptModal);
