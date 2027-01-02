import React, { useState, useCallback, useMemo, useRef, useEffect, memo } from 'react';
import {
  View,
  Text,
  ScrollView,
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

import HolographicMemberCard from './profile/HolographicMemberCard';
import styles from './profile/profileStyles';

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
            hideTopHighlight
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


export default memo(ProfileScreen);
