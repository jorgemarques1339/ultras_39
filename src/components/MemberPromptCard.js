import React, { memo } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { LogIn, UserPlus } from 'lucide-react-native';
import { triggerHaptic } from '../utils/haptics';
import { COLORS, RETRO_FONTS } from '../theme/colors';
import LiquidGlassSurface from './LiquidGlassSurface';

function MemberPromptCard({
  isDark = true,
  isSmallScreen = false,
  isCompactWidth = false,
  noTopMargin = false,
  onLoginPress,
  onBecomeMemberPress,
}) {
  return (
    <LiquidGlassSurface
      isDark={isDark}
      variant="card"
      borderRadius={20}
      style={[
        styles.card,
        isSmallScreen && styles.cardSmall,
        noTopMargin && { marginTop: 0 },
      ]}
    >
      {/* 30% secundária (borda/texto neutros) + micro-ponto de 10% impacto */}
      <View style={[styles.pill, !isDark && styles.pillLight]}>
        <View style={[styles.pillDot, !isDark && styles.pillDotLight]} />
        <Text style={[styles.pillText, !isDark && styles.pillTextLight]} maxFontSizeMultiplier={1.15}>
          ÁREA DE SÓCIO · GRUPO 39
        </Text>
      </View>

      <View style={styles.header}>
        <View style={[styles.iconBox, !isDark && styles.iconBoxLight]}>
          <Image
            source={require('../../assets/logo_39.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>
        <View style={styles.textCol}>
          <Text
            style={[styles.title, !isDark && styles.textDark]}
            numberOfLines={1}
            maxFontSizeMultiplier={1.2}
          >
            És Sócio do Grupo 39?
          </Text>
          <Text
            style={[styles.desc, !isDark && styles.descLight]}
            numberOfLines={2}
            maxFontSizeMultiplier={1.15}
          >
            Entra com a tua conta ou torna-te sócio para teres acesso ao cartão digital e regalias.
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        {/* 10% cor de impacto: apenas o botão principal */}
        <TouchableOpacity
          style={[styles.loginBtn, isSmallScreen && styles.actionBtnSmall]}
          onPress={() => {
            triggerHaptic('light');
            onLoginPress && onLoginPress();
          }}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Sim, fazer Login"
        >
          <LogIn size={14} color="#031008" strokeWidth={2.5} />
          <Text
            style={[styles.loginBtnText, isCompactWidth && styles.actionTextCompact]}
            numberOfLines={1}
            maxFontSizeMultiplier={1.15}
          >
            Sim, fazer Login
          </Text>
        </TouchableOpacity>

        {/* 30% cor secundária: botão neutro */}
        <TouchableOpacity
          style={[
            styles.registerBtn,
            isSmallScreen && styles.actionBtnSmall,
            !isDark && styles.registerBtnLight,
          ]}
          onPress={() => {
            triggerHaptic('light');
            onBecomeMemberPress && onBecomeMemberPress();
          }}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Quero ser Sócio"
        >
          <UserPlus size={14} color={isDark ? COLORS.chalk : '#14201A'} strokeWidth={2.1} />
          <Text
            style={[
              styles.registerBtnText,
              isCompactWidth && styles.actionTextCompact,
              !isDark && styles.registerBtnTextLight,
            ]}
            numberOfLines={1}
            maxFontSizeMultiplier={1.15}
          >
            Quero ser Sócio
          </Text>
        </TouchableOpacity>
      </View>
    </LiquidGlassSurface>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    padding: 16,
    gap: 13,
    marginTop: 14,
    ...Platform.select({
      web: {
        boxShadow: '0 10px 26px rgba(0, 0, 0, 0.36)',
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
  cardSmall: {
    padding: 13,
    gap: 10,
    marginTop: 10,
  },
  pill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(242, 239, 230, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(242, 239, 230, 0.14)',
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 999,
  },
  pillLight: {
    backgroundColor: 'rgba(15, 31, 22, 0.05)',
    borderColor: 'rgba(15, 31, 22, 0.12)',
  },
  pillDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#00E676',
  },
  pillDotLight: {
    backgroundColor: '#008751',
  },
  pillText: {
    fontFamily: RETRO_FONTS.mono,
    color: 'rgba(242, 239, 230, 0.78)',
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 1.0,
  },
  pillTextLight: {
    color: '#4A5D53',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(242, 239, 230, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(242, 239, 230, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxLight: {
    backgroundColor: 'rgba(15, 31, 22, 0.04)',
    borderColor: 'rgba(15, 31, 22, 0.12)',
  },
  logo: {
    width: 28,
    height: 28,
  },
  textCol: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 18,
    fontWeight: '400',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  textDark: {
    color: '#0E1712',
  },
  desc: {
    color: '#B8C8BF',
    fontSize: 12,
    lineHeight: 16.5,
  },
  descLight: {
    color: '#4A5D53',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionBtnSmall: {
    paddingVertical: 9,
  },
  loginBtn: {
    flex: 1,
    minHeight: 42,
    borderRadius: 12,
    backgroundColor: '#10B981',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    ...Platform.select({
      web: {
        cursor: 'pointer',
        boxShadow: '0 4px 14px rgba(16, 185, 129, 0.28)',
      },
      default: {
        shadowColor: '#10B981',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.28,
        shadowRadius: 8,
        elevation: 3,
      },
    }),
  },
  loginBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#031008',
    letterSpacing: 0.2,
  },
  registerBtn: {
    flex: 1,
    minHeight: 42,
    borderRadius: 12,
    backgroundColor: 'rgba(242, 239, 230, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(242, 239, 230, 0.16)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    ...Platform.select({
      web: {
        cursor: 'pointer',
      },
    }),
  },
  registerBtnLight: {
    backgroundColor: 'rgba(15, 31, 22, 0.04)',
    borderColor: 'rgba(15, 31, 22, 0.14)',
  },
  registerBtnText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.chalk,
  },
  registerBtnTextLight: {
    color: '#14201A',
  },
  actionTextCompact: {
    fontSize: 11.5,
  },
});

export default memo(MemberPromptCard);
