import React, { memo } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { LogIn, UserPlus } from 'lucide-react-native';
import { triggerHaptic } from '../utils/haptics';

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
          ? ['#0D3B26', '#0B2418', '#0D1712']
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
          <LogIn size={14} color="#FFFFFF" />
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
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.45)',
    padding: 15,
    gap: 12,
    marginTop: 14,
    position: 'relative',
    overflow: 'hidden',
    ...Platform.select({
      web: {
        boxShadow: '0 10px 28px rgba(0, 0, 0, 0.45), 0 0 20px rgba(0, 179, 104, 0.2)',
      },
      default: {
        shadowColor: '#00B368',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.25,
        shadowRadius: 12,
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
    borderColor: 'rgba(0, 135, 78, 0.35)',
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
    borderColor: 'rgba(0, 230, 118, 0.35)',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  pillLight: {
    backgroundColor: 'rgba(0, 135, 78, 0.1)',
    borderColor: 'rgba(0, 135, 78, 0.25)',
  },
  pillDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#00E676',
  },
  pillDotLight: {
    backgroundColor: '#00874E',
  },
  pillText: {
    color: '#00E676',
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  pillTextLight: {
    color: '#00874E',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(0, 135, 78, 0.22)',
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
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
    marginBottom: 2,
  },
  textDark: {
    color: '#0E1712',
  },
  desc: {
    color: '#B8C7BF',
    fontSize: 12,
    lineHeight: 16.5,
  },
  descLight: {
    color: '#5A6E63',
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#00874E',
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 10,
  },
  loginBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  registerBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(0, 230, 118, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.45)',
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 10,
  },
  registerBtnLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(0, 135, 78, 0.35)',
  },
  registerBtnText: {
    color: '#00E676',
    fontSize: 12.5,
    fontWeight: '800',
  },
  registerBtnTextLight: {
    color: '#00874E',
  },
  actionTextCompact: {
    fontSize: 11.5,
  },
});

export default memo(MemberPromptCard);
