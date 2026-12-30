import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import { AppState, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchActiveAlerts } from '../config/supabase';

const READ_ALERTS_KEY = '@grupo39_read_alerts_v1';
const URGENT_POPUP_ACK_KEY = '@grupo39_urgent_popup_ack_v1';
const URGENT_POPUP_COOLDOWN_MS = 48 * 60 * 60 * 1000; // 48 horas

/**
 * Fonte única de comunicados e alertas oficiais do Grupo 39.
 * Estruturada para poder ser facilmente substituída por um fetch remoto (Firebase / Supabase / JSON).
 */
export const INITIAL_ALERTS = [
  {
    id: 'alert-concentracao-arcos',
    category: 'jogo', // 'jogo' | 'bancada' | 'quota' | 'loja'
    priority: 'urgent', // 'urgent' | 'high' | 'normal'
    badge: 'JOGO',
    bannerTitle: 'Concentração 12:30 · Arcos',
    bannerSubtitle: 'Convívio da claque · Ver mapa',
    title: 'Concentração às 12:30 no Estádio dos Arcos',
    summary: 'Convívio da claque antes do jogo · Vê a localização no mapa',
    description:
      'A concentração oficial do Grupo 39 realiza-se às 12:30 junto ao Estádio dos Arcos. Junta-te à família verde e branca antes da entrada na Bancada Poente para apoiarmos o Rio Ave FC desde o primeiro minuto.',
    timeLabel: 'Hoje · 10:30',
    pinned: true,
    active: true,
    actionType: 'open_map',
    actionLabel: 'Abrir Estádio dos Arcos no Mapa',
  },
  {
    id: 'alert-bancada-poente',
    category: 'bancada',
    priority: 'high',
    badge: 'BANCADA',
    bannerTitle: 'Apoio Máximo · Porta 4',
    bannerSubtitle: 'Traz cachecol e apoia os 90m',
    title: 'Apoio Máximo nos 90 Minutos · Porta 4',
    summary: 'Traz cachecol e adereços verdes e brancos para a bancada',
    description:
      'No Estádio dos Arcos, o acesso ao setor da claque faz-se pela Porta 4. Pedimos a todos os membros que compareçam com adereços verdes e brancos, cachecol bem visível e apoio contínuo ao ritmo da bateria.',
    timeLabel: 'Hoje · 09:00',
    pinned: false,
    active: true,
    actionType: 'open_chants',
    actionLabel: 'Abrir Cânticos G39',
  },
  {
    id: 'alert-quotas-2627',
    category: 'quota',
    priority: 'normal',
    badge: 'QUOTAS',
    bannerTitle: 'Quota Anual · 12,00 €',
    bannerSubtitle: 'Regulariza via MB WAY',
    title: 'Quota Anual Grupo 39 (12,00 €)',
    summary: 'Regulariza via MB WAY em segundos e mantém o cartão ativo',
    description:
      'A quota anual de 12,00 € é essencial para sustentar o material de bancada e as iniciativas da claque. Mantém o teu cartão digital de sócio ativo e acede ao Apoio oficial do Grupo 39.',
    timeLabel: 'Ontem',
    pinned: false,
    active: true,
    actionType: 'pay_quota',
    actionLabel: 'Regularizar Quota via MB WAY',
  },
  {
    id: 'alert-loja-online',
    category: 'loja',
    priority: 'normal',
    badge: 'LOJA',
    bannerTitle: 'Cachecóis disponíveis!',
    bannerSubtitle: 'Cachecóis e vestuário oficial',
    title: 'Nova Loja Online G39 já disponível na App',
    summary: 'Cachecóis, vestuário e material oficial sem sair da aplicação',
    description:
      'A Loja Oficial do Grupo 39 está agora integrada diretamente na aplicação. Explora os novos cachecóis, t-shirts e acessórios oficiais na aba Loja.',
    timeLabel: 'Há 2 dias',
    pinned: false,
    active: true,
    actionType: 'open_store',
    actionLabel: 'Visitar Loja Oficial G39',
  },
];

const AlertsContext = createContext({
  alerts: [],
  activeBannerAlerts: [],
  unreadCount: 0,
  popupAlert: null,
  alertsModalVisible: false,
  selectedCategoryFilter: 'all',
  openAlertsModal: () => {},
  closeAlertsModal: () => {},
  markAsRead: () => {},
  markAllAsRead: () => {},
  dismissPopupAlert: () => {},
  refreshAlerts: async () => {},
});

