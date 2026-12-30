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
        !isDark && styles.holographicCardLight,
        Platform.OS === 'web' && {
          transform: `perspective(1000px) rotateX(${tiltAngle.y}deg) rotateY(${tiltAngle.x}deg)`,
          transition: 'transform 0.15s ease-out',
        },
      ]}
      onMouseMove={handleCardTouch}
      onMouseLeave={handleCardLeave}
    >
      {/* Brilho metálico holográfico */}
      <View style={[styles.holoSheenOverlay, !isDark && styles.holoSheenOverlayLight]} />

      {/* Barra Retro-Ultra de Identificação Oficial */}
      <View style={[styles.cardRetroHeader, !isDark && styles.cardRetroHeaderLight]}>
        <View style={styles.cardRetroBadge}>
          <ShieldCheck size={12} color={isDark ? '#00E676' : '#008751'} strokeWidth={2.5} />
          <Text style={[styles.cardRetroBadgeText, !isDark && styles.cardRetroBadgeTextLight]}>
            CARTÃO DIGITAL · G39
          </Text>
        </View>
        <Text style={[styles.cardRetroTag, !isDark && styles.cardRetroTagLight]}>
          SÓCIO OFICIAL
        </Text>
      </View>

      {/* Miolo do Cartão: Foto, Identificação & Ação de Editar */}
      <View style={styles.cardBody}>
        <View style={styles.memberPhotoWrapper}>
          {user?.avatar && !avatarError ? (
            <Image
              source={{ uri: user.avatar }}
              style={[styles.memberPhotoImg, !isDark && styles.memberPhotoImgLight]}
              onError={() => setAvatarError(true)}
            />
          ) : (
            <View style={[styles.memberPhoto, !isDark && styles.memberPhotoLight]}>
              <Image
                source={require('../../assets/logo_39.png')}
                style={styles.memberPhotoDefaultLogo}
                resizeMode="contain"
              />
            </View>
          )}
        </View>

        <View style={styles.memberInfoCol}>
          <Text style={[styles.memberName, !isDark && styles.memberNameLight]} numberOfLines={2}>
            {user?.name || 'Sócio Grupo 39'}
          </Text>
        </View>

        {/* Botão Compacto Editar Perfil (Nome e Avatar) */}
        {onEditProfile && (
          <TouchableOpacity
            style={[styles.cardEditBtn, !isDark && styles.cardEditBtnLight]}
            onPress={onEditProfile}
            activeOpacity={0.8}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Edit3 size={11} color={isDark ? '#00E676' : '#FFFFFF'} />
            <Text style={[styles.cardEditBtnText, !isDark && styles.cardEditBtnTextLight]}>
              Editar
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Dados Oficiais do Sócio (Formato Retro-Ultra) */}
      <View style={[styles.cardDataContainer, !isDark && styles.cardDataContainerLight]}>
        <View style={styles.cardDataRow}>
          <View style={styles.cardDataCol}>
            <Text style={[styles.dataLabel, !isDark && styles.dataLabelLight]}>N.º SÓCIO</Text>
            <Text style={[styles.dataVal, !isDark && styles.dataValLight]}>#{user?.memberNumber || '039'}</Text>
          </View>

          <View style={[styles.cardDataDivider, !isDark && styles.cardDataDividerLight]} />

          <View style={styles.cardDataCol}>
            <Text style={[styles.dataLabel, !isDark && styles.dataLabelLight]}>ÉPOCA</Text>
            <Text style={[styles.dataVal, !isDark && styles.dataValLight]}>2026 / 2027</Text>
          </View>

          <View style={[styles.cardDataDivider, !isDark && styles.cardDataDividerLight]} />

          <View style={styles.cardDataCol}>
            <Text style={[styles.dataLabel, !isDark && styles.dataLabelLight]}>VALIDADE</Text>
            <Text style={[styles.dataVal, !isDark && styles.dataValLight]}>
              {formatValidadeDate(user?.validade || user?.pagamento)}
            </Text>
          </View>
        </View>
      </View>

      {/* Rodapé do Cartão: Quota Anual Compacta */}
      <View
        style={[
          styles.cardFooterData,
          !isDark && styles.cardFooterDataLight,
          !isQuotaPending && !isQuotaAwaitingValidation && (isDark ? styles.cardFooterDataPaid : styles.cardFooterDataPaidLight),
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
            <Text style={[styles.cardQuotaSimpleLabel, !isDark && styles.cardQuotaSimpleLabelLight]}>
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
            <View style={[styles.cardAwaitingBtn, !isDark && styles.cardAwaitingBtnLight]}>
              <Text style={[styles.cardAwaitingText, !isDark && styles.cardAwaitingTextLight]}>
                AGUARDA VALIDAÇÃO
              </Text>
            </View>
          ) : (
            <View style={[styles.cardPaidSuccessBtn, !isDark && styles.cardPaidSuccessBtnLight]}>
              <Check size={10} color={isDark ? '#031008' : '#FFFFFF'} strokeWidth={3} />
              <Text style={[styles.cardPaidSuccessText, !isDark && styles.cardPaidSuccessTextLight]}>
                EM DIA
              </Text>
            </View>
          )}
        </View>
      </View>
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
              <View style={[styles.loyaltyTitleGroup, !isDark && styles.loyaltyTitleGroupLight]}>
                <Award size={15} color={isDark ? '#00E676' : '#008751'} strokeWidth={2.4} />
                <Text
                  style={[styles.loyaltyTitleText, !isDark && styles.textDark]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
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
                <ChevronRight size={11} color={isDark ? '#00E676' : '#008751'} strokeWidth={2.5} />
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

  // 1. Cartão Digital Retro-Ultra
  cardSection: {
    marginBottom: 20,
  },
  holographicCard: {
    backgroundColor: '#000000',
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#00E676',
    padding: 15,
    opacity: 1,
    position: 'relative',
    overflow: 'hidden',
    ...Platform.select({
      web: {
        contain: 'paint',
        boxShadow: '5px 5px 0 #00C853',
      },
      default: {
        shadowColor: '#00C853',
        shadowOffset: { width: 4, height: 4 },
        shadowOpacity: 0.95,
        shadowRadius: 0,
        elevation: 6,
      },
    }),
  },
  holographicCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#00E676',
    ...Platform.select({
      web: {
        boxShadow: '5px 5px 0 #00C853',
      },
      default: {
        shadowColor: '#00C853',
        shadowOffset: { width: 4, height: 4 },
        shadowOpacity: 0.85,
        shadowRadius: 0,
        elevation: 5,
      },
    }),
  },
  holoSheenOverlay: {
    position: 'absolute',
    top: -28,
    right: -28,
    width: 110,
    height: 110,
    borderRadius: 4,
    transform: [{ rotate: '45deg' }],
    backgroundColor: 'rgba(0, 230, 118, 0.06)',
  },
  holoSheenOverlayLight: {
    backgroundColor: 'rgba(0, 135, 81, 0.06)',
  },
  cardRetroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 10,
    marginBottom: 12,
    borderBottomWidth: 1.5,
    borderBottomColor: 'rgba(0, 230, 118, 0.28)',
  },
  cardRetroHeaderLight: {
    borderBottomColor: 'rgba(0, 135, 81, 0.22)',
  },
  cardRetroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  cardRetroBadgeText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  cardRetroBadgeTextLight: {
    color: '#008751',
  },
  cardRetroTag: {
    fontFamily: RETRO_FONTS.mono,
    color: '#F2EFE6',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.45)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 2,
  },
  cardRetroTagLight: {
    color: '#008751',
    backgroundColor: 'rgba(0, 135, 81, 0.1)',
    borderColor: 'rgba(0, 135, 81, 0.35)',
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
    width: 52,
    height: 52,
    borderRadius: 4,
    backgroundColor: '#080D0A',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#00E676',
    overflow: 'hidden',
    padding: 4,
  },
  memberPhotoLight: {
    backgroundColor: '#F3F8F5',
    borderColor: '#008751',
  },
  memberPhotoDefaultLogo: {
    width: '100%',
    height: '100%',
  },
  memberPhotoImg: {
    width: 52,
    height: 52,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#00E676',
  },
  memberPhotoImgLight: {
    borderColor: '#008751',
  },
  memberInfoCol: {
    flex: 1,
  },
  memberName: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '400',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  memberNameLight: {
    color: '#0E1712',
  },
  cardEditBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 2,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.65)',
  },
  cardEditBtnLight: {
    backgroundColor: '#008751',
    borderColor: '#005D35',
  },
  cardEditBtnText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  cardEditBtnTextLight: {
    color: '#FFFFFF',
  },

  // Grelha de Dados Oficiais Retro-Ultra
  cardDataContainer: {
    backgroundColor: '#080D0A',
    borderRadius: 2,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.35)',
    marginBottom: 10,
  },
  cardDataContainerLight: {
    backgroundColor: '#F3F8F5',
    borderColor: 'rgba(0, 135, 81, 0.28)',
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
    width: 1.5,
    height: 24,
    backgroundColor: 'rgba(0, 230, 118, 0.25)',
  },
  cardDataDividerLight: {
    backgroundColor: 'rgba(0, 135, 81, 0.22)',
  },
  dataLabel: {
    fontFamily: RETRO_FONTS.mono,
    color: '#7B8F84',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 3,
  },
  dataLabelLight: {
    color: '#5A6E63',
  },
  dataVal: {
    fontFamily: RETRO_FONTS.mono,
    color: '#F2EFE6',
    fontSize: 12.5,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  dataValLight: {
    color: '#0E1712',
  },

  // Rodapé Quota Anual Retro-Ultra
  cardFooterData: {
    backgroundColor: '#080D0A',
    borderRadius: 2,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(212, 175, 55, 0.55)',
  },
  cardFooterDataLight: {
    backgroundColor: '#FFFBEB',
    borderColor: 'rgba(217, 119, 6, 0.45)',
  },
  cardFooterDataPaid: {
    backgroundColor: '#06120B',
    borderColor: 'rgba(0, 230, 118, 0.65)',
  },
  cardFooterDataPaidLight: {
    backgroundColor: '#ECFDF5',
    borderColor: 'rgba(0, 135, 81, 0.45)',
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
    width: 7,
    height: 7,
    borderRadius: 1,
    backgroundColor: '#D4AF37',
  },
  cardQuotaDotPaid: {
    backgroundColor: '#00E676',
  },
  cardQuotaSimpleLabel: {
    fontFamily: RETRO_FONTS.mono,
    color: '#F2EFE6',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  cardQuotaSimpleLabelLight: {
    color: '#0E1712',
  },
  cardPayBtn: {
    backgroundColor: '#00E676',
    paddingVertical: 5,
    paddingHorizontal: 11,
    borderRadius: 2,
    borderWidth: 1.5,
    borderColor: '#031008',
    ...Platform.select({
      web: { boxShadow: '2px 2px 0 #00C853' },
    }),
  },
  cardPayBtnText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#031008',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  cardPaidSuccessBtn: {
    backgroundColor: '#00E676',
    paddingVertical: 4,
    paddingHorizontal: 9,
    borderRadius: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1.5,
    borderColor: '#031008',
  },
  cardPaidSuccessBtnLight: {
    backgroundColor: '#008751',
    borderColor: '#005D35',
  },
  cardPaidSuccessText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#031008',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  cardPaidSuccessTextLight: {
    color: '#FFFFFF',
  },
  cardAwaitingBtn: {
    backgroundColor: 'rgba(212, 175, 55, 0.16)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 2,
    borderWidth: 1.5,
    borderColor: 'rgba(212, 175, 55, 0.65)',
  },
  cardAwaitingBtnLight: {
    backgroundColor: '#FEF3C7',
    borderColor: 'rgba(217, 119, 6, 0.55)',
  },
  cardAwaitingText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#D4AF37',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  cardAwaitingTextLight: {
    color: '#B45309',
  },

  // Botões Carteira Digital Integrados no Cartão (Retro-Ultra)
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
    backgroundColor: '#080D0A',
    borderRadius: 2,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.55)',
    ...Platform.select({
      web: { boxShadow: '3px 3px 0 #00C853' },
      default: {
        shadowColor: '#00C853',
        shadowOffset: { width: 2, height: 2 },
        shadowOpacity: 0.85,
        shadowRadius: 0,
        elevation: 3,
      },
    }),
  },
  cardWalletBtnHalf: {
    flex: 1,
    justifyContent: 'center',
  },
  cardWalletIconGoogle: {
    width: 18,
    height: 18,
    borderRadius: 2,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(66, 133, 244, 0.45)',
  },
  cardGoogleGlyph: {
    color: '#4285F4',
    fontSize: 11,
    fontWeight: '900',
    lineHeight: 13,
  },
  cardWalletBtnLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(0, 135, 81, 0.45)',
    ...Platform.select({
      web: { boxShadow: '3px 3px 0 rgba(0, 135, 81, 0.25)' },
    }),
  },
  cardWalletLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    flex: 1,
    justifyContent: 'center',
  },
  cardWalletIconBlack: {
    width: 18,
    height: 18,
    borderRadius: 2,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
  },
  cardAppleGlyph: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
    lineHeight: 12,
  },
  cardWalletText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#F2EFE6',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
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
    gap: 10,
    marginBottom: 14,
  },
  loyaltyTitleGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: '#000000',
    minHeight: 38,
    paddingVertical: 7,
    paddingHorizontal: 11,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.58)',
    ...Platform.select({
      web: { boxShadow: '3px 3px 0 #00C853' },
      default: {
        shadowColor: '#00C853',
        shadowOffset: { width: 2, height: 2 },
        shadowOpacity: 0.85,
        shadowRadius: 0,
        elevation: 4,
      },
    }),
  },
  loyaltyTitleGroupLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#00E676',
    ...Platform.select({
      web: { boxShadow: '3px 3px 0 #00C853' },
    }),
  },
  loyaltyTitleText: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 15.5,
    fontWeight: '400',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    textAlign: 'center',
    flexShrink: 1,
  },
  loyaltyHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
    backgroundColor: '#000000',
    minHeight: 38,
    paddingVertical: 7,
    paddingHorizontal: 6,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#00E676',
    ...Platform.select({
      web: { boxShadow: '3px 3px 0 #00C853' },
      default: {
        shadowColor: '#00C853',
        shadowOffset: { width: 2, height: 2 },
        shadowOpacity: 0.85,
        shadowRadius: 0,
        elevation: 4,
      },
    }),
  },
  loyaltyHeaderBtnLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#00E676',
    ...Platform.select({
      web: { boxShadow: '3px 3px 0 #00C853' },
    }),
  },
  loyaltyHeaderBtnText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.2,
    textTransform: 'uppercase',
  },
  loyaltyHeaderBtnTextLight: {
    color: '#008751',
  },
  checkInBtn: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    ...RETRO_UI.btnPrimary,
    width: '92%',
    minHeight: 50,
    minWidth: 320,
    paddingVertical: 14,
    paddingHorizontal: 36,
    maxWidth: 360,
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
    marginBottom: 34,
  },
  // Divisão Visual
  profileSectionDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    marginTop: 10,
    marginBottom: 36,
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
    backgroundColor: '#000000',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.72)',
    borderRadius: 4,
    paddingVertical: 14,
    paddingHorizontal: 15,
    opacity: 1,
    ...Platform.select({
      web: {
        boxShadow: '4px 4px 0 #00C853',
      },
      default: {
        shadowColor: '#00C853',
        shadowOffset: { width: 3, height: 3 },
        shadowOpacity: 0.9,
        shadowRadius: 0,
        elevation: 6,
      },
    }),
  },
  settingsBtnLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#00E676',
    opacity: 1,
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

  // 5. Logout Retro-Ultra
  logoutBtn: {
    marginTop: 'auto',
    marginBottom: 4,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#000000',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 82, 82, 0.78)',
    borderRadius: 4,
    minHeight: 46,
    minWidth: 236,
    paddingVertical: 12,
    paddingHorizontal: 36,
    ...Platform.select({
      web: { boxShadow: '4px 4px 0 #FF5252' },
      default: {
        shadowColor: '#FF5252',
        shadowOffset: { width: 3, height: 3 },
        shadowOpacity: 0.9,
        shadowRadius: 0,
        elevation: 5,
      },
    }),
  },
  logoutBtnLight: {
    backgroundColor: '#FFF5F5',
    borderColor: '#FF5252',
    ...Platform.select({
      web: { boxShadow: '4px 4px 0 rgba(255, 82, 82, 0.35)' },
    }),
  },
  logoutBtnText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#FF5252',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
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
