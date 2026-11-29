import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { INITIAL_USER } from '../data/mockData';
import { isSupabaseConfigured, loginSocioWithPhone } from '../config/supabase';

const AUTH_STORAGE_KEY = '@grupo39_user_session';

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
  register: async () => ({ success: true }),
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
        const loggedUser = {
          ...INITIAL_USER,
          id: result.user.id,
          name: result.user.nome,
          memberNumber: result.user.num_socio_39 || '039',
          pagamento: pagamentoVal,
          validade: pagamentoVal,
          quotaStatus: isPaid ? 'em_dia' : 'pendente',
          phone: rawPhone,
        };

        setUser(loggedUser);
        setIsLoggedIn(true);
        setAuthModalVisible(false);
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
      const loggedUser = { ...DEFAULT_DEMO_USER };
      setUser(loggedUser);
      setIsLoggedIn(true);
      setAuthModalVisible(false);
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

  const register = useCallback(async (name, email, password, phone = '912 000 000') => {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();
    const cleanName = (name || '').trim();

    if (!cleanName) {
      return { success: false, error: 'Por favor introduz o teu nome.' };
    }
    if (!cleanEmail.includes('@')) {
      return { success: false, error: 'Por favor introduz um email válido.' };
    }
    if (cleanPass.length < 4) {
      return { success: false, error: 'A palavra-passe deve ter pelo menos 4 caracteres.' };
    }

    const newUser = {
      ...INITIAL_USER,
      name: cleanName,
      email: cleanEmail,
      phone,
      memberCategory: 'Novo Sócio Grupo 39',
      quotaStatus: 'pendente',
      quotaAmount: 12.00,
    };

    setUser(newUser);
    setIsLoggedIn(true);
    setAuthModalVisible(false);
    try {
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(newUser));
    } catch (e) {}

    return { success: true };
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
      register,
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
      register,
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
