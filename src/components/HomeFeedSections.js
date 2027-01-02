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
  CheckCircle2,
  Award,
  Lock,
  Sun,
  Sunset,
  Moon,
} from 'lucide-react-native';
import LiquidGlassSurface from './LiquidGlassSurface';
import StaggerItem from './StaggerItem';
import { triggerHaptic } from '../utils/haptics';
import { COLORS, RETRO_FONTS } from '../theme/colors';

// Feature flags: ativar quando as funções forem aprovadas/concluídas
const ACHIEVEMENTS_ENABLED = false;
const NFC_CHECKIN_ENABLED = false;

function getGreetingMeta() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) {
    return { text: 'Bom dia', Icon: Sun, colorDark: '#FBBF24', colorLight: '#B45309', bgDark: 'rgba(251, 191, 36, 0.14)', bgLight: 'rgba(217, 119, 6, 0.1)' };
  }
  if (hour >= 12 && hour < 20) {
    return { text: 'Boa tarde', Icon: Sunset, colorDark: '#FB923C', colorLight: '#C2410C', bgDark: 'rgba(251, 146, 60, 0.14)', bgLight: 'rgba(234, 88, 12, 0.1)' };
  }
  return { text: 'Boa noite', Icon: Moon, colorDark: '#6EE7B7', colorLight: '#008751', bgDark: 'rgba(52, 211, 153, 0.14)', bgLight: 'rgba(0, 135, 81, 0.1)' };
}

function hasCheckedInToday(presences) {
  if (!Array.isArray(presences) || presences.length === 0) return false;
  const latest = presences[0]?.date ? new Date(presences[0].date) : null;
  if (!latest || Number.isNaN(latest.getTime())) return false;
  const now = new Date();
  return (
    latest.getFullYear() === now.getFullYear() &&
    latest.getMonth() === now.getMonth() &&
    latest.getDate() === now.getDate()
  );
}

