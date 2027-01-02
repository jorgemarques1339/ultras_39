import React, { useState, useEffect, memo } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Platform,
  useWindowDimensions,
} from 'react-native';
import {
  Nfc,
  Award,
  Lock,
} from 'lucide-react-native';
import LiquidGlassSurface from './LiquidGlassSurface';
import StaggerItem from './StaggerItem';
import { triggerHaptic } from '../utils/haptics';
import { COLORS } from '../theme/colors';

// Feature flag: ativar quando as Conquistas / Crachás do Adepto forem aprovadas internamente
const ACHIEVEMENTS_ENABLED = false;

function getQuotaBadgeMeta(user, isDark) {
  const status = String(user?.quotaStatus || '').toLowerCase();
  if (status === 'em_dia' || status === 'pago' || status === 'ativa' || status === 'ativo') {
    return {
      label: 'Em dia',
      color: isDark ? '#00E676' : '#008751',
      bg: isDark ? 'rgba(0, 230, 118, 0.14)' : 'rgba(0, 135, 81, 0.12)',
      border: isDark ? 'rgba(0, 230, 118, 0.35)' : 'rgba(0, 135, 81, 0.28)',
    };
  }
  if (status === 'aguarda_validacao') {
    return {
      label: 'Em validação',
      color: isDark ? '#FACC15' : '#A16207',
      bg: isDark ? 'rgba(250, 204, 21, 0.14)' : 'rgba(234, 179, 8, 0.14)',
      border: isDark ? 'rgba(250, 204, 21, 0.36)' : 'rgba(161, 98, 7, 0.28)',
    };
  }
  return {
    label: 'Por regularizar',
    color: isDark ? COLORS.gold : '#9A7209',
    bg: isDark ? 'rgba(212, 175, 55, 0.14)' : 'rgba(212, 175, 55, 0.14)',
    border: isDark ? 'rgba(212, 175, 55, 0.36)' : 'rgba(154, 114, 9, 0.28)',
  };
}