export function AlertsProvider({ children }) {
  const [rawAlerts, setRawAlerts] = useState(INITIAL_ALERTS);
  const [readIds, setReadIds] = useState([]);
  const [urgentAckMap, setUrgentAckMap] = useState({});
  const [readIdsLoaded, setReadIdsLoaded] = useState(false);
  const [dismissedPopupIds, setDismissedPopupIds] = useState([]);
  const [alertsModalVisible, setAlertsModalVisible] = useState(false);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('all');

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      AsyncStorage.getItem(READ_ALERTS_KEY).catch(() => null),
      AsyncStorage.getItem(URGENT_POPUP_ACK_KEY).catch(() => null),
    ])
      .then(([storedRead, storedAck]) => {
        if (!isMounted) return;
        if (storedRead) {
          try {
            const parsed = JSON.parse(storedRead);
            if (Array.isArray(parsed)) setReadIds(parsed);
          } catch (_) {}
        }
        if (storedAck) {
          try {
            const parsedAck = JSON.parse(storedAck);
            if (parsedAck && typeof parsedAck === 'object' && !Array.isArray(parsedAck)) {
              setUrgentAckMap(parsedAck);
            }
          } catch (_) {}
        }
      })
      .finally(() => {
        if (isMounted) setReadIdsLoaded(true);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const refreshAlerts = useCallback(async () => {
    const remote = await fetchActiveAlerts();
    if (Array.isArray(remote)) {
      setRawAlerts(remote);
    }
  }, []);

  useEffect(() => {
    refreshAlerts();
    const timer = setInterval(refreshAlerts, 60000);
    const appStateSub = AppState.addEventListener('change', (state) => {
      if (state === 'active') refreshAlerts();
    });
    const onWebVisibleOrFocus = () => {
      if (typeof document === 'undefined' || !document.hidden) {
        refreshAlerts();
      }
    };
    if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', onWebVisibleOrFocus);
      window.addEventListener('focus', onWebVisibleOrFocus);
      window.addEventListener('pageshow', onWebVisibleOrFocus);
    }
    return () => {
      clearInterval(timer);
      appStateSub?.remove?.();
      if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onWebVisibleOrFocus);
        window.removeEventListener('focus', onWebVisibleOrFocus);
        window.removeEventListener('pageshow', onWebVisibleOrFocus);
      }
    };
  }, [refreshAlerts]);

  const persistReadIds = useCallback((nextIds) => {
    AsyncStorage.setItem(READ_ALERTS_KEY, JSON.stringify(nextIds)).catch(() => {});
  }, []);

  const markAsRead = useCallback(
    (alertId) => {
      if (!alertId) return;
      setReadIds((prev) => {
        if (prev.includes(alertId)) return prev;
        const next = [...prev, alertId];
        persistReadIds(next);
        return next;
      });
    },
    [persistReadIds]
  );

  const dismissPopupAlert = useCallback(
    (alertId) => {
      if (!alertId) return;
      const now = Date.now();
      setDismissedPopupIds((prev) => (prev.includes(alertId) ? prev : [...prev, alertId]));
      setUrgentAckMap((prev) => {
        const next = { ...prev, [alertId]: now };
        AsyncStorage.setItem(URGENT_POPUP_ACK_KEY, JSON.stringify(next)).catch(() => {});
        return next;
      });
      markAsRead(alertId);
    },
    [markAsRead]
  );

  const markAllAsRead = useCallback(() => {
    const allIds = rawAlerts.map((a) => a.id);
    setReadIds(allIds);
    persistReadIds(allIds);
  }, [rawAlerts, persistReadIds]);

  const openAlertsModal = useCallback((category = 'all') => {
    setSelectedCategoryFilter(typeof category === 'string' ? category : 'all');
    setAlertsModalVisible(true);
  }, []);

  const closeAlertsModal = useCallback(() => {
    setAlertsModalVisible(false);
  }, []);

  const alerts = useMemo(() => {
    return rawAlerts.map((item) => ({
      ...item,
      isRead: readIds.includes(item.id),
    }));
  }, [rawAlerts, readIds]);

  const activeBannerAlerts = useMemo(() => {
    return alerts
      .filter((a) => a.active !== false)
      .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  }, [alerts]);

  const unreadCount = useMemo(() => {
    return alerts.filter((a) => !a.isRead).length;
  }, [alerts]);

  const popupAlert = useMemo(() => {
    if (!readIdsLoaded) return null;
    const now = Date.now();
    return (
      activeBannerAlerts.find((a) => {
        if (dismissedPopupIds.includes(a.id)) return false;
        if (a.priority === 'urgent') {
          const lastAckAt = Number(urgentAckMap[a.id]) || 0;
          return !lastAckAt || now - lastAckAt >= URGENT_POPUP_COOLDOWN_MS;
        }
        return Boolean(a.popupAuto) && !a.isRead;
      }) || null
    );
  }, [activeBannerAlerts, dismissedPopupIds, readIdsLoaded, urgentAckMap]);

  return (
    <AlertsContext.Provider
      value={{
        alerts,
        activeBannerAlerts,
        unreadCount,
        popupAlert,
        alertsModalVisible,
        selectedCategoryFilter,
        openAlertsModal,
        closeAlertsModal,
        markAsRead,
        markAllAsRead,
        dismissPopupAlert,
        refreshAlerts,
      }}
    >
      {children}
    </AlertsContext.Provider>
  );
}

export function useAlerts() {
  return useContext(AlertsContext);
}

export default AlertsContext;
