import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  View,
  Animated,
  StatusBar,
  Platform,
  Linking,
  useWindowDimensions,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LiquidGlassNavBar from './src/components/LiquidGlassNavBar';
import AppTopHeader from './src/components/AppTopHeader';
import QuotaCheckoutModal from './src/components/QuotaCheckoutModal';
import ReceiptModal from './src/components/ReceiptModal';
import AlertasModal from './src/components/AlertasModal';
import UrgentAlertPopupModal from './src/components/UrgentAlertPopupModal';
import WalletPassModal from './src/components/WalletPassModal';
import ChantsModal from './src/components/ChantsModal';
import PlantelModal from './src/components/PlantelModal';
import TabelaModal from './src/components/TabelaModal';
import MagazineModal from './src/components/MagazineModal';
import EventosModal from './src/components/EventosModal';
import PwaInstallPromptModal from './src/components/PwaInstallPromptModal';
import PermissionsPromptModal from './src/components/PermissionsPromptModal';
import AuthModal from './src/components/AuthModal';
import ForumLoginPromptModal from './src/components/ForumLoginPromptModal';
import BecomeMemberModal from './src/components/BecomeMemberModal';
import AnimatedSplashScreen from './src/components/AnimatedSplashScreen';
import ErrorBoundary from './src/components/ErrorBoundary';
import { StaggerProvider } from './src/components/StaggerItem';
import HomeScreen from './src/screens/HomeScreen';
import ApoioScreen from './src/screens/ApoioScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import StoreScreen from './src/screens/StoreScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import {
  INITIAL_TRANSACTIONS,
} from './src/data/mockData';
import { ThemeProvider, useAppTheme } from './src/context/ThemeContext';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { AlertsProvider, useAlerts } from './src/context/AlertsContext';
import { AppSettingsProvider, useAppSettings } from './src/context/AppSettingsContext';
import {
  isPushSupported,
  getNotificationPermissionState,
  syncPushSubscriptionSocio,
} from './src/services/pushService';

const AnimatedTabPane = React.memo(function AnimatedTabPane({ isActive, children }) {
  return (
    <View
      style={[
        styles.tabContentPane,
        !isActive && styles.hiddenPane,
      ]}
    >
      <StaggerProvider isActive={isActive}>
        {children}
      </StaggerProvider>
    </View>
  );
});