function HomeFeedSections({
  user,
  isDark = true,
  isLoggedIn = false,
  onOpenNfcCheckIn,
  onOpenProfile,
}) {
  const { width } = useWindowDimensions();
  const isCompact = width < 375;
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    setAvatarError(false);
  }, [user?.avatar]);

  const quotaMeta = getQuotaBadgeMeta(user, isDark);
  const memberName = (user?.name || 'Sócio Grupo 39').split(' ')[0];
  const memberNumber = user?.memberNumber || user?.socioNumber || '—';

  if (!isLoggedIn) return null;

  return (
    <View style={[styles.container, isCompact && styles.containerCompact]}>
      {/* Estado do Sócio (após MatchCenter, Próximos Jogos e Alertas) */}
      <StaggerItem index={3} step={55}>
      <LiquidGlassSurface
        isDark={isDark}
        variant="card"
        borderRadius={isCompact ? 18 : 20}
        tintColor={isDark ? '#0B110D' : undefined}
        style={[
          styles.card,
          isCompact && styles.cardCompact,
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => {
            triggerHaptic('light');
            onOpenProfile && onOpenProfile();
          }}
          style={styles.memberTopRow}
          accessibilityRole="button"
          accessibilityLabel="Abrir Perfil do Sócio"
        >
          <View
            style={[
              styles.memberAvatarBox,
              isCompact && styles.memberAvatarBoxCompact,
              !isDark && styles.memberAvatarBoxLight,
            ]}
          >
            {user?.avatar && !avatarError ? (
              <Image
                source={{ uri: user.avatar }}
                style={styles.memberAvatarImg}
                onError={() => setAvatarError(true)}
                resizeMode="cover"
              />
            ) : (
              <Image
                source={require('../../assets/logo_39.png')}
                style={styles.memberAvatarFallback}
                resizeMode="contain"
              />
            )}
          </View>
          <View style={styles.memberInfo}>
            <Text
              style={[
                styles.memberName,
                isCompact && styles.memberNameCompact,
                !isDark && styles.textDark,
              ]}
              numberOfLines={1}
              maxFontSizeMultiplier={1.12}
            >
              Olá, {memberName}
            </Text>
            <Text
              style={[styles.memberMeta, !isDark && styles.textMutedLight]}
              numberOfLines={1}
              maxFontSizeMultiplier={1.12}
            >
              Sócio Nº {memberNumber}
            </Text>
          </View>
          <View
            style={[
              styles.quotaBadge,
              isCompact && styles.quotaBadgeCompact,
              {
                backgroundColor: quotaMeta.bg,
                borderColor: quotaMeta.border,
              },
            ]}
          >
            <Text
              style={[styles.quotaBadgeText, { color: quotaMeta.color }]}
              allowFontScaling={false}
            >
              {quotaMeta.label}
            </Text>
          </View>
        </TouchableOpacity>

        {onOpenNfcCheckIn && (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              triggerHaptic('light');
              onOpenNfcCheckIn();
            }}
            hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
            style={[
              styles.nfcCheckInBtn,
              !isDark && styles.nfcCheckInBtnLight,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Faça Check-In via NFC"
          >
            <Nfc
              size={14}
              color="#031008"
              strokeWidth={2.4}
            />
            <Text
              style={styles.nfcCheckInBtnText}
              maxFontSizeMultiplier={1.12}
            >
              Faça Check-In via NFC
            </Text>
          </TouchableOpacity>
        )}
      </LiquidGlassSurface>
      </StaggerItem>

      {/* Conquistas / Crachás do Adepto (ideia criada · inativo até aprovação interna) */}
      <StaggerItem index={4} step={55}>
      <LiquidGlassSurface
        isDark={isDark}
        variant="card"
        borderRadius={isCompact ? 18 : 20}
        style={[
          styles.card,
          styles.lockedCard,
          isCompact && styles.cardCompact,
        ]}
        pointerEvents={ACHIEVEMENTS_ENABLED ? 'auto' : 'none'}
      >
        <View style={styles.achievementsHeader}>
          <View style={styles.achievementsLeft}>
            <View
              style={[
                styles.achievementsIconBox,
                isCompact && styles.memberIconBoxCompact,
                !isDark && styles.achievementsIconBoxLight,
              ]}
            >
              <Award
                size={isCompact ? 18 : 20}
                color={isDark ? COLORS.gold : '#9A7209'}
                strokeWidth={2.1}
              />
            </View>
            <View style={styles.memberInfo}>
              <Text
                style={[
                  styles.achievementsTitle,
                  isCompact && styles.memberNameCompact,
                  !isDark && styles.textDark,
                ]}
                numberOfLines={1}
                maxFontSizeMultiplier={1.12}
              >
                Conquistas & Crachás
              </Text>
              <Text
                style={[styles.memberMeta, !isDark && styles.textMutedLight]}
                numberOfLines={1}
                maxFontSizeMultiplier={1.12}
              >
                Presenças, deslocações e lealdade G39
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.comingSoonBadge,
              !isDark && styles.comingSoonBadgeLight,
            ]}
          >
            <Lock
              size={10}
              color={isDark ? COLORS.textSecondary : '#4A5D53'}
              strokeWidth={2.3}
            />
            <Text
              style={[
                styles.comingSoonText,
                !isDark && styles.comingSoonTextLight,
              ]}
              allowFontScaling={false}
            >
              EM BREVE
            </Text>
          </View>
        </View>
      </LiquidGlassSurface>
      </StaggerItem>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 12,
    gap: 12,
  },
  containerCompact: {
    marginTop: 8,
    gap: 10,
  },
  card: {
    padding: 15,
    ...Platform.select({
      web: {
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.34)',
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
  cardCompact: {
    padding: 13,
  },
  memberTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  memberAvatarBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(242, 239, 230, 0.06)',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.35)',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberAvatarBoxCompact: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  memberAvatarBoxLight: {
    backgroundColor: 'rgba(15, 31, 22, 0.05)',
    borderColor: 'rgba(0, 135, 81, 0.3)',
  },
  memberAvatarImg: {
    width: '100%',
    height: '100%',
  },
  memberAvatarFallback: {
    width: '68%',
    height: '68%',
  },
  memberIconBoxCompact: {
    width: 36,
    height: 36,
    borderRadius: 11,
  },
  memberInfo: {
    flex: 1,
    minWidth: 0,
  },
  memberName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.chalk,
  },
  memberNameCompact: {
    fontSize: 14,
  },
  memberMeta: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  quotaBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  quotaBadgeCompact: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  quotaBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  nfcCheckInBtn: {
    alignSelf: 'center',
    marginTop: 11,
    paddingVertical: 9,
    paddingHorizontal: 20,
    borderRadius: 999,
    backgroundColor: '#10B981',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    ...Platform.select({
      web: {
        cursor: 'pointer',
        boxShadow: '0 4px 12px rgba(16, 185, 129, 0.26)',
      },
      default: {
        shadowColor: '#10B981',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.25,
        shadowRadius: 6,
        elevation: 3,
      },
    }),
  },
  nfcCheckInBtnLight: {
    backgroundColor: '#10B981',
    borderColor: 'rgba(0, 135, 81, 0.2)',
  },
  nfcCheckInBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#031008',
    letterSpacing: 0.2,
  },
  textDark: {
    color: '#0F1F16',
  },
  textMutedLight: {
    color: 'rgba(15, 31, 22, 0.6)',
  },
  lockedCard: {
    opacity: 0.72,
  },
  achievementsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  achievementsLeft: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  achievementsIconBox: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: 'rgba(212, 175, 55, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  achievementsIconBoxLight: {
    backgroundColor: 'rgba(212, 175, 55, 0.1)',
    borderColor: 'rgba(154, 114, 9, 0.22)',
  },
  achievementsTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.chalk,
  },
  comingSoonBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(242, 239, 230, 0.14)',
    backgroundColor: 'rgba(242, 239, 230, 0.06)',
    flexShrink: 0,
  },
  comingSoonBadgeLight: {
    borderColor: 'rgba(15, 31, 22, 0.12)',
    backgroundColor: 'rgba(15, 31, 22, 0.04)',
  },
  comingSoonText: {
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 0.5,
    color: COLORS.textSecondary,
  },
  comingSoonTextLight: {
    color: '#4A5D53',
  },
});

export default memo(HomeFeedSections);
