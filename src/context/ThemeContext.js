import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Cores para o tema Black (Retro-Ultra Rio Ave)
export const DARK_THEME = {
  mode: 'black',
  primary: '#008751',
  primaryDark: '#005D35',
  primaryLight: '#00B368',
  accent: '#00E676',
  primaryGlow: 'rgba(0, 230, 118, 0.42)',
  white: '#F2EFE6',
  chalk: '#F2EFE6',
  gold: '#D4AF37',
  goldGlow: 'rgba(212, 175, 55, 0.35)',

  bgDark: '#060907',
  bgCard: '#0B110D',
  bgCardElevated: '#111A14',
  bgInput: '#0F1812',
  headerBg: '#060907',
  navBg: 'rgba(6, 9, 7, 0.96)',

  mbwayBlue: '#004B87',
  mbwayTeal: '#00A3E0',
  mbwayRed: '#E31B23',

  success: '#00E676',
  warning: '#D4AF37',
  error: '#FF5252',
  info: '#00E676',

  textPrimary: '#F2EFE6',
  textSecondary: '#B8C8BF',
  textMuted: '#7B8F84',
  textGold: '#00E676',

  glassBg: 'rgba(11, 17, 13, 0.88)',
  glassBgHeavy: 'rgba(6, 9, 7, 0.96)',
  glassBorder: 'rgba(242, 239, 230, 0.16)',
  glassBorderActive: 'rgba(0, 230, 118, 0.55)',
  glassHighlight: 'rgba(242, 239, 230, 0.22)',
  cardBorder: 'rgba(242, 239, 230, 0.14)',
};

// Cores para o tema Light (Branco Giz & Verde Retro-Ultra)
export const LIGHT_THEME = {
  mode: 'light',
  primary: '#008751',
  primaryDark: '#005D35',
  primaryLight: '#008751',
  accent: '#008751',
  primaryGlow: 'rgba(0, 135, 81, 0.25)',
  white: '#14201A',
  chalk: '#F2EFE6',
  gold: '#008751',
  goldGlow: 'rgba(0, 135, 81, 0.2)',

  bgDark: '#F5F7F5',
  bgCard: '#FFFFFF',
  bgCardElevated: '#EEF3EF',
  bgInput: '#E8EFEA',
  headerBg: '#FFFFFF',
  navBg: 'rgba(255, 255, 255, 0.97)',

  mbwayBlue: '#004B87',
  mbwayTeal: '#00A3E0',
  mbwayRed: '#E31B23',

  success: '#00874E',
  warning: '#00874E',
  error: '#D32F2F',
  info: '#00874E',

  textPrimary: '#14201A',
  textSecondary: '#4A5D53',
  textMuted: '#7E9187',
  textGold: '#00874E',

  glassBg: 'rgba(255, 255, 255, 0.92)',
  glassBgHeavy: 'rgba(244, 247, 245, 0.98)',
  glassBorder: 'rgba(0, 135, 78, 0.15)',
  glassBorderActive: 'rgba(0, 135, 78, 0.45)',
  glassHighlight: 'rgba(0, 135, 78, 0.1)',
  cardBorder: 'rgba(0, 135, 78, 0.12)',
};

const THEME_STORAGE_KEY = '@grupo39_app_theme';

// Utilitário para ler o tema guardado
const getStoredTheme = async () => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved) return saved;
    }
    const val = await AsyncStorage.getItem(THEME_STORAGE_KEY);
    return val;
  } catch (e) {
    return null;
  }
};

// Utilitário para persistir o tema escolhido
const setStoredTheme = async (mode) => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(THEME_STORAGE_KEY, mode);
    }
    await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch (e) {
    // Ignorar erros de armazenamento
  }
};

const ThemeContext = createContext({
  theme: DARK_THEME,
  isDark: true,
  toggleTheme: () => {},
});

export function ThemeProvider({ children }) {
  // Inicialização síncrona se disponível no browser para evitar flicker
  const [isDark, setIsDark] = useState(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
        if (saved === 'light') return false;
        if (saved === 'black' || saved === 'dark') return true;
      }
    } catch (e) {}
    return true;
  });

  // Carregamento assíncrono via AsyncStorage para compatibilidade total iOS/Android
  useEffect(() => {
    let isMounted = true;
    const loadTheme = async () => {
      try {
        const saved = await getStoredTheme();
        if (isMounted && saved) {
          if (saved === 'light') {
            setIsDark(false);
          } else if (saved === 'black' || saved === 'dark') {
            setIsDark(true);
          }
        }
      } catch (e) {}
    };
    loadTheme();
    return () => {
      isMounted = false;
    };
  }, []);

  const toggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const nextVal = !prev;
      const nextMode = nextVal ? 'black' : 'light';
      setStoredTheme(nextMode);
      return nextVal;
    });
  }, []);

  const theme = isDark ? DARK_THEME : LIGHT_THEME;
  const contextValue = useMemo(
    () => ({ theme, isDark, toggleTheme }),
    [theme, isDark, toggleTheme]
  );

  // Sincronizar a barra do sistema / navegador (theme-color e fundo do documento) com o tema ativo
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const bgColor = isDark ? '#0D1310' : '#FFFFFF';
    try {
      document.documentElement.style.backgroundColor = bgColor;
      if (document.body) {
        document.body.style.backgroundColor = bgColor;
      }
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) {
        metaTheme.setAttribute('content', bgColor);
      }
    } catch (e) {}
  }, [isDark]);

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useAppTheme() {
  return useContext(ThemeContext);
}
