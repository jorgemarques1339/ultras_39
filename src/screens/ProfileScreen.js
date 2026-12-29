import React, { useState, useCallback, useMemo, useRef, useEffect, memo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Image,
  Alert,
} from 'react-native';
import {
  ShieldCheck,
  CheckCircle2,
  ChevronRight,
  Award,
  Check,
  Nfc,
  LogOut,
  LogIn,
  Edit3,
  CreditCard,
} from 'lucide-react-native';
import { COLORS, DARK_ICON_BOX, LIGHT_ICON_BOX, RETRO_FONTS, RETRO_UI } from '../theme/colors';
import { FAN_ACHIEVEMENTS } from '../data/mockData';
import NfcCheckInModal from '../components/NfcCheckInModal';
import EditProfileModal from '../components/EditProfileModal';
import FidelidadeModal from '../components/FidelidadeModal';
import PagamentosModal from '../components/PagamentosModal';
import { useAuth } from '../context/AuthContext';
import { useAppSettings } from '../context/AppSettingsContext';
import { AppleLogoIcon } from '../components/QuickShortcutsIcons';
import { formatValidadeDate } from '../utils/dateFormat';

// Componente isolado para o Cartão Holográfico Compacto de Sócio
const HolographicMemberCard = memo(function HolographicMemberCard({
  user,
  isQuotaPending,
  isQuotaAwaitingValidation,
  onPayQuota,
  onEditProfile,
  onOpenWalletPass,
  isDark = true,
}) {
  const [tiltAngle, setTiltAngle] = useState({ x: 0, y: 0 });
  const [avatarError, setAvatarError] = useState(false);

  const handleCardTouch = useCallback((e) => {
    if (Platform.OS === 'web') {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      setTiltAngle({ x: x * 15, y: -y * 15 });
    }
  }, []);

  const handleCardLeave = useCallback(() => {
    setTiltAngle({ x: 0, y: 0 });
  }, []);

  return (
    <View
      style={[
        styles.holographicCard,
        isDark && styles.holographicCardWhite,
        Platform.OS === 'web' && {
          transform: `perspective(1000px) rotateX(${tiltAngle.y}deg) rotateY(${tiltAngle.x}deg)`,
          transition: 'transform 0.15s ease-out',
        },
      ]}
      onMouseMove={handleCardTouch}
      onMouseLeave={handleCardLeave}
    >
      {/* Brilho metálico holográfico */}
      <View style={[styles.holoSheenOverlay, isDark && styles.holoSheenOverlayWhite]} />

      {/* Miolo do Cartão: Foto, Identificação & Ação de Editar */}
      <View style={styles.cardBody}>
        <View style={styles.memberPhotoWrapper}>
          {user?.avatar && !avatarError ? (
            <Image
              source={{ uri: user.avatar }}
              style={styles.memberPhotoImg}
              onError={() => setAvatarError(true)}
            />
          ) : (
            <View style={styles.memberPhoto}>
              <Image
                source={require('../../assets/logo_39.png')}
                style={styles.memberPhotoDefaultLogo}
                resizeMode="contain"
              />
            </View>
          )}
          <View style={styles.memberPhotoRing} />
        </View>

        <View style={styles.memberInfoCol}>
          <Text style={[styles.memberName, isDark && styles.memberNameWhiteCard]}>
            {user?.name || 'Sócio Grupo 39'}
          </Text>
        </View>

        {/* Botão Compacto Editar Perfil (Nome e Avatar) */}
        {onEditProfile && (
          <TouchableOpacity
            style={[styles.cardEditBtn, isDark && styles.cardEditBtnWhiteCard]}
            onPress={onEditProfile}
            activeOpacity={0.8}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Edit3 size={11} color={isDark ? '#FFFFFF' : '#00E676'} />
            <Text style={[styles.cardEditBtnText, isDark && styles.cardEditBtnTextWhiteCard]}>
              Editar
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Dados Oficiais do Sócio (Formato Ultracompacto em Grelha Limpa) */}
      <View style={[styles.cardDataContainer, isDark && styles.cardDataContainerWhiteCard]}>
        <View style={styles.cardDataRow}>
          <View style={styles.cardDataCol}>
            <Text style={[styles.dataLabel, isDark && styles.dataLabelWhiteCard]}>N.º SÓCIO</Text>
            <Text style={[styles.dataVal, isDark && styles.dataValWhiteCard]}>#{user?.memberNumber || '039'}</Text>
          </View>

          <View style={[styles.cardDataDivider, isDark && styles.cardDataDividerWhiteCard]} />

          <View style={styles.cardDataCol}>
            <Text style={[styles.dataLabel, isDark && styles.dataLabelWhiteCard]}>ÉPOCA</Text>
            <Text style={[styles.dataVal, isDark && styles.dataValWhiteCard]}>2026 / 2027</Text>
          </View>

          <View style={[styles.cardDataDivider, isDark && styles.cardDataDividerWhiteCard]} />

          <View style={styles.cardDataCol}>
            <Text style={[styles.dataLabel, isDark && styles.dataLabelWhiteCard]}>VALIDADE</Text>
            <Text style={[styles.dataVal, isDark && styles.dataValWhiteCard]}>
              {formatValidadeDate(user?.validade || user?.pagamento)}
            </Text>
          </View>
        </View>
      </View>

      {/* Rodapé do Cartão: Quota Anual Compacta */}
      <View
        style={[
          styles.cardFooterData,
          isDark && styles.cardFooterDataWhiteCard,
          !isQuotaPending && !isQuotaAwaitingValidation && (isDark ? styles.cardFooterDataPaidWhiteCard : styles.cardFooterDataPaid),
        ]}
      >
        <View style={styles.cardQuotaSimpleRow}>
          <View style={styles.cardQuotaLabelContainer}>
            <View
              style={[
                styles.cardQuotaDot,
                !isQuotaPending && !isQuotaAwaitingValidation && styles.cardQuotaDotPaid,
              ]}
            />
            <Text style={[styles.cardQuotaSimpleLabel, isDark && styles.cardQuotaSimpleLabelWhiteCard]}>
              QUOTA ANUAL
            </Text>
          </View>

          {isQuotaPending ? (
            <TouchableOpacity
              style={styles.cardPayBtn}
              onPress={() =>
                onPayQuota({
                  title: 'Quota Anual Grupo 39 · Época 2026/2027',
                  category: 'Quota Anual de Sócio',
                  amount: 12.0,
                  type: 'quota',
                })
              }
              activeOpacity={0.85}
            >
              <Text style={styles.cardPayBtnText}>Pagar Quota</Text>
            </TouchableOpacity>
          ) : isQuotaAwaitingValidation ? (
            <View style={[styles.cardAwaitingBtn, isDark && styles.cardAwaitingBtnWhiteCard]}>
              <Text style={[styles.cardAwaitingText, isDark && styles.cardAwaitingTextWhiteCard]}>
                AGUARDA VALIDAÇÃO
              </Text>
            </View>
          ) : (
            <View style={[styles.cardPaidSuccessBtn, isDark && styles.cardPaidSuccessBtnWhiteCard]}>
              <Check size={10} color={isDark ? '#FFFFFF' : '#00E676'} strokeWidth={3} />
              <Text style={[styles.cardPaidSuccessText, isDark && styles.cardPaidSuccessTextWhiteCard]}>
                EM DIA
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Botões Compactos: Guardar na Carteira Digital (Apple Wallet & Google Wallet) */}
      {onOpenWalletPass && (
        <View style={styles.cardWalletRow}>
          <TouchableOpacity
            style={[
              styles.cardWalletBtn,
              styles.cardWalletBtnHalf,
              styles.cardWalletBtnLight,
            ]}
            onPress={() => onOpenWalletPass('apple')}
            activeOpacity={0.82}
          >
            <View style={styles.cardWalletLeft}>
              <View style={styles.cardWalletIconBlack}>
                <AppleLogoIcon size={11} color="#FFFFFF" />
              </View>
              <Text
                style={[styles.cardWalletText, isDark ? styles.cardWalletTextWhiteCard : styles.cardWalletTextLight]}
                numberOfLines={1}
              >
                Apple Wallet
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.cardWalletBtn,
              styles.cardWalletBtnHalf,
              styles.cardWalletBtnLight,
            ]}
            onPress={() => onOpenWalletPass('google')}
            activeOpacity={0.82}
          >
            <View style={styles.cardWalletLeft}>
              <View style={styles.cardWalletIconGoogle}>
                <Text style={styles.cardGoogleGlyph}>G</Text>
              </View>
              <Text
                style={[styles.cardWalletText, isDark ? styles.cardWalletTextWhiteCard : styles.cardWalletTextLight]}
                numberOfLines={1}
              >
                Google Wallet
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
});

function ProfileScreen({
  user,
  transactions = [],
  onPayQuota,
  onViewReceipt,
  onScroll,
  onOpenWalletPass,
  isDark = true,
  isActive = false,
  scrollToTopTick = 0,
  onOpenPwaInstall,
  isLoggedIn = true,
  onOpenAuth,
  onLogout,
  onUpdateUser,
}) {
  const { updateUser: authUpdateUser } = useAuth();
  const { appSettings } = useAppSettings();
  const scrollViewRef = useRef(null);

  useEffect(() => {
    if (isActive && scrollViewRef.current) {
      scrollViewRef.current.scrollTo({ y: 0, animated: false });
    }
  }, [isActive, scrollToTopTick]);
  const [hasCheckedIn, setHasCheckedIn] = useState(false);
  const [achievements, setAchievements] = useState(FAN_ACHIEVEMENTS);
  const [fidelidadeModalVisible, setFidelidadeModalVisible] = useState(false);
  const [nfcModalVisible, setNfcModalVisible] = useState(false);
  const [editProfileModalVisible, setEditProfileModalVisible] = useState(false);
  const [pagamentosModalVisible, setPagamentosModalVisible] = useState(false);

  // Filtrar apenas transações relativas a pagamento de quotas
  const quotaTransactions = useMemo(() => {
    return (transactions || []).filter(
      (tx) =>
        tx.type === 'quota' ||
        tx.category?.toLowerCase().includes('quota') ||
        tx.title?.toLowerCase().includes('quota')
    );
  }, [transactions]);

  const handleOpenNfcCheckIn = useCallback(() => {
    if (!appSettings.nfc) {
      const msg = 'O leitor NFC está desativado. Ativa-o em Definições > NFC do Dispositivo para validar a tua presença.';
      if (Platform.OS === 'web' && typeof window !== 'undefined' && window.alert) {
        window.alert(msg);
      } else {
        Alert.alert('NFC Desativado', msg);
      }
      return;
    }
    setNfcModalVisible(true);
  }, [appSettings.nfc]);

  const handleNfcSuccess = useCallback(() => {
    setHasCheckedIn(true);
    setAchievements((prev) =>
      prev.map((ach) =>
        ach.id === 'ach-1' ? { ...ach, unlocked: true, progress: '4/4 Jogos' } : ach
      )
    );
  }, []);

  const handleSaveUser = useCallback(
    (updatedFields) => {
      if (onUpdateUser) {
        onUpdateUser(updatedFields);
      } else if (authUpdateUser) {
        authUpdateUser(updatedFields);
      }
    },
    [onUpdateUser, authUpdateUser]
  );

  const isQuotaAwaitingValidation = user?.quotaStatus === 'aguarda_validacao';
  const isQuotaPending = !isQuotaAwaitingValidation && user?.quotaStatus !== 'em_dia';

  return (
    <View style={[styles.container, !isDark && styles.containerLight]}>
      {/* LOGÓTIPO DE FUNDO DA CLAQUE (GRUPO 39) */}
      <View style={styles.backgroundContainer} pointerEvents="none">
        <Image
          source={require('../../assets/logo_39.png')}
          style={[styles.backgroundImage, !isDark && styles.backgroundImageLight]}
          resizeMode="contain"
        />
        <View style={[styles.backgroundOverlay, !isDark && styles.backgroundOverlayLight]} />
      </View>

      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
        removeClippedSubviews={Platform.OS !== 'web'}
        overScrollMode="never"
      >
      {!isLoggedIn ? (
        <View style={[styles.guestCard, !isDark && styles.guestCardLight]}>
          <View style={styles.guestIconBox}>
            <ShieldCheck size={32} color="#00B368" />
          </View>
          <Text style={[styles.guestTitle, !isDark && styles.textDark]}>
            Área de Sócio & Perfil do Adepto
          </Text>
          <Text style={[styles.guestDesc, !isDark && styles.textMutedDark]}>
            Inicia sessão com a tua conta para acederes ao cartão digital de
            bancada, crachás de presença nos Arcos e vantagens exclusivas de sócio.
          </Text>
          <TouchableOpacity
            style={styles.guestLoginBtn}
            onPress={onOpenAuth}
            activeOpacity={0.85}
          >
            <LogIn size={16} color="#FFF" />
            <Text style={styles.guestLoginBtnText}>
              Iniciar Sessão
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {/* 1. CARTÃO DIGITAL DO SÓCIO DA CLAQUE G39 */}
          <View style={styles.cardSection}>
            <HolographicMemberCard
              user={user}
              isQuotaPending={isQuotaPending}
              isQuotaAwaitingValidation={isQuotaAwaitingValidation}
              onPayQuota={onPayQuota}
              onEditProfile={() => setEditProfileModalVisible(true)}
              onOpenWalletPass={onOpenWalletPass}
              isDark={isDark}
            />
          </View>

          {/* 3. PAGAMENTO DE QUOTAS */}
          <View style={styles.quotasSection}>
            <TouchableOpacity
              style={[styles.settingsBtn, !isDark && styles.settingsBtnLight]}
              onPress={() => setPagamentosModalVisible(true)}
              activeOpacity={0.85}
            >
              <View style={styles.settingsBtnLeft}>
                <View
                  style={[
                    styles.settingsIconBox,
                    !isDark && styles.settingsIconBoxLight,
                  ]}
                >
                  <CreditCard
                    size={17}
                    color={isDark ? '#031008' : '#FFFFFF'}
                    strokeWidth={2.4}
                  />
                </View>
                <View>
                  <View style={styles.settingsTitleRow}>
                    <Text
                      style={[styles.settingsBtnTitle, !isDark && styles.textDark]}
                    >
                      Pagamento de Quotas
                    </Text>
                    <View style={styles.settingsConfigBadge}>
                      <Text style={styles.settingsConfigBadgeText}>
                        {quotaTransactions.length} {quotaTransactions.length === 1 ? 'quota' : 'quotas'}
                      </Text>
                    </View>
                  </View>
                  <Text
                    style={[
                      styles.settingsBtnSubtitle,
                      !isDark && styles.textMutedDark,
                    ]}
                  >
                    Histórico de quotas anuais e comprovativos
                  </Text>
                </View>
              </View>
              <ChevronRight
                size={16}
                color={isDark ? COLORS.textMuted : '#7E9187'}
              />
            </TouchableOpacity>
          </View>

          {/* PEQUENA DIVISÃO */}
          <View
            style={[
              styles.profileSectionDivider,
              !isDark && styles.profileSectionDividerLight,
            ]}
          />

          {/* 4. ATIVIDADE DE BANCADA */}
          <View style={styles.loyaltySection}>
            <View style={styles.loyaltyHeaderRow}>
              <View style={styles.loyaltyTitleGroup}>
                <Award size={16} color={isDark ? COLORS.gold : '#00874E'} />
                <Text style={[styles.sectionHeaderTitle, !isDark && styles.textDark]}>
                  Atividade de Bancada
                </Text>
              </View>
              <TouchableOpacity
                style={[
                  styles.loyaltyHeaderBtn,
                  !isDark && styles.loyaltyHeaderBtnLight,
                ]}
                onPress={() => setFidelidadeModalVisible(true)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.loyaltyHeaderBtnText,
                    !isDark && styles.loyaltyHeaderBtnTextLight,
                  ]}
                >
                  Ver Mais
                </Text>
                <ChevronRight size={13} color={isDark ? '#00E676' : '#00874E'} />
              </TouchableOpacity>
            </View>

            {/* Botão de Check-in NFC no Estádio */}
            <TouchableOpacity
              style={[styles.checkInBtn, hasCheckedIn && styles.checkInBtnActive]}
              onPress={handleOpenNfcCheckIn}
              activeOpacity={0.85}
            >
              {hasCheckedIn ? (
                <>
                  <CheckCircle2 size={16} color="#00E676" strokeWidth={2.4} />
                  <Text style={[styles.checkInBtnText, styles.checkInBtnTextActive]}>
                    Presença Validada via NFC nos Arcos!
                  </Text>
                </>
              ) : (
                <>
                  <Nfc size={16} color="#031008" strokeWidth={2.4} />
                  <Text style={styles.checkInBtnText}>Faça Check-In via NFC</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Botão de Terminar Sessão (Logout · posicionado junto à LiquidGlassNavBar) */}
          {onLogout && (
            <TouchableOpacity
              style={[styles.logoutBtn, !isDark && styles.logoutBtnLight]}
              onPress={onLogout}
              activeOpacity={0.8}
            >
              <LogOut size={16} color="#FF5252" />
              <Text style={styles.logoutBtnText}>Terminar Sessão</Text>
            </TouchableOpacity>
          )}
        </>
      )}

      {/* Modais montados sob demanda para melhor desempenho em smartphones */}
      {nfcModalVisible && (
        <NfcCheckInModal
          visible={nfcModalVisible}
          onClose={() => setNfcModalVisible(false)}
          onCheckInSuccess={handleNfcSuccess}
          user={user}
          isDark={isDark}
        />
      )}

      {editProfileModalVisible && (
        <EditProfileModal
          visible={editProfileModalVisible}
          onClose={() => setEditProfileModalVisible(false)}
          user={user}
          onSaveUser={handleSaveUser}
          isDark={isDark}
        />
      )}

      {fidelidadeModalVisible && (
        <FidelidadeModal
          visible={fidelidadeModalVisible}
          onClose={() => setFidelidadeModalVisible(false)}
          hasCheckedIn={hasCheckedIn}
          achievements={achievements}
          isDark={isDark}
          onOpenNfcCheckIn={handleOpenNfcCheckIn}
        />
      )}

      {pagamentosModalVisible && (
        <PagamentosModal
          visible={pagamentosModalVisible}
          onClose={() => setPagamentosModalVisible(false)}
          transactions={quotaTransactions}
          onViewReceipt={onViewReceipt}
          user={user}
          isDark={isDark}
        />
      )}

      <View style={{ height: 92 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#060907',
    position: 'relative',
    overflow: 'hidden',
  },
  containerLight: {
    backgroundColor: '#F5F8F6',
  },
  backgroundContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 64,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    zIndex: 0,
  },
  backgroundImage: {
    width: '88%',
    maxWidth: 380,
    aspectRatio: 1,
    opacity: 0.52,
  },
  backgroundImageLight: {
    opacity: 0.44,
  },
  backgroundOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
  },
  backgroundOverlayLight: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
  },
  scrollView: {
    flex: 1,
    width: '100%',
    zIndex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  sectionTitleHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionHeaderTitle: {
    fontFamily: RETRO_FONTS.display,
    color: COLORS.white,
    fontSize: 17,
    fontWeight: '400',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  headerEditBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0, 230, 118, 0.12)',
    paddingVertical: 4,
    paddingHorizontal: 9,
    borderRadius: 2,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.42)',
  },
  headerEditBtnText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  headerEditBtnTextLight: {
    color: '#008751',
  },

  // 1. Cartão Holográfico Expandido
  cardSection: {
    marginBottom: 20,
  },
  holographicCard: {
    backgroundColor: '#0B110D',
    borderRadius: 4,
    borderWidth: 2,
    borderColor: 'rgba(212, 175, 55, 0.55)',
    padding: 16,
    opacity: 0.98,
    position: 'relative',
    overflow: 'hidden',
    ...Platform.select({
      web: {
        contain: 'paint',
        boxShadow: '5px 5px 0 #008751',
      },
    }),
  },
  holographicCardWhite: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(0, 135, 78, 0.45)',
    ...Platform.select({
      web: {
        boxShadow:
          '0 14px 32px rgba(0, 0, 0, 0.45), 0 0 22px rgba(0, 230, 118, 0.18)',
      },
    }),
  },
  holoSheenOverlay: {
    position: 'absolute',
    top: -20,
    right: -20,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(242, 182, 0, 0.08)',
  },
  holoSheenOverlayWhite: {
    backgroundColor: 'rgba(0, 179, 104, 0.09)',
  },
  cardBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 13,
  },
  memberPhotoWrapper: {
    position: 'relative',
  },
  memberPhoto: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#00B368',
    overflow: 'hidden',
    padding: 4,
  },
  memberPhotoDefaultLogo: {
    width: '100%',
    height: '100%',
  },
  memberPhotoImg: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 2,
    borderColor: '#00B368',
  },
  memberPhotoInitial: {
    color: '#FFF',
    fontSize: 21,
    fontWeight: '900',
  },
  memberPhotoRing: {
    position: 'absolute',
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    borderRadius: 29,
    borderWidth: 1,
    borderColor: 'rgba(0, 179, 104, 0.5)',
  },
  memberInfoCol: {
    flex: 1,
  },
  memberName: {
    color: COLORS.white,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '800',
  },
  memberNameWhiteCard: {
    color: '#101C16',
  },
  cardEditBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(0, 230, 118, 0.12)',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.3)',
  },
  cardEditBtnWhiteCard: {
    backgroundColor: '#00874E',
    borderColor: 'rgba(0, 93, 53, 0.45)',
  },
  cardEditBtnText: {
    color: '#00E676',
    fontSize: 11.5,
    fontWeight: '800',
  },
  cardEditBtnTextWhiteCard: {
    color: '#FFFFFF',
  },

  // Grelha de Dados Oficiais
  cardDataContainer: {
    backgroundColor: 'rgba(10, 18, 14, 0.75)',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 10,
  },
  cardDataContainerWhiteCard: {
    backgroundColor: '#F3F8F5',
    borderColor: 'rgba(0, 135, 78, 0.16)',
  },
  cardDataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardDataCol: {
    flex: 1,
    alignItems: 'center',
  },
  cardDataDivider: {
    width: 1,
    height: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  cardDataDividerWhiteCard: {
    backgroundColor: 'rgba(0, 135, 78, 0.18)',
  },
  dataLabel: {
    color: COLORS.textMuted,
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 3,
  },
  dataLabelWhiteCard: {
    color: '#5A6E63',
  },
  dataVal: {
    color: COLORS.white,
    fontSize: 12.5,
    fontWeight: '800',
  },
  dataValWhiteCard: {
    color: '#101C16',
  },

  // Rodapé Quota Anual
  cardFooterData: {
    backgroundColor: 'rgba(5, 14, 9, 0.92)',
    borderRadius: 9,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: 'rgba(218, 165, 32, 0.35)',
  },
  cardFooterDataWhiteCard: {
    backgroundColor: '#FFFBEB',
    borderColor: 'rgba(217, 119, 6, 0.35)',
  },
  cardFooterDataPaid: {
    backgroundColor: 'rgba(0, 40, 22, 0.85)',
    borderColor: 'rgba(0, 230, 118, 0.35)',
  },
  cardFooterDataPaidWhiteCard: {
    backgroundColor: '#ECFDF5',
    borderColor: 'rgba(0, 135, 78, 0.32)',
  },
  cardQuotaSimpleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardQuotaLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardQuotaDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFB74D',
  },
  cardQuotaDotPaid: {
    backgroundColor: '#00E676',
  },
  cardQuotaSimpleLabel: {
    color: '#F4E8C1',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  cardQuotaSimpleLabelWhiteCard: {
    color: '#101C16',
  },
  cardPayBtn: {
    backgroundColor: '#00874E',
    paddingVertical: 5,
    paddingHorizontal: 11,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: 'rgba(218, 165, 32, 0.6)',
  },
  cardPayBtnText: {
    color: '#FFF',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  cardPaidSuccessBtn: {
    backgroundColor: 'rgba(0, 200, 83, 0.2)',
    paddingVertical: 4,
    paddingHorizontal: 9,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.5)',
  },
  cardPaidSuccessBtnWhiteCard: {
    backgroundColor: '#00874E',
    borderColor: 'rgba(0, 93, 53, 0.45)',
  },
  cardPaidSuccessText: {
    color: '#00E676',
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  cardPaidSuccessTextWhiteCard: {
    color: '#FFFFFF',
  },
  cardAwaitingBtn: {
    backgroundColor: 'rgba(255, 183, 77, 0.18)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 183, 77, 0.5)',
  },
  cardAwaitingBtnWhiteCard: {
    backgroundColor: '#FEF3C7',
    borderColor: 'rgba(217, 119, 6, 0.45)',
  },
  cardAwaitingText: {
    color: '#FFB74D',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  cardAwaitingTextWhiteCard: {
    color: '#B45309',
  },

  // Botões Carteira Digital Integrados no Cartão
  cardWalletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
  },
  cardWalletBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    borderRadius: 10,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  cardWalletBtnHalf: {
    flex: 1,
    justifyContent: 'center',
  },
  cardWalletIconGoogle: {
    width: 18,
    height: 18,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0.5,
    borderColor: 'rgba(66, 133, 244, 0.4)',
  },
  cardGoogleGlyph: {
    color: '#4285F4',
    fontSize: 11,
    fontWeight: '900',
    lineHeight: 13,
  },
  cardWalletBtnLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderColor: 'rgba(0, 135, 78, 0.22)',
  },
  cardWalletLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  cardWalletIconBlack: {
    width: 18,
    height: 18,
    borderRadius: 4,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  cardAppleGlyph: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
    lineHeight: 12,
  },
  cardWalletText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  cardWalletTextWhiteCard: {
    color: '#101C16',
  },
  cardWalletTextLight: {
    color: '#0E1712',
  },
  cardWalletBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(0, 230, 118, 0.12)',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 5,
    borderWidth: 0.5,
    borderColor: 'rgba(0, 230, 118, 0.3)',
  },
  cardWalletBadgeLight: {
    backgroundColor: 'rgba(0, 135, 78, 0.1)',
    borderColor: 'rgba(0, 135, 78, 0.25)',
  },
  cardWalletBadgeText: {
    color: '#00E676',
    fontSize: 8.5,
    fontWeight: '800',
  },
  cardWalletBadgeTextLight: {
    color: '#00874E',
  },

  // 2. Fidelidade de Bancada & Gamificação
  loyaltySection: {
    marginBottom: 22,
  },
  loyaltyHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  loyaltyTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  loyaltyHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0, 230, 118, 0.12)',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.3)',
  },
  loyaltyHeaderBtnLight: {
    backgroundColor: 'rgba(0, 135, 78, 0.1)',
    borderColor: 'rgba(0, 135, 78, 0.25)',
  },
  loyaltyHeaderBtnText: {
    color: '#00E676',
    fontSize: 12,
    fontWeight: '800',
  },
  loyaltyHeaderBtnTextLight: {
    color: '#00874E',
  },
  checkInBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    ...RETRO_UI.btnPrimary,
    minHeight: 46,
    paddingVertical: 13,
    paddingHorizontal: 14,
  },
  checkInBtnActive: {
    backgroundColor: '#0B110D',
    borderColor: '#00E676',
  },
  checkInBtnText: {
    ...RETRO_UI.btnPrimaryText,
    fontSize: 11.5,
  },
  checkInBtnTextActive: {
    color: '#00E676',
  },

  // 1. Definições da App (Topo)
  settingsTopSection: {
    marginBottom: 16,
  },
  // 3. Quotas
  quotasSection: {
    marginBottom: 18,
  },
  // Divisão Visual
  profileSectionDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    marginVertical: 4,
    marginBottom: 20,
    borderRadius: 1,
  },
  profileSectionDividerLight: {
    backgroundColor: 'rgba(0, 135, 78, 0.12)',
  },
  settingsSection: {
    marginBottom: 16,
  },
  settingsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#0B110D',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.42)',
    borderRadius: 4,
    paddingVertical: 14,
    paddingHorizontal: 15,
    opacity: 0.96,
    ...Platform.select({
      web: {
        boxShadow: '4px 4px 0 #008751',
      },
      default: {
        shadowColor: '#008751',
        shadowOffset: { width: 3, height: 3 },
        shadowOpacity: 0.85,
        shadowRadius: 0,
        elevation: 4,
      },
    }),
  },
  settingsBtnLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#008751',
    opacity: 0.96,
  },
  settingsBtnLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  settingsIconBox: {
    width: 36,
    height: 36,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    ...DARK_ICON_BOX,
  },
  settingsIconBoxLight: {
    ...LIGHT_ICON_BOX,
  },
  settingsTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    flexWrap: 'wrap',
  },
  settingsBtnTitle: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 16,
    fontWeight: '400',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  settingsConfigBadge: {
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.42)',
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 2,
  },
  settingsConfigBadgeText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  alertsUnreadBadge: {
    backgroundColor: '#FF5252',
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 6,
  },
  alertsUnreadBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '900',
  },
  settingsBtnSubtitle: {
    color: '#C2D6CB',
    fontSize: 10.5,
    marginTop: 1,
  },

  // 4. Apoio
  supportSection: {
    marginBottom: 16,
  },
  supportCard: {
    backgroundColor: '#14201A',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    gap: 8,
  },
  supportCardLight: {
    backgroundColor: '#F8FAF9',
    borderColor: 'rgba(0, 135, 78, 0.15)',
  },
  supportRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  supportLabel: {
    color: COLORS.textSecondary,
    fontSize: 10.5,
    flexShrink: 1,
  },
  supportVal: {
    color: COLORS.white,
    fontSize: 10.5,
    fontWeight: '700',
  },

  // 5. Logout
  logoutBtn: {
    marginTop: 'auto',
    marginBottom: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 82, 82, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 82, 82, 0.3)',
    borderRadius: 14,
    paddingVertical: 11,
  },
  logoutBtnLight: {
    backgroundColor: '#FFF2F2',
    borderColor: 'rgba(255, 82, 82, 0.35)',
  },
  logoutBtnText: {
    color: '#FF5252',
    fontSize: 12.5,
    fontWeight: '700',
  },

  // Utilizador não autenticado
  guestCard: {
    backgroundColor: '#111D16',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 179, 104, 0.3)',
    padding: 24,
    alignItems: 'center',
    gap: 12,
    marginTop: 16,
  },
  guestCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(0, 135, 78, 0.22)',
  },
  guestIconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(0, 179, 104, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  guestTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFF',
    textAlign: 'center',
  },
  guestDesc: {
    fontSize: 13,
    color: '#9CAFA4',
    textAlign: 'center',
    lineHeight: 19,
  },
  guestLoginBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#00B368',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginTop: 8,
    width: '100%',
  },
  guestLoginBtnText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '800',
  },
  containerLight: {
    backgroundColor: '#FFFFFF',
  },
  textDark: {
    color: '#0E1712',
  },
  textMutedDark: {
    color: '#556A5E',
  },
});

export default memo(ProfileScreen);