function getQuotaBadgeMeta(user, isDark) {
  const status = String(user?.quotaStatus || '').toLowerCase();
  if (status === 'em_dia' || status === 'pago' || status === 'ativa' || status === 'ativo') {
    return {
      isPending: false,
      label: 'Em dia',
      color: isDark ? '#00E676' : '#008751',
      bg: isDark ? 'rgba(0, 230, 118, 0.14)' : 'rgba(0, 135, 81, 0.12)',
      border: isDark ? 'rgba(0, 230, 118, 0.35)' : 'rgba(0, 135, 81, 0.28)',
    };
  }
  if (status === 'aguarda_validacao') {
    return {
      isPending: false,
      label: 'Em validação',
      color: isDark ? '#FACC15' : '#A16207',
      bg: isDark ? 'rgba(250, 204, 21, 0.14)' : 'rgba(234, 179, 8, 0.14)',
      border: isDark ? 'rgba(250, 204, 21, 0.36)' : 'rgba(161, 98, 7, 0.28)',
    };
  }
  return {
    isPending: true,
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
  onPayQuota,
}) {
  const { width } = useWindowDimensions();
  const isCompact = width < 375;
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    setAvatarError(false);
  }, [user?.avatar]);

  const quotaMeta = getQuotaBadgeMeta(user, isDark);
  const greetingMeta = getGreetingMeta();
  const GreetingIcon = greetingMeta.Icon;
  const memberName = (user?.name || 'Sócio Grupo 39').split(' ')[0];
  const memberNumber = user?.memberNumber || user?.socioNumber || '—';
  const presences = Array.isArray(user?.presences) ? user.presences : [];
  const presencesCount = presences.length;
  const checkedInToday = hasCheckedInToday(presences);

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
        {/* Marca de água centrada em todo o cartão */}
        <View style={styles.cardWatermarkWrap} pointerEvents="none">
          <Image
            source={require('../../assets/logo_39.png')}
            style={[
              styles.cardWatermarkLogo,
              !isDark && styles.cardWatermarkLogoLight,
            ]}
            resizeMode="contain"
          />
        </View>

        <View style={styles.memberTopRow}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              triggerHaptic('light');
              onOpenProfile && onOpenProfile();
            }}
            style={styles.memberProfileTouch}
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
              <View style={styles.memberNameRow}>
                <View
                  style={[
                    styles.greetingChip,
                    {
                      backgroundColor: isDark ? greetingMeta.bgDark : greetingMeta.bgLight,
                      borderColor: isDark
                        ? `${greetingMeta.colorDark}40`
                        : `${greetingMeta.colorLight}35`,
                    },
                  ]}
                >
                  <GreetingIcon
                    size={10}
                    color={isDark ? greetingMeta.colorDark : greetingMeta.colorLight}
                    strokeWidth={2.5}
                  />
                  <Text
                    style={[
                      styles.greetingChipText,
                      { color: isDark ? greetingMeta.colorDark : greetingMeta.colorLight },
                    ]}
                    numberOfLines={1}
                  >
                    {greetingMeta.text}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.memberName,
                    isCompact && styles.memberNameCompact,
                    !isDark && styles.textDark,
                  ]}
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.12}
                >
                  {memberName}
                </Text>
              </View>
            </View>
          </TouchableOpacity>

          {quotaMeta.isPending && onPayQuota ? (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                triggerHaptic('light');
                onPayQuota({
                  title: `Quota Anual Grupo 39 · ${user?.quotaPendingPeriod || user?.quotaPendingMonth || 'Época 2026/2027'}`,
                  category: 'Quota Anual de Sócio',
                  amount: user?.quotaAmount || 12.0,
                  type: 'quota',
                });
              }}
              hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
              style={[
                styles.quotaBadge,
                isCompact && styles.quotaBadgeCompact,
                {
                  backgroundColor: quotaMeta.bg,
                  borderColor: quotaMeta.border,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Regularizar quota pendente"
            >
              <Text
                style={[styles.quotaBadgeText, { color: quotaMeta.color }]}
                allowFontScaling={false}
              >
                {quotaMeta.label}
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Mini-linha de métricas rápidas do sócio */}
        <View
          style={[
            styles.metricsRow,
            !isDark && styles.metricsRowLight,
          ]}
        >
          <View style={styles.metricItem}>
            <Text style={[styles.metricValue, !isDark && styles.textDark]}>
              {presencesCount}
            </Text>
            <Text style={[styles.metricLabel, !isDark && styles.textMutedLight]}>
              {presencesCount === 1 ? 'Presença' : 'Presenças'}
            </Text>
          </View>
          <View style={[styles.metricDivider, !isDark && styles.metricDividerLight]} />
          <View style={styles.metricItem}>
            <Text style={[styles.metricValue, !isDark && styles.textDark]}>
              26/27
            </Text>
            <Text style={[styles.metricLabel, !isDark && styles.textMutedLight]}>
              Época
            </Text>
          </View>
          <View style={[styles.metricDivider, !isDark && styles.metricDividerLight]} />
          <View style={styles.metricItem}>
            <Text style={[styles.metricValue, !isDark && styles.textDark]} numberOfLines={1}>
              #{memberNumber}
            </Text>
            <Text style={[styles.metricLabel, !isDark && styles.textMutedLight]}>
              Sócio
            </Text>
          </View>
        </View>

        {onOpenNfcCheckIn && (
          NFC_CHECKIN_ENABLED ? (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => {
                triggerHaptic('light');
                if (checkedInToday && onOpenProfile) {
                  onOpenProfile();
                  return;
                }
                onOpenNfcCheckIn();
              }}
              hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
              style={[
                styles.nfcCheckInBtn,
                checkedInToday
                  ? isDark
                    ? styles.nfcValidatedBtnDark
                    : styles.nfcValidatedBtnLight
                  : !isDark && styles.nfcCheckInBtnLight,
              ]}
              accessibilityRole="button"
              accessibilityLabel={
                checkedInToday ? 'Presença validada hoje' : 'Faça Check-In via NFC'
              }
            >
              {checkedInToday ? (
                <>
                  <CheckCircle2
                    size={14}
                    color={isDark ? '#00E676' : '#008751'}
                    strokeWidth={2.4}
                  />
                  <Text
                    style={[
                      styles.nfcValidatedBtnText,
                      !isDark && styles.nfcValidatedBtnTextLight,
                    ]}
                    maxFontSizeMultiplier={1.12}
                  >
                    Presença Validada
                  </Text>
                </>
              ) : (
                <>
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
                </>
              )}
            </TouchableOpacity>
          ) : (
            <View
              style={[
                styles.nfcCheckInBtn,
                styles.nfcDisabledBtn,
                !isDark && styles.nfcDisabledBtnLight,
              ]}
              accessibilityState={{ disabled: true }}
              accessibilityLabel="Check-In NFC em breve"
            >
              <Lock
                size={13}
                color={isDark ? COLORS.textSecondary : '#4B5563'}
                strokeWidth={2.2}
              />
              <Text
                style={[
                  styles.nfcDisabledBtnText,
                  !isDark && styles.nfcDisabledBtnTextLight,
                ]}
                maxFontSizeMultiplier={1.12}
              >
                Check-In NFC · Em breve
              </Text>
            </View>
          )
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
  cardWatermarkWrap: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardWatermarkLogo: {
    width: '72%',
    height: '88%',
    opacity: 0.16,
  },
  cardWatermarkLogoLight: {
    opacity: 0.22,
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
    gap: 10,
  },
  memberProfileTouch: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(242, 239, 230, 0.08)',
    backgroundColor: 'rgba(242, 239, 230, 0.035)',
  },
  metricsRowLight: {
    borderColor: 'rgba(15, 23, 42, 0.07)',
    backgroundColor: 'rgba(15, 23, 42, 0.025)',
  },
  metricItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricValue: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.chalk,
  },
  metricLabel: {
    fontSize: 10,
    fontWeight: '500',
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  metricDivider: {
    width: 1,
    height: 22,
    backgroundColor: 'rgba(242, 239, 230, 0.1)',
  },
  metricDividerLight: {
    backgroundColor: 'rgba(15, 23, 42, 0.1)',
  },
  nfcValidatedBtnDark: {
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    borderColor: 'rgba(0, 230, 118, 0.36)',
  },
  nfcValidatedBtnLight: {
    backgroundColor: 'rgba(0, 135, 81, 0.12)',
    borderColor: 'rgba(0, 135, 81, 0.3)',
  },
  nfcValidatedBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#00E676',
    letterSpacing: 0.2,
  },
  nfcValidatedBtnTextLight: {
    color: '#008751',
  },
  nfcDisabledBtn: {
    backgroundColor: 'rgba(242, 239, 230, 0.06)',
    borderColor: 'rgba(242, 239, 230, 0.14)',
    opacity: 0.72,
    ...Platform.select({
      web: {
        cursor: 'default',
        boxShadow: 'none',
      },
      default: {
        elevation: 0,
        shadowOpacity: 0,
      },
    }),
  },
  nfcDisabledBtnLight: {
    backgroundColor: 'rgba(15, 23, 42, 0.05)',
    borderColor: 'rgba(15, 23, 42, 0.12)',
  },
  nfcDisabledBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    letterSpacing: 0.2,
  },
  nfcDisabledBtnTextLight: {
    color: '#4B5563',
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
    justifyContent: 'center',
  },
  memberNameRow: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 4,
  },
  greetingChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  greetingChipText: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  memberName: {
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.35,
    lineHeight: 23,
    color: '#FFFFFF',
    flexShrink: 1,
    textAlign: 'left',
  },
  memberNameCompact: {
    fontSize: 17,
    lineHeight: 21,
  },
  memberNameMetaRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    columnGap: 8,
    rowGap: 1,
  },
  memberMeta: {
    fontSize: 11.5,
    fontWeight: '600',
    color: 'rgba(242, 239, 230, 0.56)',
    fontVariant: ['tabular-nums'],
  },
  memberMetaLight: {
    color: '#64748B',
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
