import React, { memo } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { LogIn, UserPlus } from 'lucide-react-native';
import { triggerHaptic } from '../utils/haptics';
import { RETRO_FONTS, RETRO_UI } from '../theme/colors';

function MemberPromptCard({
  isDark = true,
  isSmallScreen = false,
  isCompactWidth = false,
  noTopMargin = false,
  onLoginPress,
  onBecomeMemberPress,
}) {
  return (
    <LinearGradient
      colors={
        isDark
          ? ['#007D46', '#063B22', '#091E13']
          : ['#E3F6EC', '#F2FBF6', '#FFFFFF']
      }
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.card,
        isSmallScreen && styles.cardSmall,
        noTopMargin && { marginTop: 0 },
        !isDark && styles.cardLight,
      ]}
    >
      <View style={styles.glowOrb} pointerEvents="none" />

      <View style={[styles.pill, !isDark && styles.pillLight]}>
        <View style={[styles.pillDot, !isDark && styles.pillDotLight]} />
        <Text style={[styles.pillText, !isDark && styles.pillTextLight]} maxFontSizeMultiplier={1.2}>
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
            maxFontSizeMultiplier={1.25}
          >
            És Sócio do Grupo 39?
          </Text>
          <Text
            style={[styles.desc, !isDark && styles.descLight]}
            numberOfLines={2}
            maxFontSizeMultiplier={1.2}
          >
            Entra com a tua conta ou torna-te sócio para teres acesso aos dados de login e cartão digital.
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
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
            maxFontSizeMultiplier={1.2}
          >
            Sim, fazer Login
          </Text>
        </TouchableOpacity>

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
          <UserPlus size={14} color={isDark ? '#00E676' : '#00874E'} />
          <Text
            style={[
              styles.registerBtnText,
              isCompactWidth && styles.actionTextCompact,
              !isDark && styles.registerBtnTextLight,
            ]}
            numberOfLines={1}
            maxFontSizeMultiplier={1.2}
          >
            Quero ser Sócio
          </Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#4D6156',
    padding: 15,
    gap: 12,
    marginTop: 14,
    position: 'relative',
    overflow: 'hidden',
    ...Platform.select({
      web: {
        boxShadow: '4px 4px 0 #008751',
      },
      default: {
        shadowColor: '#008751',
        shadowOffset: { width: 3, height: 3 },
        shadowOpacity: 0.95,
        shadowRadius: 0,
        elevation: 6,
      },
    }),
  },
  cardSmall: {
    padding: 12,
    gap: 10,
    marginTop: 10,
  },
  cardLight: {
    borderColor: '#BCC7C0',
    borderWidth: 2,
    ...Platform.select({
      web: { boxShadow: '4px 4px 0 #008751' },
      default: { shadowColor: '#008751' },
    }),
  },
  glowOrb: {
    position: 'absolute',
    top: -32,
    right: -28,
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(0, 230, 118, 0.12)',
  },
  pill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.42)',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 2,
  },
  pillLight: {
    backgroundColor: 'rgba(0, 135, 81, 0.1)',
    borderColor: 'rgba(0, 135, 81, 0.3)',
  },
  pillDot: {
    width: 6,
    height: 6,
    borderRadius: 1,
    backgroundColor: '#00E676',
  },
  pillDotLight: {
    backgroundColor: '#008751',
  },
  pillText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  pillTextLight: {
    color: '#008751',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#008751',
  },
  logo: {
    width: 30,
    height: 30,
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    ...RETRO_UI.btnPrimary,
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  loginBtnText: {
    ...RETRO_UI.btnPrimaryText,
    fontSize: 11.5,
  },
  registerBtn: {
    flex: 1,
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    ...RETRO_UI.btnGhost,
    borderColor: 'rgba(0, 230, 118, 0.45)',
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  registerBtnLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#008751',
  },
  registerBtnText: {
    ...RETRO_UI.btnGhostText,
    color: '#00E676',
    fontSize: 11.5,
  },
  registerBtnTextLight: {
    color: '#008751',
  },
  actionTextCompact: {
    fontSize: 9.8,
    letterSpacing: 0.4,
  },
});

export default memo(MemberPromptCard);
