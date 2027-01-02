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
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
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
import LiquidGlassSurface from '../components/LiquidGlassSurface';
import StaggerItem from '../components/StaggerItem';
import ElasticScrollView from '../components/ElasticScrollView';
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
  const { width } = useWindowDimensions();
  const isCompactPhone = width < 380;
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
      <LinearGradient
        colors={['#2E7358', '#1A4E3A', '#0D2D20']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.cardGradientInner, isCompactPhone && styles.cardGradientInnerCompact]}
      >
        {/* Marca de água do emblema da claque no fundo (estilo cartão Rio Ave FC) */}
        <Image
          source={require('../../assets/logo_39.png')}
          style={[styles.cardWatermarkLogo, isCompactPhone && styles.cardWatermarkLogoCompact]}
          resizeMode="contain"
        />

        {/* Topo do Cartão: Marca Grupo 39 à esquerda + Foto quadrada branca à direita */}
        <View style={styles.rioAveTopRow}>
          <View style={styles.rioAveBrandCol}>
            <View style={styles.rioAveLogoRow}>
              <Image
                source={require('../../assets/logo_39.png')}
                style={[styles.rioAveEmblem, isCompactPhone && styles.rioAveEmblemCompact]}
                resizeMode="contain"
              />
              <View style={styles.rioAveTitleWrap}>
                <Text
                  style={[styles.rioAveBrandTitle, isCompactPhone && styles.rioAveBrandTitleCompact]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.82}
                  maxFontSizeMultiplier={1.15}
                >
                  GRUPO 39
                </Text>
              </View>
            </View>

            {onEditProfile && (
              <View style={styles.rioAveMetaBadges}>
                <TouchableOpacity
                  style={styles.cardEditBtn}
                  onPress={onEditProfile}
                  activeOpacity={0.8}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Edit3 size={10} color="#FFFFFF" />
                  <Text style={styles.cardEditBtnText} maxFontSizeMultiplier={1.15}>
                    Editar
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Caixa branca quadrada com cantos arredondados para a foto (direita) */}
          <View style={[styles.rioAvePhotoBox, isCompactPhone && styles.rioAvePhotoBoxCompact]}>
            {user?.avatar && !avatarError ? (
              <Image
                source={{ uri: user.avatar }}
                style={styles.rioAvePhotoImg}
                onError={() => setAvatarError(true)}
              />
            ) : (
              <Image
                source={require('../../assets/logo_39.png')}
                style={[styles.rioAvePhotoFallback, isCompactPhone && styles.rioAvePhotoFallbackCompact]}
                resizeMode="contain"
              />
            )}
          </View>
        </View>

        {/* 3 Faixas brancas horizontais com os dados oficiais (inspiradas nas 3 barras do cartão Rio Ave) */}
        <View style={[styles.rioAveStripsCol, isCompactPhone && styles.rioAveStripsColCompact]}>
          <View style={styles.rioAveWhiteStrip}>
            <Text style={styles.rioAveStripLabel} numberOfLines={1} maxFontSizeMultiplier={1.15}>
              N.º SÓCIO
            </Text>
            <Text style={styles.rioAveStripValue} numberOfLines={1} maxFontSizeMultiplier={1.15}>
              #{user?.memberNumber || '039'}
            </Text>
          </View>
          <View style={styles.rioAveWhiteStrip}>
            <Text style={styles.rioAveStripLabel} numberOfLines={1} maxFontSizeMultiplier={1.15}>
              ÉPOCA
            </Text>
            <Text style={styles.rioAveStripValue} numberOfLines={1} maxFontSizeMultiplier={1.15}>
              2026 / 2027
            </Text>
          </View>
          <View style={styles.rioAveWhiteStrip}>
            <Text style={styles.rioAveStripLabel} numberOfLines={1} maxFontSizeMultiplier={1.15}>
              VALIDADE
            </Text>
            <Text style={styles.rioAveStripValue} numberOfLines={1} maxFontSizeMultiplier={1.15}>
              {formatValidadeDate(user?.validade || user?.pagamento)}
            </Text>
          </View>
        </View>

        {/* Barra branca longa inferior: Nome do Sócio + Estado da Quota Anual */}
        <View style={styles.rioAveBottomBar}>
          <View style={styles.rioAveNamePill}>
            <Text
              style={[styles.rioAveNameText, isCompactPhone && styles.rioAveNameTextCompact]}
              numberOfLines={1}
              maxFontSizeMultiplier={1.15}
            >
              {user?.name || 'Sócio Grupo 39'}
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
            <View style={styles.cardAwaitingBtn}>
              <Text style={styles.cardAwaitingText}>AGUARDA</Text>
            </View>
          ) : (
            <View style={styles.cardPaidSuccessBtn}>
              <Check size={10} color="#031008" strokeWidth={3} />
              <Text style={styles.cardPaidSuccessText}>EM DIA</Text>
            </View>
          )}
        </View>
      </LinearGradient>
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

  const presences = useMemo(
    () => (Array.isArray(user?.presences) ? user.presences : []),
    [user?.presences]
  );
  const lastThreePresences = useMemo(() => presences.slice(0, 3), [presences]);

  const formatPresenceDate = (raw) => {
    if (!raw) return 'Data indisponível';
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return String(raw);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const min = String(d.getMinutes()).padStart(2, '0');
    return `${dd}/${mm}/${d.getFullYear()} · ${hh}:${min}`;
  };

  const handleNfcSuccess = useCallback(() => {
    setHasCheckedIn(true);
    const now = new Date();
    const record = {
      id: `pres-${now.getTime()}`,
      title: 'Check-In NFC · Bancada Poente',
      venue: 'Estádio do Rio Ave FC',
      date: now.toISOString(),
    };
    const nextPresences = [record, ...presences];
    if (onUpdateUser) {
      onUpdateUser({ presences: nextPresences });
    } else if (authUpdateUser) {
      authUpdateUser({ presences: nextPresences });
    }
    setAchievements((prev) =>
      prev.map((ach) =>
        ach.id === 'ach-1' ? { ...ach, unlocked: true, progress: '4/4 Jogos' } : ach
      )
    );
  }, [presences, onUpdateUser, authUpdateUser]);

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

      <ElasticScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
        removeClippedSubviews={Platform.OS !== 'web'}
        bounces
        overScrollMode="always"
      >
      {!isLoggedIn ? (
        <LiquidGlassSurface
          isDark={isDark}
          variant="card"
          borderRadius={22}
          style={styles.guestCard}
        >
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
        </LiquidGlassSurface>
      ) : (
        <>
          {/* 1. CARTÃO DIGITAL DO SÓCIO DA CLAQUE G39 */}
          <StaggerItem index={0} step={48} offsetY={8} duration={250}>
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
          </StaggerItem>

          {/* 3. PAGAMENTO DE QUOTAS */}
          <StaggerItem index={1} step={48} offsetY={8} duration={250}>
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
                      Histórico de Quotas
                    </Text>
                    <View style={styles.settingsConfigBadge}>
                      <Text style={styles.settingsConfigBadgeText}>
                        {quotaTransactions.length} {quotaTransactions.length === 1 ? 'quota' : 'quotas'}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
              <ChevronRight
                size={16}
                color={isDark ? COLORS.textMuted : '#7E9187'}
              />
            </TouchableOpacity>
          </View>
          </StaggerItem>

          {/* PEQUENA DIVISÃO */}
          <View
            style={[
              styles.profileSectionDivider,
              !isDark && styles.profileSectionDividerLight,
            ]}
          />

          {/* 4. ATIVIDADE DE BANCADA */}
          <StaggerItem index={2} step={48} offsetY={8} duration={250}>
          <LiquidGlassSurface
            isDark={isDark}
            variant="card"
            borderRadius={20}
            tintColor={isDark ? '#0B110D' : undefined}
            style={[styles.loyaltySection, styles.loyaltySectionCard]}
          >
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

            {/* Últimas 3 presenças registadas (botão de Check-In agora está no ecrã Início) */}
            {lastThreePresences.length > 0 ? (
              <View style={styles.presencesPreviewList}>
                {lastThreePresences.map((item, idx) => (
                  <View
                    key={item?.id || `pres-${idx}`}
                    style={[
                      styles.presencePreviewRow,
                      !isDark && styles.presencePreviewRowLight,
                    ]}
                  >
                    <View style={styles.presencePreviewIcon}>
                      <CheckCircle2 size={15} color={isDark ? '#00E676' : '#008751'} strokeWidth={2.3} />
                    </View>
                    <View style={styles.presencePreviewTextCol}>
                      <Text
                        style={[styles.presencePreviewTitle, !isDark && styles.textDark]}
                        numberOfLines={1}
                      >
                        {item?.title || 'Check-In NFC · Bancada Poente'}
                      </Text>
                      <Text
                        style={[styles.presencePreviewMeta, !isDark && styles.textMutedDark]}
                        numberOfLines={1}
                      >
                        {formatPresenceDate(item?.date)}
                        {item?.venue ? ` · ${item.venue}` : ''}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <View
                style={[
                  styles.presenceEmptyRow,
                  !isDark && styles.presencePreviewRowLight,
                ]}
              >
                <Nfc size={16} color={isDark ? '#7E9187' : '#4A5D53'} strokeWidth={2} />
                <Text
                  style={[styles.presenceEmptyText, !isDark && styles.textMutedDark]}
                >
                  Sem presenças registadas. Faz check-in NFC no ecrã Início.
                </Text>
              </View>
            )}
          </LiquidGlassSurface>
          </StaggerItem>

          {/* Botão de Terminar Sessão (Logout · último elemento da aba Perfil) */}
          {onLogout && (
            <StaggerItem index={3} step={48} offsetY={8} duration={250} style={styles.logoutStaggerWrap}>
            <TouchableOpacity
              style={[styles.logoutBtn, !isDark && styles.logoutBtnLight]}
              onPress={onLogout}
              activeOpacity={0.8}
            >
              <LogOut size={16} color="#FF5252" />
              <Text style={styles.logoutBtnText}>Terminar Sessão</Text>
            </TouchableOpacity>
            </StaggerItem>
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
          hasCheckedIn={hasCheckedIn || presences.length > 0}
          presences={presences}
          achievements={achievements}
          isDark={isDark}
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
      </ElasticScrollView>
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

  // 1. Cartão Digital (Inspirado no Cartão Oficial Rio Ave FC · Grupo 39)
  cardSection: {
    marginBottom: 20,
  },
  holographicCard: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#00E676',
    overflow: 'hidden',
    position: 'relative',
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
  cardGradientInner: {
    padding: 15,
    position: 'relative',
    overflow: 'hidden',
    gap: 12,
  },
  cardGradientInnerCompact: {
    padding: 12,
    gap: 10,
  },
  cardWatermarkLogo: {
    position: 'absolute',
    width: 195,
    height: 195,
    left: 4,
    top: 12,
    opacity: 0.13,
  },
  cardWatermarkLogoCompact: {
    width: 168,
    height: 168,
    left: 0,
    top: 14,
  },
  rioAveTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    zIndex: 1,
  },
  rioAveBrandCol: {
    flex: 1,
    minWidth: 0,
    gap: 10,
  },
  rioAveLogoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  rioAveEmblem: {
    width: 40,
    height: 40,
    flexShrink: 0,
  },
  rioAveEmblemCompact: {
    width: 34,
    height: 34,
  },
  rioAveTitleWrap: {
    flex: 1,
    minWidth: 0,
  },
  rioAveBrandTitle: {
    fontFamily: RETRO_FONTS.display,
    color: '#FFFFFF',
    fontSize: 23,
    lineHeight: 25,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    ...Platform.select({
      web: { textShadow: '2px 2px 0 rgba(0, 0, 0, 0.35)' },
    }),
  },
  rioAveBrandTitleCompact: {
    fontSize: 20,
    lineHeight: 22,
    letterSpacing: 0.8,
  },
  rioAveBrandSub: {
    fontFamily: RETRO_FONTS.mono,
    color: '#D5EFE3',
    fontSize: 8.5,
    fontWeight: '800',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    marginTop: 1,
  },
  rioAveMetaBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    flexWrap: 'wrap',
  },
  rioAveOfficialPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(6, 18, 12, 0.55)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.45)',
    paddingHorizontal: 7,
    paddingVertical: 3.5,
    borderRadius: 4,
  },
  rioAveOfficialPillText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 8.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  rioAvePhotoBox: {
    width: 74,
    height: 74,
    borderRadius: 12,
    backgroundColor: '#F5F8F6',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    ...Platform.select({
      web: { boxShadow: '0 4px 12px rgba(0, 0, 0, 0.25)' },
    }),
  },
  rioAvePhotoBoxCompact: {
    width: 64,
    height: 64,
    borderRadius: 10,
  },
  rioAvePhotoImg: {
    width: '100%',
    height: '100%',
  },
  rioAvePhotoFallback: {
    width: 52,
    height: 52,
  },
  rioAvePhotoFallbackCompact: {
    width: 44,
    height: 44,
  },
  rioAveStripsCol: {
    alignSelf: 'flex-end',
    width: '44%',
    minWidth: 146,
    gap: 6,
    zIndex: 1,
  },
  rioAveStripsColCompact: {
    width: '48%',
    minWidth: 136,
    gap: 5,
  },
  rioAveWhiteStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F5F8F6',
    borderRadius: 7,
    paddingVertical: 5.5,
    paddingHorizontal: 9,
  },
  rioAveStripLabel: {
    fontFamily: RETRO_FONTS.mono,
    color: '#1A4E3A',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  rioAveStripValue: {
    fontFamily: RETRO_FONTS.mono,
    color: '#081C13',
    fontSize: 11.5,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  rioAveBottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    zIndex: 1,
  },
  rioAveNamePill: {
    flex: 1,
    minWidth: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
    paddingVertical: 4,
    paddingHorizontal: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rioAveNameText: {
    fontFamily: RETRO_FONTS.display,
    color: '#081C13',
    fontSize: 13.5,
    lineHeight: 16,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  rioAveNameTextCompact: {
    fontSize: 12.5,
    lineHeight: 15,
  },
  cardEditBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 28,
    backgroundColor: 'rgba(6, 18, 12, 0.55)',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  cardEditBtnText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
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
  loyaltySectionCard: {
    padding: 15,
    ...Platform.select({
      web: {
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.34)',
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.28,
        shadowRadius: 12,
        elevation: 5,
      },
    }),
  },
  presencesPreviewList: {
    gap: 8,
  },
  presencePreviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(242, 239, 230, 0.09)',
    backgroundColor: 'rgba(242, 239, 230, 0.045)',
  },
  presencePreviewRowLight: {
    borderColor: 'rgba(15, 31, 22, 0.08)',
    backgroundColor: 'rgba(15, 31, 22, 0.035)',
  },
  presencePreviewIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  presencePreviewTextCol: {
    flex: 1,
    minWidth: 0,
  },
  presencePreviewTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F2EFE6',
  },
  presencePreviewMeta: {
    fontSize: 11,
    fontWeight: '500',
    color: '#B8C8BF',
    marginTop: 1,
  },
  presenceEmptyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(242, 239, 230, 0.09)',
    backgroundColor: 'rgba(242, 239, 230, 0.045)',
  },
  presenceEmptyText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '500',
    color: '#B8C8BF',
    lineHeight: 16,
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
    minHeight: 40,
    paddingVertical: 8,
    paddingHorizontal: 12,
    ...RETRO_UI.cardDark,
    borderRadius: 14,
  },
  loyaltyTitleGroupLight: {
    ...RETRO_UI.cardLight,
    borderRadius: 14,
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
    gap: 2,
    minHeight: 40,
    paddingVertical: 8,
    paddingHorizontal: 10,
    ...RETRO_UI.cardDark,
    borderRadius: 14,
  },
  loyaltyHeaderBtnLight: {
    ...RETRO_UI.cardLight,
    borderRadius: 14,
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
    marginBottom: 14,
  },
  // Divisão Visual
  profileSectionDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    marginTop: 2,
    marginBottom: 16,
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
    paddingVertical: 11,
    paddingHorizontal: 14,
    ...RETRO_UI.cardDark,
  },
  settingsBtnLight: {
    ...RETRO_UI.cardLight,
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
  logoutStaggerWrap: {
    marginTop: 'auto',
    paddingTop: 18,
  },
  logoutBtn: {
    marginBottom: 4,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.42)',
    borderRadius: 999,
    minHeight: 36,
    paddingVertical: 8,
    paddingHorizontal: 18,
    ...Platform.select({
      web: {
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
      },
    }),
  },
  logoutBtnLight: {
    backgroundColor: '#FFF5F5',
    borderColor: 'rgba(239, 68, 68, 0.4)',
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
