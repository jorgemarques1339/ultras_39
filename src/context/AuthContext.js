import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { INITIAL_USER } from '../data/mockData';
import { isSupabaseConfigured, loginSocioWithPhone } from '../config/supabase';
import { syncPushSubscriptionSocio } from '../services/pushService';

const AUTH_STORAGE_KEY = '@grupo39_user_session';
const PROFILE_PREFS_PREFIX = '@grupo39_profile_prefs_';

function getProfilePrefsKeys(userObj, rawPhone = '') {
  const keys = [];
  if (userObj?.id) keys.push(`${PROFILE_PREFS_PREFIX}id_${userObj.id}`);
  if (userObj?.memberNumber) keys.push(`${PROFILE_PREFS_PREFIX}socio_${userObj.memberNumber}`);
  const digits = String(rawPhone || userObj?.phone || '').replace(/\D/g, '');
  if (digits) keys.push(`${PROFILE_PREFS_PREFIX}phone_${digits}`);
  return [...new Set(keys)];
}

async function persistProfilePrefs(userObj) {
  if (!userObj) return;
  const keys = getProfilePrefsKeys(userObj);
  if (keys.length === 0) return;
  const payload = JSON.stringify({
    avatar: userObj.avatar ?? null,
    name: userObj.name || null,
  });
  await Promise.all(keys.map((k) => AsyncStorage.setItem(k, payload).catch(() => {})));
}

async function restoreProfilePrefs(baseUser, rawPhone = '') {
  const keys = getProfilePrefsKeys(baseUser, rawPhone);
  for (const k of keys) {
    try {
      const raw = await AsyncStorage.getItem(k);
      if (!raw) continue;
      const prefs = JSON.parse(raw);
      if (prefs && Object.prototype.hasOwnProperty.call(prefs, 'avatar')) {
        return {
          ...baseUser,
          avatar: prefs.avatar,
        };
      }
    } catch (_) {}
  }
  return baseUser;
}

// Utilizador padrão pré-configurado (usado apenas enquanto o Supabase não estiver ligado)
export const DEFAULT_DEMO_USER = {
  ...INITIAL_USER,
  phone: '912 345 678',
  password: '1234567',
  validade: '30/06/2027',
};

const AuthContext = createContext({
  user: null,
  isLoggedIn: false,
  isLoading: true,
  authModalVisible: false,
  authModalOptions: {},
  openAuthModal: () => {},
  closeAuthModal: () => {},
  login: async () => ({ success: true }),
  logout: async () => {},
  updateUser: () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [authModalVisible, setAuthModalVisible] = useState(false);
  const [authModalOptions, setAuthModalOptions] = useState({});

  // Carregar sessão persistida ao iniciar a app
  useEffect(() => {
    let isMounted = true;
    const loadSession = async () => {
      try {
        const storedSession = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
        if (storedSession && isMounted) {
          const parsed = JSON.parse(storedSession);
          setUser(parsed);
          setIsLoggedIn(true);
          syncPushSubscriptionSocio(parsed?.id || parsed?.memberNumber || null).catch(() => {});
        }
      } catch (err) {
        console.warn('Erro ao carregar sessão persistida:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadSession();
    return () => {
      isMounted = false;
    };
  }, []);

  const openAuthModal = useCallback((options) => {
    if (typeof options === 'string') {
      setAuthModalOptions({ initialTab: options });
    } else if (options && typeof options === 'object') {
      setAuthModalOptions(options);
    } else {
      setAuthModalOptions({});
    }
    setAuthModalVisible(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalVisible(false);
    setAuthModalOptions({});
  }, []);

  const login = useCallback(async (phone, password) => {
    const rawPhone = (phone || '').trim();
    const digitsPhone = rawPhone.replace(/\D/g, '');
    const cleanPass = (password || '').trim();

    if (digitsPhone.length < 9 || !cleanPass) {
      return {
        success: false,
        error: 'Introduz um número de telemóvel válido e a palavra-passe.',
      };
    }

    // 1. Autenticação real via Supabase (tabela `socios`: telefone + password)
    if (isSupabaseConfigured()) {
      try {
        const result = await loginSocioWithPhone(digitsPhone, cleanPass);
        if (!result.user) {
          return {
            success: false,
            error: 'Número de telemóvel ou palavra-passe incorretos.',
          };
        }

        const pagamentoVal = result.user.pagamento || 'Pendente';
        const isPaid = /pago|em_dia|ativo|válid|202\d/i.test(String(pagamentoVal));
        const baseUser = {
          ...INITIAL_USER,
          id: result.user.id,
          name: result.user.nome,
          memberNumber: result.user.num_socio_39 || '039',
          pagamento: pagamentoVal,
          validade: pagamentoVal,
          quotaStatus: isPaid ? 'em_dia' : 'pendente',
          phone: rawPhone,
        };
        const loggedUser = await restoreProfilePrefs(baseUser, digitsPhone);

        setUser(loggedUser);
        setIsLoggedIn(true);
        setAuthModalVisible(false);
        syncPushSubscriptionSocio(loggedUser.id || loggedUser.memberNumber || null).catch(() => {});
        try {
          await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(loggedUser));
        } catch (e) {}
        return { success: true };
      } catch (err) {
        return {
          success: false,
          error: 'Não foi possível ligar à base de dados. Tenta novamente.',
        };
      }
    }

    // 2. Fallback local (conta demo antes de configurar o Supabase)
    if ((digitsPhone === '912345678' || rawPhone === '912 345 678') && cleanPass === '1234567') {
      const loggedUser = await restoreProfilePrefs({ ...DEFAULT_DEMO_USER }, digitsPhone);
      setUser(loggedUser);
      setIsLoggedIn(true);
      setAuthModalVisible(false);
      syncPushSubscriptionSocio(loggedUser.id || loggedUser.memberNumber || null).catch(() => {});
      try {
        await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(loggedUser));
      } catch (e) {}
      return { success: true };
    }

    return {
      success: false,
      error: 'Credenciais inválidas. Demo local: 912 345 678 / 1234567',
    };
  }, []);

  const logout = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
    } catch (e) {}
    setUser(null);
    setIsLoggedIn(false);
  }, []);

  const updateUser = useCallback(async (updater) => {
    setUser((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      persistProfilePrefs(next).catch(() => {});
      return next;
    });
  }, []);

  const contextValue = useMemo(
    () => ({
      user,
      isLoggedIn,
      isLoading,
      authModalVisible,
      authModalOptions,
      openAuthModal,
      closeAuthModal,
      login,
      logout,
      updateUser,
    }),
    [
      user,
      isLoggedIn,
      isLoading,
      authModalVisible,
      authModalOptions,
      openAuthModal,
      closeAuthModal,
      login,
      logout,
      updateUser,
    ]
  );

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
export default AuthContext;