function MainApp() {
  const { width } = useWindowDimensions();
  const isTablet = width >= 650;
  const containerMaxWidth = isTablet ? (width >= 1024 ? 760 : 660) : '100%';

  const { theme, isDark, toggleTheme } = useAppTheme();
  const {
    user,
    isLoggedIn,
    authModalVisible,
    authModalOptions,
    openAuthModal,
    closeAuthModal,
    logout,
    updateUser,
  } = useAuth();
  const {
    unreadCount,
    popupAlert,
    alertsModalVisible,
    openAlertsModal,
    closeAlertsModal,
    dismissPopupAlert,
  } = useAlerts();
  const { appSettings, updateAppSetting } = useAppSettings();
  const effectiveUnreadCount = appSettings.notifications ? unreadCount : 0;

  const [activeTab, setActiveTab] = useState('home');
  const [visitedTabs, setVisitedTabs] = useState({ home: true });
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);

  // Carregar apenas transações de quotas persistidas da sessão
  useEffect(() => {
    let isMounted = true;
    AsyncStorage.getItem('@grupo39_transactions')
      .then((stored) => {
        if (stored && isMounted) {
          try {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed) && parsed.length > 0) {
              const onlyQuotas = parsed.filter(
                (t) =>
                  t.id !== 'tx-mbw-9821' &&
                  (t.type === 'quota' ||
                    t.category?.toLowerCase().includes('quota') ||
                    t.title?.toLowerCase().includes('quota'))
              );
              if (onlyQuotas.length > 0) {
                setTransactions(onlyQuotas);
              } else {
                AsyncStorage.setItem('@grupo39_transactions', JSON.stringify(INITIAL_TRANSACTIONS)).catch(() => {});
              }
            }
          } catch (e) {}
        }
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  const [accessPromptVisible, setAccessPromptVisible] = useState(false);
  const [accessPromptType, setAccessPromptType] = useState('apoio');
  const [pendingTabAfterLogin, setPendingTabAfterLogin] = useState(null);
  const [profileScrollTick, setProfileScrollTick] = useState(0);
  const [isNavCompact, setIsNavCompact] = useState(false);
  const lastScrollYRef = useRef(0);
  const [isSplashDone, setIsSplashDone] = useState(false);
  const handleSplashFinish = useCallback(() => setIsSplashDone(true), []);

  const handleContentScroll = useCallback((event) => {
    const native = event?.nativeEvent;
    const y = native?.contentOffset?.y ?? 0;
    const contentHeight = native?.contentSize?.height ?? 0;
    const layoutHeight = native?.layoutMeasurement?.height ?? 0;
    const prevY = lastScrollYRef.current;
    const delta = y - prevY;

    // Topo ou pull-to-refresh (bounce superior no iOS)
    if (y <= 16) {
      setIsNavCompact((prev) => (prev ? false : prev));
      lastScrollYRef.current = Math.max(0, y);
      return;
    }

    // Ignorar efeito elástico no fundo da lista (evita abrir/fechar ao bater no fim)
    if (contentHeight > 0 && layoutHeight > 0 && y + layoutHeight >= contentHeight - 10) {
      lastScrollYRef.current = y;
      return;
    }

    if (delta > 6 && y > 32) {
      setIsNavCompact((prev) => (prev ? prev : true));
      lastScrollYRef.current = y;
    } else if (delta < -6) {
      setIsNavCompact((prev) => (prev ? false : prev));
      lastScrollYRef.current = y;
    }
  }, []);

  const handleExpandNav = useCallback(() => {
    setIsNavCompact(false);
  }, []);

  const handleSelectTab = useCallback((tab) => {
    // Páginas de livre acesso sem login: Início, Loja e Apoio.
    // Apenas Perfil requer autenticação do adepto/sócio.
    if (!isLoggedIn && tab === 'profile') {
      setAccessPromptType(tab);
      setAccessPromptVisible(true);
      return;
    }
    if (tab === 'profile') {
      setProfileScrollTick((t) => t + 1);
    }
    lastScrollYRef.current = 0;
    setIsNavCompact(false);
    setVisitedTabs((prev) => (prev[tab] ? prev : { ...prev, [tab]: true }));
    setActiveTab(tab);
  }, [isLoggedIn]);

  const handleOpenSettings = useCallback(() => {
    handleSelectTab('settings');
  }, [handleSelectTab]);

  const handleOpenProfile = useCallback(() => {
    handleSelectTab('profile');
  }, [handleSelectTab]);

  const handleRecordPresence = useCallback(
    (record) => {
      const existing = Array.isArray(user?.presences) ? user.presences : [];
      updateUser({ presences: [record, ...existing] });
    },
    [user?.presences, updateUser]
  );

  // Modais
  const [checkoutModalVisible, setCheckoutModalVisible] = useState(false);
  const [checkoutData, setCheckoutData] = useState(null);
  const [receiptModalVisible, setReceiptModalVisible] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [walletPassModalVisible, setWalletPassModalVisible] = useState(false);
  const [walletPassType, setWalletPassType] = useState(Platform.OS === 'android' ? 'google' : 'apple');
  const [chantsModalVisible, setChantsModalVisible] = useState(false);
  const [eventosModalVisible, setEventosModalVisible] = useState(false);
  const [tabelaModalVisible, setTabelaModalVisible] = useState(false);
  const [magazineModalVisible, setMagazineModalVisible] = useState(false);
  const [plantelModalVisible, setPlantelModalVisible] = useState(false);
  const [pwaModalVisible, setPwaModalVisible] = useState(false);
  const [permissionsModalVisible, setPermissionsModalVisible] = useState(false);
  const [becomeMemberModalVisible, setBecomeMemberModalVisible] = useState(false);

  // Abrir automaticamente o pop-up de instalação PWA (Android & Apple) ao visitar o site
  useEffect(() => {
    if (Platform.OS !== 'web' || !isSplashDone || typeof window === 'undefined') return;

    const isStandalone =
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator?.standalone === true;
    if (isStandalone) return;

    try {
      if (window.sessionStorage?.getItem('@grupo39_pwa_prompt_dismissed') === '1') {
        return;
      }
    } catch (_) {}

    const timer = setTimeout(() => {
      setPwaModalVisible(true);
    }, 650);

    return () => clearTimeout(timer);
  }, [isSplashDone]);

  // Pedir permissões (Notificações & Som) na 1.ª abertura e sempre que ainda não tenham sido concedidas
  useEffect(() => {
    if (Platform.OS !== 'web' || !isSplashDone || typeof window === 'undefined') return;
    if (!isPushSupported()) return;

    const isStandalone =
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator?.standalone === true;

    const permState = getNotificationPermissionState();
    if (permState === 'granted') {
      syncPushSubscriptionSocio(user?.id || user?.memberNumber || null).catch(() => {});
      return;
    }

    // Se houver alerta urgente pendente para mostrar primeiro, aguarda que o utilizador clique em "Entendido"
    if (popupAlert) return;

    // Na app instalada (ou quando o aviso PWA não está aberto), volta a pedir sempre ao abrir até conceder
    if (isStandalone || !pwaModalVisible) {
      const timer = setTimeout(() => {
        setPermissionsModalVisible(true);
      }, 850);
      return () => clearTimeout(timer);
    }
  }, [isSplashDone, pwaModalVisible, popupAlert, user?.id, user?.memberNumber]);

  const handleClosePwaModal = useCallback(() => {
    setPwaModalVisible(false);
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      try {
        window.sessionStorage?.setItem('@grupo39_pwa_prompt_dismissed', '1');
      } catch (_) {}
    }
  }, []);

  const handleOpenNotifications = useCallback(() => openAlertsModal('all'), [openAlertsModal]);
  const handleOpenChants = useCallback(() => setChantsModalVisible(true), []);
  const handleOpenEventos = useCallback(() => setEventosModalVisible(true), []);
  const handleOpenTabela = useCallback(() => setTabelaModalVisible(true), []);
  const handleOpenMagazine = useCallback(() => setMagazineModalVisible(true), []);
  const handleOpenRioAve = useCallback(() => setPlantelModalVisible(true), []);
  const handleOpenPwaInstall = useCallback(() => setPwaModalVisible(true), []);
  const handleOpenWalletPass = useCallback((type) => {
    if (typeof type === 'string') {
      setWalletPassType(type);
    }
    setWalletPassModalVisible(true);
  }, []);

  // Iniciar fluxo de checkout MB WAY (Loja Oficial e Quotas)
  const handleCheckout = useCallback((itemData) => {
    setCheckoutData({
      ...itemData,
      phone: user?.phone || '912 345 678',
    });
    setCheckoutModalVisible(true);
  }, [user?.phone]);

  const handleAuthSuccess = useCallback(() => {
    if (authModalOptions?.pendingAction === 'pay_quota') {
      setTimeout(() => {
        handleCheckout({
          title: 'Inscrição de Sócio · Quota Anual 2026/2027',
          category: 'Quota Oficial Grupo 39',
          amount: 12.00,
          originalPrice: 12.00,
          type: 'quota',
          isNewMemberWelcome: true,
          phone: user?.phone || '912 345 678',
        });
      }, 350);
      return;
    }
    if (pendingTabAfterLogin) {
      setVisitedTabs((prev) => (prev[pendingTabAfterLogin] ? prev : { ...prev, [pendingTabAfterLogin]: true }));
      setActiveTab(pendingTabAfterLogin);
      setPendingTabAfterLogin(null);
    }
  }, [authModalOptions, handleCheckout, pendingTabAfterLogin, user?.phone]);

  const handleLogout = useCallback(async () => {
    await logout();
    setActiveTab('home');
  }, [logout]);

  // Iniciar fluxo de regularização de quota
  const handlePayQuota = useCallback((itemData) => {
    if (!isLoggedIn) {
      openAuthModal();
      return;
    }
    setCheckoutData({
      ...itemData,
      phone: user?.phone || '912 345 678',
    });
    setCheckoutModalVisible(true);
  }, [isLoggedIn, openAuthModal, user?.phone]);

  // Callback de sucesso no pagamento MB WAY
  const handlePaymentSuccess = useCallback((newTx) => {
    setTransactions((prev) => {
      const updated = [newTx, ...prev];
      AsyncStorage.setItem('@grupo39_transactions', JSON.stringify(updated)).catch(() => {});
      return updated;
    });

    // Se o pagamento for de quota, marcar como aguarda validação até confirmação na Sede/Tesouraria
    if (newTx.type === 'quota') {
      updateUser({
        quotaStatus: 'aguarda_validacao',
        quotaPendingPeriod: 'Época 2026/2027 · Aguarda Validação',
        quotaPendingMonth: 'Época 2026/2027 · Aguarda Validação',
      });
    }
  }, [updateUser]);

  // Ver recibo/comprovativo oficial
  const handleViewReceipt = useCallback((tx) => {
    setSelectedReceipt(tx);
    setReceiptModalVisible(true);
  }, []);

  const RootContainer = Platform.OS === 'web' ? View : SafeAreaView;

  return (
    <RootContainer style={[styles.safeArea, !isDark && styles.safeAreaLight, { backgroundColor: theme.bgDark }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.bgDark}
      />

      <View
        style={[
          styles.appContainer,
          { maxWidth: containerMaxWidth, backgroundColor: theme.bgDark },
          !isTablet && styles.appContainerMobile,
          !isDark && styles.appContainerLight,
          !isDark && !isTablet && styles.appContainerMobileLight,
        ]}
      >
        {/* Header Superior Unificado em todas as abas (recolhe ao deslizar na Loja) */}
        <AppTopHeader
          activeTab={activeTab}
          isDark={isDark}
          isCollapsed={activeTab === 'store' && isNavCompact}
          onOpenSettings={handleOpenSettings}
        />

        {/* Ecrãs Conforme a Aba Ativa com Lazy-Mount, Keep-Alive e Transição Suave */}
        <View style={[styles.screenArea, !isDark && styles.screenAreaLight]}>
          <AnimatedTabPane isActive={activeTab === 'home'}>
            <HomeScreen
              user={user}
              onOpenChants={handleOpenChants}
              isDark={isDark}
              isActive={activeTab === 'home'}
              isLoggedIn={isLoggedIn}
              onOpenAuth={openAuthModal}
              onOpenWalletPass={handleOpenWalletPass}
              onOpenProfile={handleOpenProfile}
              onRecordPresence={handleRecordPresence}
              onPayQuota={handlePayQuota}
              onScroll={handleContentScroll}
            />
          </AnimatedTabPane>

          {visitedTabs.apoio && (
            <AnimatedTabPane isActive={activeTab === 'apoio'}>
              <ApoioScreen
                user={user}
                isDark={isDark}
                isActive={activeTab === 'apoio'}
              />
            </AnimatedTabPane>
          )}

          {visitedTabs.store && (
            <AnimatedTabPane isActive={activeTab === 'store'}>
              <StoreScreen
                isDark={isDark}
                isActive={activeTab === 'store'}
                onScroll={handleContentScroll}
              />
            </AnimatedTabPane>
          )}

          {visitedTabs.profile && (
            <AnimatedTabPane isActive={activeTab === 'profile'}>
              <ProfileScreen
                user={user}
                transactions={transactions}
                onPayQuota={handlePayQuota}
                onViewReceipt={handleViewReceipt}
                onOpenWalletPass={handleOpenWalletPass}
                isDark={isDark}
                isActive={activeTab === 'profile'}
                scrollToTopTick={profileScrollTick}
                onOpenPwaInstall={handleOpenPwaInstall}
                isLoggedIn={isLoggedIn}
                onOpenAuth={openAuthModal}
                onLogout={handleLogout}
                onUpdateUser={updateUser}
                onScroll={handleContentScroll}
              />
            </AnimatedTabPane>
          )}

          {visitedTabs.settings && (
            <AnimatedTabPane isActive={activeTab === 'settings'}>
              <SettingsScreen
                isDark={isDark}
                onOpenNotifications={handleOpenNotifications}
                unreadCount={effectiveUnreadCount}
                onScroll={handleContentScroll}
              />
            </AnimatedTabPane>
          )}
        </View>

        {/* Barra de Navegação Flutuante Liquid Glass UI */}
        <LiquidGlassNavBar
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          isDark={isDark}
          isLoggedIn={isLoggedIn}
          unreadCount={effectiveUnreadCount}
          isCompact={isNavCompact}
          onExpand={handleExpandNav}
          onOpenEventos={handleOpenEventos}
          onOpenTabela={handleOpenTabela}
          onOpenMagazine={handleOpenMagazine}
          onOpenChants={handleOpenChants}
          onOpenRioAve={handleOpenRioAve}
        />

        {/* Modais montados sob demanda para melhor desempenho em smartphones */}
        {checkoutModalVisible && (
          <QuotaCheckoutModal
            visible={checkoutModalVisible}
            onClose={() => setCheckoutModalVisible(false)}
            checkoutData={checkoutData}
            onPaymentSuccess={handlePaymentSuccess}
            onViewReceipt={handleViewReceipt}
            user={user}
            isDark={isDark}
          />
        )}

        {receiptModalVisible && (
          <ReceiptModal
            visible={receiptModalVisible}
            onClose={() => setReceiptModalVisible(false)}
            transaction={selectedReceipt}
            isDark={isDark}
          />
        )}

        {authModalVisible && (
          <AuthModal
            visible={authModalVisible}
            onClose={() => {
              closeAuthModal();
              setPendingTabAfterLogin(null);
            }}
            isDark={isDark}
            onAuthSuccess={handleAuthSuccess}
          />
        )}

        {accessPromptVisible && (
          <ForumLoginPromptModal
            visible={accessPromptVisible}
            type={accessPromptType}
            onClose={() => setAccessPromptVisible(false)}
            onOpenLogin={() => {
              setAccessPromptVisible(false);
              setPendingTabAfterLogin(accessPromptType);
              openAuthModal({
                initialTab: 'login',
                message:
                  accessPromptType === 'profile'
                    ? 'Inicia sessão para acederes ao teu Cartão Digital de Sócio e Perfil.'
                    : 'Inicia sessão para acederes ao Assistente de Apoio do Grupo 39.',
              });
            }}
            onOpenRegister={() => {
              setAccessPromptVisible(false);
              setPendingTabAfterLogin(null);
              setBecomeMemberModalVisible(true);
            }}
            isDark={isDark}
          />
        )}

        {walletPassModalVisible && (
          <WalletPassModal
            visible={walletPassModalVisible}
            onClose={() => setWalletPassModalVisible(false)}
            user={user}
            isDark={isDark}
            initialWalletType={walletPassType}
          />
        )}

        {chantsModalVisible && (
          <ChantsModal
            visible={chantsModalVisible}
            onClose={() => setChantsModalVisible(false)}
            isDark={isDark}
          />
        )}

        {eventosModalVisible && (
          <EventosModal
            visible={eventosModalVisible}
            onClose={() => setEventosModalVisible(false)}
            isDark={isDark}
          />
        )}

        {tabelaModalVisible && (
          <TabelaModal
            visible={tabelaModalVisible}
            onClose={() => setTabelaModalVisible(false)}
            isDark={isDark}
          />
        )}

        {magazineModalVisible && (
          <MagazineModal
            visible={magazineModalVisible}
            onClose={() => setMagazineModalVisible(false)}
            isDark={isDark}
          />
        )}

        {plantelModalVisible && (
          <PlantelModal
            visible={plantelModalVisible}
            onClose={() => setPlantelModalVisible(false)}
            isDark={isDark}
          />
        )}

        {pwaModalVisible && (
          <PwaInstallPromptModal
            visible={pwaModalVisible}
            onClose={handleClosePwaModal}
            isDark={isDark}
          />
        )}

        {permissionsModalVisible && (
          <PermissionsPromptModal
            visible={permissionsModalVisible}
            onClose={() => setPermissionsModalVisible(false)}
            onPermissionsGranted={() => {
              updateAppSetting('notifications', true);
              updateAppSetting('sound', true);
            }}
            socioId={user?.id || user?.memberNumber || null}
            permissionState={getNotificationPermissionState()}
            isDark={isDark}
          />
        )}

        {becomeMemberModalVisible && (
          <BecomeMemberModal
            visible={becomeMemberModalVisible}
            onClose={() => setBecomeMemberModalVisible(false)}
            isDark={isDark}
          />
        )}

        {alertsModalVisible && (
          <AlertasModal
            visible={alertsModalVisible}
            onClose={closeAlertsModal}
            isDark={isDark}
            onSelectAction={(action) => {
              if (action === 'pay_quota') {
                handlePayQuota({
                  title: `Quota Anual Grupo 39 · ${user?.quotaPendingPeriod || user?.quotaPendingMonth || 'Época 2026/2027'}`,
                  category: 'Quota Anual de Sócio',
                  amount: user?.quotaAmount || 12.00,
                  type: 'quota',
                });
              } else if (action === 'open_store') {
                handleSelectTab('store');
              } else if (action === 'open_chants') {
                setChantsModalVisible(true);
              } else if (action === 'open_map') {
                const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Estádio do Rio Ave FC, Vila do Conde')}`;
                if (Platform.OS === 'web' && typeof window !== 'undefined') {
                  window.open(mapUrl, '_blank', 'noopener,noreferrer');
                } else {
                  Linking.openURL(mapUrl).catch(() => {});
                }
              }
            }}
          />
        )}

        {isSplashDone && Boolean(popupAlert) && appSettings.notifications !== false && (
          <UrgentAlertPopupModal
            alert={popupAlert}
            visible={Boolean(popupAlert)}
            isDark={isDark}
            onDismiss={dismissPopupAlert}
            onAction={(action) => {
              if (action === 'pay_quota') {
                handlePayQuota({
                  title: `Quota Anual Grupo 39 · ${user?.quotaPendingPeriod || user?.quotaPendingMonth || 'Época 2026/2027'}`,
                  category: 'Quota Anual de Sócio',
                  amount: user?.quotaAmount || 12.00,
                  type: 'quota',
                });
              } else if (action === 'open_store') {
                handleSelectTab('store');
              } else if (action === 'open_chants') {
                setChantsModalVisible(true);
              } else if (action === 'open_map') {
                const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Estádio do Rio Ave FC, Vila do Conde')}`;
                if (Platform.OS === 'web' && typeof window !== 'undefined') {
                  window.open(mapUrl, '_blank', 'noopener,noreferrer');
                } else {
                  Linking.openURL(mapUrl).catch(() => {});
                }
              }
            }}
          />
        )}
      </View>

      {/* Animação Inicial de Abertura com o Logótipo Oficial da Claque */}
      {!isSplashDone && (
        <AnimatedSplashScreen onFinish={handleSplashFinish} />
      )}
    </RootContainer>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AppSettingsProvider>
          <AuthProvider>
            <AlertsProvider>
              <MainApp />
            </AlertsProvider>
          </AuthProvider>
        </AppSettingsProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#060907',
    overflow: 'hidden',
    ...Platform.select({
      web: {
        width: '100%',
        height: '100%',
      },
    }),
  },
  appContainer: {
    flex: 1,
    backgroundColor: '#060907',
    position: 'relative',
    width: '100%',
    alignSelf: 'center',
    overflow: 'hidden',
    ...Platform.select({
      web: {
        height: '100%',
        maxHeight: '100%',
        boxShadow: '0 0 50px rgba(0, 0, 0, 0.85)',
        borderLeftWidth: 2,
        borderRightWidth: 2,
        borderColor: 'rgba(0, 230, 118, 0.22)',
        overflowX: 'hidden',
      },
    }),
  },
  safeAreaLight: {
    backgroundColor: '#FFFFFF',
  },
  appContainerLight: {
    backgroundColor: '#FFFFFF',
    ...Platform.select({
      web: {
        boxShadow: '0 0 40px rgba(0, 0, 0, 0.08)',
        borderColor: 'rgba(0, 135, 78, 0.15)',
      },
    }),
  },
  appContainerMobile: {
    borderLeftWidth: 0,
    borderRightWidth: 0,
    boxShadow: 'none',
  },
  appContainerMobileLight: {
    borderLeftWidth: 0,
    borderRightWidth: 0,
    boxShadow: 'none',
  },
  screenArea: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  screenAreaLight: {
    backgroundColor: '#FFFFFF',
  },
  tabContentPane: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  hiddenPane: {
    display: 'none',
  },
});
