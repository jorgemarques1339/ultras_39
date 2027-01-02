import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { View, Animated, Easing, StyleSheet, Platform, Appearance, useWindowDimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Cores para o tema Black (60% Escuro #060907/#0B110D · 30% Giz/Bordas Neutras · 10% Verde Rio Ave)
export const DARK_THEME = {
  mode: 'black',
  primary: '#008751',
  primaryDark: '#005D35',
  primaryLight: '#00B368',
  accent: '#00E676',
  primaryGlow: 'rgba(0, 230, 118, 0.36)',
  white: '#F2EFE6',
  chalk: '#F2EFE6',
  gold: '#D4AF37',
  goldGlow: 'rgba(212, 175, 55, 0.25)',

  bgDark: '#060907',
  bgCard: '#0B110D',
  bgCardElevated: '#121714',
  bgInput: '#0F1411',
  headerBg: '#0E1412',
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

  glassBg: 'rgba(11, 17, 13, 0.9)',
  glassBgHeavy: 'rgba(6, 9, 7, 0.96)',
  glassBorder: 'rgba(242, 239, 230, 0.13)',
  glassBorderActive: 'rgba(0, 230, 118, 0.48)',
  glassHighlight: 'rgba(242, 239, 230, 0.14)',
  cardBorder: 'rgba(242, 239, 230, 0.12)',
};

// Cores para o tema Light (60% Branco/Cinza Claro · 30% Ardósia/Bordas Neutras · 10% Verde Rio Ave)
export const LIGHT_THEME = {
  mode: 'light',
  primary: '#008751',
  primaryDark: '#005D35',
  primaryLight: '#008751',
  accent: '#008751',
  primaryGlow: 'rgba(0, 135, 81, 0.22)',
  white: '#14201A',
  chalk: '#F2EFE6',
  gold: '#9A7209',
  goldGlow: 'rgba(154, 114, 9, 0.18)',

  bgDark: '#F6F7F8',
  bgCard: '#FFFFFF',
  bgCardElevated: '#EFF1F2',
  bgInput: '#ECEFF0',
  headerBg: '#FFFFFF',
  navBg: 'rgba(255, 255, 255, 0.96)',

  mbwayBlue: '#004B87',
  mbwayTeal: '#00A3E0',
  mbwayRed: '#E31B23',

  success: '#008751',
  warning: '#9A7209',
  error: '#DC2626',
  info: '#008751',

  textPrimary: '#14201A',
  textSecondary: '#4B5563',
  textMuted: '#6B7280',
  textGold: '#008751',

  glassBg: 'rgba(255, 255, 255, 0.92)',
  glassBgHeavy: 'rgba(246, 247, 248, 0.98)',
  glassBorder: 'rgba(15, 23, 42, 0.1)',
  glassBorderActive: 'rgba(0, 135, 81, 0.42)',
  glassHighlight: 'rgba(15, 23, 42, 0.06)',
  cardBorder: 'rgba(15, 23, 42, 0.09)',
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

const getSystemIsDark = () => {
  try {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    const scheme = Appearance.getColorScheme();
    return scheme !== 'light';
  } catch (e) {
    return true;
  }
};

const normalizeThemeMode = (saved) => {
  if (saved === 'light') return 'light';
  if (saved === 'black' || saved === 'dark') return 'black';
  if (saved === 'system') return 'system';
  return null;
};

const ThemeContext = createContext({
  theme: DARK_THEME,
  isDark: true,
  themeMode: 'system',
  setThemeMode: () => {},
  toggleTheme: () => {},
});

export function ThemeProvider({ children }) {
  // Inicialização síncrona se disponível no browser para evitar flicker
  const [themeMode, setThemeModeState] = useState(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const saved = normalizeThemeMode(window.localStorage.getItem(THEME_STORAGE_KEY));
        if (saved) return saved;
      }
    } catch (e) {}
    return 'system';
  });
  const [systemIsDark, setSystemIsDark] = useState(getSystemIsDark);

  // Escuta alterações ao tema do sistema em tempo real (iOS, Android e Web)
  useEffect(() => {
    const sub = Appearance.addChangeListener(({ colorScheme }) => {
      setSystemIsDark(colorScheme !== 'light');
    });

    let mediaQuery = null;
    const handleMediaChange = (e) => {
      setSystemIsDark(Boolean(e?.matches));
    };
    if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      setSystemIsDark(mediaQuery.matches);
      if (typeof mediaQuery.addEventListener === 'function') {
        mediaQuery.addEventListener('change', handleMediaChange);
      } else if (typeof mediaQuery.addListener === 'function') {
        mediaQuery.addListener(handleMediaChange);
      }
    }

    return () => {
      if (sub && typeof sub.remove === 'function') sub.remove();
      if (mediaQuery) {
        if (typeof mediaQuery.removeEventListener === 'function') {
          mediaQuery.removeEventListener('change', handleMediaChange);
        } else if (typeof mediaQuery.removeListener === 'function') {
          mediaQuery.removeListener(handleMediaChange);
        }
      }
    };
  }, []);

  // Carregamento assíncrono via AsyncStorage para compatibilidade total iOS/Android
  useEffect(() => {
    let isMounted = true;
    const loadTheme = async () => {
      try {
        const saved = normalizeThemeMode(await getStoredTheme());
        if (isMounted && saved) {
          setThemeModeState(saved);
        }
      } catch (e) {}
    };
    loadTheme();
    return () => {
      isMounted = false;
    };
  }, []);

  const isDark = themeMode === 'system' ? systemIsDark : themeMode !== 'light';

  const { width, height } = useWindowDimensions();
  const isAnimatingRef = useRef(false);
  const [wipeState, setWipeState] = useState(null);
  const wipeScale = useRef(new Animated.Value(0)).current;
  const wipeOpacity = useRef(new Animated.Value(0)).current;

  // Garantir estilos CSS para View Transitions API (Web)
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const styleId = 'grupo39-theme-wipe-style';
    if (document.getElementById(styleId)) return;
    const styleEl = document.createElement('style');
    styleEl.id = styleId;
    styleEl.textContent = `
      ::view-transition-old(root),
      ::view-transition-new(root) {
        animation: none;
        mix-blend-mode: normal;
      }
      ::view-transition-new(root) {
        z-index: 99999;
      }
      ::view-transition-old(root) {
        z-index: 1;
      }
    `;
    document.head.appendChild(styleEl);
  }, []);

  const setThemeMode = useCallback(
    (nextRawMode, origin) => {
      const nextMode = normalizeThemeMode(nextRawMode) || 'system';
      const nextVal = nextMode === 'system' ? systemIsDark : nextMode !== 'light';

      // Se a aparência final não mudar, apenas persiste a preferência
      if (nextVal === isDark) {
        setStoredTheme(nextMode);
        setThemeModeState(nextMode);
        return;
      }

      const originX = typeof origin?.x === 'number' ? origin.x : width / 2;
      const originY = typeof origin?.y === 'number' ? origin.y : height / 2;
      const endRadius = Math.hypot(
        Math.max(originX, width - originX),
        Math.max(originY, height - originY)
      );

      // Web com View Transitions API nativa -> circular wipe real do ponto de toque
      if (
        Platform.OS === 'web' &&
        typeof document !== 'undefined' &&
        typeof document.startViewTransition === 'function'
      ) {
        try {
          const transition = document.startViewTransition(() => {
            setStoredTheme(nextMode);
            setThemeModeState(nextMode);
          });
          transition.ready
            .then(() => {
              document.documentElement.animate(
                {
                  clipPath: [
                    `circle(0px at ${originX}px ${originY}px)`,
                    `circle(${endRadius}px at ${originX}px ${originY}px)`,
                  ],
                },
                {
                  duration: 380,
                  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                  pseudoElement: '::view-transition-new(root)',
                }
              );
            })
            .catch(() => {});
          return;
        } catch (_) {}
      }

      // Fallback nativo (iOS/Android e browsers sem View Transitions)
      if (isAnimatingRef.current) {
        setStoredTheme(nextMode);
        setThemeModeState(nextMode);
        return;
      }
      isAnimatingRef.current = true;
      const targetColor = nextVal ? DARK_THEME.bgDark : LIGHT_THEME.bgDark;
      const circleDiameter = Math.max(width, height) * 2.4;

      setWipeState({
        x: originX,
        y: originY,
        color: targetColor,
        size: circleDiameter,
      });
      wipeScale.setValue(0.01);
      wipeOpacity.setValue(1);

      Animated.timing(wipeScale, {
        toValue: 1,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: Platform.OS !== 'web',
      }).start(() => {
        setStoredTheme(nextMode);
        setThemeModeState(nextMode);
        Animated.timing(wipeOpacity, {
          toValue: 0,
          duration: 200,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: Platform.OS !== 'web',
        }).start(() => {
          setWipeState(null);
          isAnimatingRef.current = false;
        });
      });
    },
    [isDark, systemIsDark, width, height, wipeScale, wipeOpacity]
  );

  const toggleTheme = useCallback(
    (origin) => {
      setThemeMode(isDark ? 'light' : 'black', origin);
    },
    [isDark, setThemeMode]
  );

  const theme = isDark ? DARK_THEME : LIGHT_THEME;
  const contextValue = useMemo(
    () => ({ theme, isDark, themeMode, setThemeMode, toggleTheme }),
    [theme, isDark, themeMode, setThemeMode, toggleTheme]
  );

  // Sincronizar a barra do sistema / navegador (theme-color e fundo do documento) com o tema ativo
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const bgColor = isDark ? '#0E1412' : '#FFFFFF';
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
      {wipeState && (
        <View pointerEvents="none" style={wipeStyles.overlay}>
          <Animated.View
            style={[
              wipeStyles.circle,
              {
                width: wipeState.size,
                height: wipeState.size,
                borderRadius: wipeState.size / 2,
                left: wipeState.x - wipeState.size / 2,
                top: wipeState.y - wipeState.size / 2,
                backgroundColor: wipeState.color,
                opacity: wipeOpacity,
                transform: [{ scale: wipeScale }],
              },
            ]}
          />
        </View>
      )}
    </ThemeContext.Provider>
  );
}

const wipeStyles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 99999,
    overflow: 'hidden',
    ...Platform.select({
      web: {
        position: 'fixed',
      },
    }),
  },
  circle: {
    position: 'absolute',
  },
});

export function useAppTheme() {
  return useContext(ThemeContext);
}
