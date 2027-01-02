import React, { useEffect, useState, useMemo, memo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  useWindowDimensions,
  Image,
} from 'react-native';
import {
  ChevronRight,
  Nfc,
  ShieldCheck,
  Trophy,
} from 'lucide-react-native';
import ClubBadge from './ClubBadge';
import LiquidGlassSurface from './LiquidGlassSurface';
import { fetchLigaStandings } from '../services/matchesService';
import { triggerHaptic } from '../utils/haptics';
import { COLORS, RETRO_FONTS } from '../theme/colors';

const FALLBACK_PREVIEW_STANDINGS = [
  { pos: 1, team: 'FC Porto', logo: 'https://a.espncdn.com/i/teamlogos/soccer/500/437.png', j: 11, dg: '+22', pts: 33 },
  { pos: 2, team: 'SL Benfica', logo: 'https://a.espncdn.com/i/teamlogos/soccer/500/1929.png', j: 11, dg: '+20', pts: 28 },
  { pos: 3, team: 'Sporting CP', logo: 'https://a.espncdn.com/i/teamlogos/soccer/500/2250.png', j: 11, dg: '+13', pts: 24 },
  { pos: 17, team: 'Rio Ave FC', logo: 'https://a.espncdn.com/i/teamlogos/soccer/500/3822.png', j: 11, dg: '-15', pts: 7, isRioAve: true },
];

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
  onOpenTabela,
  onOpenNfcCheckIn,
  onOpenProfile,
}) {
  const { width } = useWindowDimensions();
  const isCompact = width < 375;

  const [standings, setStandings] = useState(FALLBACK_PREVIEW_STANDINGS);

  useEffect(() => {
    let mounted = true;
    fetchLigaStandings(false)
      .then((data) => {
        if (!mounted || !Array.isArray(data) || data.length === 0) return;
        setStandings((prev) => {
          if (
            prev.length === data.length &&
            prev[0]?.team === data[0]?.team &&
            prev[0]?.pts === data[0]?.pts
          ) {
            return prev;
          }
          return data;
        });
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const previewRows = useMemo(() => {
    const top2 = standings.slice(0, 2);
    const rioAve = standings.find(
      (r) =>
        r.isRioAve ||
        String(r.team || '').toLowerCase().includes('rio ave')
    );
    const hasRioInTop2 = rioAve && top2.some((r) => r.pos === rioAve.pos);
    return {
      rows: hasRioInTop2 || !rioAve ? top2 : [...top2, rioAve],
      hasSeparator: Boolean(rioAve && !hasRioInTop2 && rioAve.pos > 3),
    };
  }, [standings]);

  const quotaMeta = getQuotaBadgeMeta(user, isDark);
  const memberName =
    (user?.name || 'Sócio Grupo 39').split(' ')[0];
  const memberNumber = user?.memberNumber || user?.socioNumber || '—';

  return (
    <View style={[styles.container, isCompact && styles.containerCompact]}>
      {/* 1. Estado do Sócio (visível apenas com login) */}
      {isLoggedIn && (
        <LiquidGlassSurface
          isDark={isDark}
          variant="card"
          borderRadius={isCompact ? 18 : 20}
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
                styles.memberIconBox,
                isCompact && styles.memberIconBoxCompact,
                !isDark && styles.memberIconBoxLight,
              ]}
            >
              <ShieldCheck
                size={isCompact ? 18 : 20}
                color={isDark ? '#00E676' : '#008751'}
                strokeWidth={2.2}
              />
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
              activeOpacity={0.82}
              onPress={() => {
                triggerHaptic('light');
                onOpenNfcCheckIn();
              }}
              hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
              style={[
                styles.walletQuickBtn,
                !isDark && styles.walletQuickBtnLight,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Abrir Check-In NFC para marcar presença"
            >
              <View style={styles.walletQuickLeft}>
                <Nfc
                  size={15}
                  color={isDark ? '#00E676' : '#008751'}
                  strokeWidth={2.2}
                />
                <Text
                  style={[
                    styles.walletQuickText,
                    !isDark && styles.walletQuickTextLight,
                  ]}
                  maxFontSizeMultiplier={1.15}
                >
                  Marcar Presença via NFC
                </Text>
              </View>
              <ChevronRight
                size={15}
                color={isDark ? '#00E676' : '#008751'}
              />
            </TouchableOpacity>
          )}
        </LiquidGlassSurface>
      )}

      {/* 2. Mini-Classificação (Top 3 + Rio Ave FC em destaque) */}
      {onOpenTabela && (
        <TouchableOpacity
          activeOpacity={0.86}
          onPress={() => {
            triggerHaptic('light');
            onOpenTabela();
          }}
          accessibilityRole="button"
          accessibilityLabel="Abrir classificação completa da Liga"
        >
        <LiquidGlassSurface
          isDark={isDark}
          variant="card"
          borderRadius={isCompact ? 18 : 20}
          style={[
            styles.card,
            isCompact && styles.cardCompact,
          ]}
        >
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionEyebrowRow}>
              <Trophy
                size={12}
                color={isDark ? COLORS.gold : '#9A7209'}
                strokeWidth={2.3}
              />
              <Text
                style={[styles.sectionEyebrow, !isDark && styles.sectionEyebrowLight]}
                allowFontScaling={false}
              >
                CLASSIFICAÇÃO · LIGA
              </Text>
            </View>
            <View style={styles.seeAllRow}>
              <Text
                style={[styles.seeAllText, !isDark && styles.seeAllTextLight]}
                allowFontScaling={false}
              >
                Ver tabela
              </Text>
              <ChevronRight
                size={14}
                color={isDark ? '#00E676' : '#008751'}
              />
            </View>
          </View>

          <View style={styles.tableWrap}>
            <View style={styles.tableHeadRow}>
              <Text style={[styles.thPos, !isDark && styles.textMutedLight]}>#</Text>
              <Text style={[styles.thTeam, !isDark && styles.textMutedLight]}>Equipa</Text>
              <Text style={[styles.thNum, !isDark && styles.textMutedLight]}>J</Text>
              <Text style={[styles.thPts, !isDark && styles.textMutedLight]}>PTS</Text>
            </View>

            {previewRows.rows.map((row, idx) => {
              const isRio =
                row.isRioAve ||
                String(row.team || '').toLowerCase().includes('rio ave');
              const showDividerBefore =
                previewRows.hasSeparator && idx === previewRows.rows.length - 1;

              return (
                <React.Fragment key={`${row.pos}-${row.team}`}>
                  {showDividerBefore && (
                    <View
                      style={[
                        styles.tableEllipsisRow,
                        !isDark && styles.tableEllipsisRowLight,
                      ]}
                    >
                      <Text style={[styles.tableEllipsisText, !isDark && styles.textMutedLight]}>
                        • • •
                      </Text>
                    </View>
                  )}
                  <View
                    style={[
                      styles.tableRow,
                      isRio && (isDark ? styles.tableRowRio : styles.tableRowRioLight),
                    ]}
                  >
                    <Text
                      style={[
                        styles.tdPos,
                        !isDark && styles.textDark,
                        isRio && (isDark ? styles.rioAccentText : styles.rioAccentTextLight),
                      ]}
                    >
                      {row.pos}
                    </Text>
                    <View style={styles.tdTeamCol}>
                      <ClubBadge
                        name={row.team}
                        logo={row.logo}
                        size="xs"
                        showContainer={false}
                      />
                      <Text
                        style={[
                          styles.tdTeamName,
                          !isDark && styles.textDark,
                          isRio && styles.tdTeamNameRio,
                        ]}
                        numberOfLines={1}
                        maxFontSizeMultiplier={1.12}
                      >
                        {row.team}
                      </Text>
                    </View>
                    <Text style={[styles.tdNum, !isDark && styles.textMutedLight]}>
                      {row.j ?? '—'}
                    </Text>
                    <Text
                      style={[
                        styles.tdPts,
                        !isDark && styles.textDark,
                        isRio && (isDark ? styles.rioAccentText : styles.rioAccentTextLight),
                      ]}
                    >
                      {row.pts ?? '—'}
                    </Text>
                  </View>
                </React.Fragment>
              );
            })}
          </View>
        </LiquidGlassSurface>
        </TouchableOpacity>
      )}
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
  memberIconBox: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: 'rgba(242, 239, 230, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(242, 239, 230, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberIconBoxCompact: {
    width: 36,
    height: 36,
    borderRadius: 11,
  },
  memberIconBoxLight: {
    backgroundColor: 'rgba(15, 31, 22, 0.05)',
    borderColor: 'rgba(15, 31, 22, 0.1)',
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
  walletQuickBtn: {
    marginTop: 12,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(242, 239, 230, 0.12)',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...Platform.select({
      web: {
        cursor: 'pointer',
      },
    }),
  },
  walletQuickBtnLight: {
    backgroundColor: 'rgba(15, 31, 22, 0.035)',
    borderColor: 'rgba(15, 31, 22, 0.1)',
  },
  walletQuickLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  walletQuickText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.chalk,
  },
  walletQuickTextLight: {
    color: '#005D35',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionEyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionEyebrow: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.0,
    color: 'rgba(242, 239, 230, 0.65)',
  },
  sectionEyebrowLight: {
    color: '#005D35',
  },
  seeAllRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  seeAllText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#00E676',
  },
  seeAllTextLight: {
    color: '#008751',
  },
  textDark: {
    color: '#0F1F16',
  },
  textMutedLight: {
    color: 'rgba(15, 31, 22, 0.6)',
  },
  tableWrap: {
    gap: 4,
  },
  tableHeadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingBottom: 4,
  },
  thPos: {
    width: 24,
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  thTeam: {
    flex: 1,
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
  },
  thNum: {
    width: 24,
    textAlign: 'center',
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  thPts: {
    width: 30,
    textAlign: 'right',
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  tableRowRio: {
    backgroundColor: 'rgba(0, 135, 81, 0.22)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.32)',
  },
  tableRowRioLight: {
    backgroundColor: 'rgba(0, 135, 81, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0, 135, 81, 0.28)',
  },
  tableEllipsisRow: {
    alignItems: 'center',
    paddingVertical: 1,
  },
  tableEllipsisRowLight: {
    opacity: 0.75,
  },
  tableEllipsisText: {
    fontSize: 10,
    color: COLORS.textMuted,
    letterSpacing: 2,
  },
  tdPos: {
    width: 24,
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.chalk,
  },
  tdTeamCol: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minWidth: 0,
  },
  tdTeamName: {
    fontSize: 12.5,
    fontWeight: '500',
    color: COLORS.chalk,
    flexShrink: 1,
  },
  tdTeamNameRio: {
    fontWeight: '700',
  },
  tdNum: {
    width: 24,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  tdPts: {
    width: 30,
    textAlign: 'right',
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.chalk,
  },
  rioAccentText: {
    color: '#00E676',
  },
  rioAccentTextLight: {
    color: '#008751',
  },
});

export default memo(HomeFeedSections);
