import { Platform } from 'react-native';

export const COLORS = {
  // Cores Oficiais Retro-Ultra Rio Ave FC & Grupo 39
  primary: '#008751',          // Verde Rio Ave Oficial
  primaryDark: '#005D35',      // Verde Escuro Profundo
  primaryLight: '#00B368',     // Verde Vibrante de Destaque
  accent: '#00E676',           // Verde Neon de Alto Contraste
  primaryGlow: 'rgba(0, 230, 118, 0.42)',

  white: '#F2EFE6',            // Branco Giz Retro
  chalk: '#F2EFE6',            // Branco Giz Retro
  gold: '#D4AF37',             // Dourado Retro-Ultra
  goldGlow: 'rgba(212, 175, 55, 0.35)',

  // Backgrounds escuros Retro-Ultra
  bgDark: '#060907',           // Fundo principal estadio ultra dark
  bgCard: '#0B110D',           // Cards principais
  bgCardElevated: '#111A14',   // Cards elevados
  bgInput: '#0F1812',          // Inputs e campos

  // MB WAY cores oficiais (específico SIBS)
  mbwayBlue: '#004B87',
  mbwayTeal: '#00A3E0',
  mbwayRed: '#E31B23',

  // Estados
  success: '#00E676',
  warning: '#D4AF37',
  error: '#FF5252',
  info: '#00E676',

  // Texto e contrastes
  textPrimary: '#F2EFE6',
  textSecondary: '#B8C8BF',
  textMuted: '#7B8F84',
  textGold: '#00E676',

  // Bordas & Vidro Retro-Ultra
  glassBg: 'rgba(11, 17, 13, 0.88)',
  glassBgHeavy: 'rgba(6, 9, 7, 0.96)',
  glassBorder: 'rgba(242, 239, 230, 0.16)',
  glassBorderActive: 'rgba(0, 230, 118, 0.55)',
  glassHighlight: 'rgba(242, 239, 230, 0.22)',
};

export const RETRO_FONTS = {
  display: Platform.select({
    web: "'Anton', Impact, 'Arial Narrow', sans-serif",
    ios: 'AvenirNextCondensed-Heavy',
    default: 'sans-serif-condensed',
  }),
  sans: Platform.select({
    web: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    default: undefined,
  }),
  mono: Platform.select({
    web: "'JetBrains Mono', ui-monospace, monospace",
    ios: 'Courier',
    default: 'monospace',
  }),
};

export const RETRO_UI = {
  btnPrimary: {
    backgroundColor: '#10B981',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    borderRadius: 14,
    ...Platform.select({
      web: { boxShadow: '0 4px 14px rgba(16, 185, 129, 0.28)' },
      default: {
        shadowColor: '#10B981',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.28,
        shadowRadius: 8,
        elevation: 4,
      },
    }),
  },
  btnPrimaryText: {
    color: '#05120B',
    fontFamily: Platform.select({
      web: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      default: undefined,
    }),
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  btnGhost: {
    backgroundColor: 'rgba(12, 20, 16, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    borderRadius: 14,
    ...Platform.select({
      web: {
        backgroundColor: 'transparent',
        backgroundImage: 'linear-gradient(180deg, rgba(16, 185, 129, 0.14) 0%, rgba(12, 20, 16, 0.65) 100%)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.12), inset 0 8px 20px rgba(16, 185, 129, 0.08), 0 4px 12px rgba(0, 0, 0, 0.4)',
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 8,
        elevation: 3,
      },
    }),
  },
  btnGhostText: {
    color: '#FFFFFF',
    fontFamily: Platform.select({
      web: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      default: undefined,
    }),
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  cardDark: {
    backgroundColor: 'rgba(12, 20, 16, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    borderRadius: 16,
    ...Platform.select({
      web: {
        backgroundColor: 'transparent',
        backgroundImage: 'linear-gradient(180deg, rgba(16, 185, 129, 0.14) 0%, rgba(12, 20, 16, 0.65) 100%)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.12), inset 0 8px 20px rgba(16, 185, 129, 0.08), 0 4px 12px rgba(0, 0, 0, 0.4)',
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 10,
        elevation: 4,
      },
    }),
  },
  cardLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    borderRadius: 16,
    ...Platform.select({
      web: {
        backgroundColor: 'transparent',
        backgroundImage: 'linear-gradient(180deg, rgba(16, 185, 129, 0.10) 0%, rgba(255, 255, 255, 0.78) 100%)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.9), inset 0 8px 20px rgba(16, 185, 129, 0.06), 0 4px 12px rgba(15, 31, 22, 0.08)',
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 10,
        elevation: 3,
      },
    }),
  },
};

export const SHADOWS = {
  glass: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 8,
  },
  glowGreen: {
    shadowColor: '#00B368',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 15,
    elevation: 10,
  },
  glowGold: {
    shadowColor: '#00B368',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
};

export function getThemeTokens(isDark = true) {
  return {
    isDark,
    background: isDark ? COLORS.background : '#F4F7F5',
    surface: isDark ? COLORS.surface : '#FFFFFF',
    surfaceElevated: isDark ? COLORS.surfaceElevated : '#F9FBFA',
    surfaceBorder: isDark ? COLORS.surfaceBorder : 'rgba(0, 135, 78, 0.12)',
    textPrimary: isDark ? COLORS.textPrimary : '#101C16',
    textSecondary: isDark ? COLORS.textSecondary : '#4B5E53',
    textMuted: isDark ? COLORS.textMuted : '#7A8E83',
    primary: COLORS.primary,
    primaryLight: isDark ? COLORS.primaryLight : COLORS.primary,
    primaryGlow: COLORS.primaryGlow,
  };
}

export const DARK_ICON_BOX = {
  backgroundColor: '#00E676',
  borderWidth: 2,
  borderColor: '#031008',
  borderRadius: 4,
  ...Platform.select({
    web: {
      boxShadow: '3px 3px 0 #008751',
    },
    default: {
      shadowColor: '#008751',
      shadowOffset: { width: 3, height: 3 },
      shadowOpacity: 0.85,
      shadowRadius: 0,
      elevation: 4,
    },
  }),
};

export const LIGHT_ICON_BOX = {
  backgroundColor: '#00E676',
  borderWidth: 2,
  borderColor: '#031008',
  borderRadius: 4,
  ...Platform.select({
    web: {
      boxShadow: '3px 3px 0 #00C853',
    },
    default: {
      shadowColor: '#00C853',
      shadowOffset: { width: 3, height: 3 },
      shadowOpacity: 0.85,
      shadowRadius: 0,
      elevation: 4,
    },
  }),
};
