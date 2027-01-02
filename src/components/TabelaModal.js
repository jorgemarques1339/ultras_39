import React, { useState, useEffect, useCallback, useRef, memo } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  Animated,
} from 'react-native';
import { X, RefreshCw, WifiOff } from 'lucide-react-native';
import ClubBadge from './ClubBadge';
import SkeletonLoader from './SkeletonLoader';
import { GlassTrophyIcon } from './QuickShortcutsIcons';
import { COLORS, RETRO_FONTS, RETRO_UI } from '../theme/colors';
import { fetchLigaStandings } from '../services/matchesService';
import SwipeDownSheet from './SwipeDownSheet';
import { triggerHaptic } from '../utils/haptics';

const FALLBACK_STANDINGS = [
  { pos: 1, team: 'FC Porto', logo: 'https://a.espncdn.com/i/teamlogos/soccer/500/437.png', j: 11, v: 11, e: 0, d: 0, dg: '+22', pts: 33, zone: 'cl' },
  { pos: 2, team: 'SL Benfica', logo: 'https://a.espncdn.com/i/teamlogos/soccer/500/1929.png', j: 11, v: 9, e: 1, d: 1, dg: '+20', pts: 28, zone: 'cl' },
  { pos: 3, team: 'Sporting CP', logo: 'https://a.espncdn.com/i/teamlogos/soccer/500/2250.png', j: 11, v: 7, e: 3, d: 1, dg: '+13', pts: 24, zone: 'el' },
  { pos: 4, team: 'Santa Clara', logo: 'https://a.espncdn.com/i/teamlogos/soccer/500/12215.png', j: 11, v: 6, e: 3, d: 2, dg: '+8', pts: 21, zone: 'conf' },
  { pos: 5, team: 'FC Arouca', logo: 'https://a.espncdn.com/i/teamlogos/soccer/500/15784.png', j: 11, v: 6, e: 2, d: 3, dg: '+5', pts: 20 },
  { pos: 6, team: 'Académico de Viseu', logo: 'https://a.espncdn.com/i/teamlogos/soccer/500/21607.png', j: 11, v: 6, e: 2, d: 3, dg: '+2', pts: 20 },
  { pos: 7, team: 'Gil Vicente', logo: 'https://a.espncdn.com/i/teamlogos/soccer/500/3699.png', j: 11, v: 5, e: 3, d: 3, dg: '+2', pts: 18 },
  { pos: 8, team: 'SC Braga', logo: 'https://a.espncdn.com/i/teamlogos/soccer/500/2994.png', j: 11, v: 5, e: 2, d: 4, dg: '+2', pts: 17 },
  { pos: 9, team: 'Moreirense FC', logo: 'https://a.espncdn.com/i/teamlogos/soccer/500/3696.png', j: 11, v: 4, e: 2, d: 5, dg: '-5', pts: 14 },
  { pos: 10, team: 'FC Famalicão', logo: 'https://a.espncdn.com/i/teamlogos/soccer/500/12698.png', j: 11, v: 3, e: 4, d: 4, dg: '+1', pts: 13 },
  { pos: 11, team: 'FC Alverca', logo: 'https://a.espncdn.com/i/teamlogos/soccer/500/21613.png', j: 11, v: 3, e: 3, d: 5, dg: '-1', pts: 12 },
  { pos: 12, team: 'Estrela da Amadora', logo: 'https://a.espncdn.com/i/teamlogos/soccer/500/21610.png', j: 11, v: 2, e: 4, d: 5, dg: '-5', pts: 10 },
  { pos: 13, team: 'CD Nacional', logo: 'https://a.espncdn.com/i/teamlogos/soccer/500/3472.png', j: 11, v: 3, e: 1, d: 7, dg: '-8', pts: 10 },
  { pos: 14, team: 'Vitória de Guimarães', logo: 'https://a.espncdn.com/i/teamlogos/soccer/500/5309.png', j: 11, v: 2, e: 3, d: 6, dg: '-1', pts: 9 },
  { pos: 15, team: 'Marítimo', logo: 'https://a.espncdn.com/i/teamlogos/soccer/500/552.png', j: 10, v: 2, e: 2, d: 6, dg: '-12', pts: 8 },
  { pos: 16, team: 'Casa Pia AC', logo: 'https://a.espncdn.com/i/teamlogos/soccer/500/21581.png', j: 11, v: 2, e: 2, d: 7, dg: '-14', pts: 8, zone: 'playoff' },
  { pos: 17, team: 'Rio Ave FC', logo: 'https://a.espncdn.com/i/teamlogos/soccer/500/3822.png', j: 11, v: 2, e: 1, d: 8, dg: '-15', pts: 7, zone: 'rel', isRioAve: true },
  { pos: 18, team: 'Estoril Praia', logo: 'https://a.espncdn.com/i/teamlogos/soccer/500/12216.png', j: 10, v: 0, e: 2, d: 8, dg: '-14', pts: 2, zone: 'rel' },
];

function TabelaModal({ visible, onClose, isDark = true }) {
  const [standings, setStandings] = useState(FALLBACK_STANDINGS);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState(false);
  const spinAnim = useRef(new Animated.Value(0)).current;
  const spinLoopRef = useRef(null);
  const isMountedRef = useRef(true);
  const lastFetchedRef = useRef(0);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      spinLoopRef.current?.stop();
    };
  }, []);

  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const loadStandings = useCallback(async (force = false) => {
    if (!force && lastFetchedRef.current > 0 && Date.now() - lastFetchedRef.current < 60000) {
      return;
    }
    if (force) triggerHaptic('light');
    setIsLoading(true);
    setFetchError(false);
    spinLoopRef.current?.stop();
    spinLoopRef.current = Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: Platform.OS !== 'web',
      })
    );
    spinLoopRef.current.start();

    try {
      const data = await fetchLigaStandings(force);
      if (!isMountedRef.current) return;
      if (Array.isArray(data) && data.length > 0) {
        setStandings(data);
        lastFetchedRef.current = Date.now();
      }
    } catch (_) {
      if (isMountedRef.current) {
        setFetchError(true);
      }
    } finally {
      if (isMountedRef.current) {
        setIsLoading(false);
      }
      spinLoopRef.current?.stop();
      spinAnim.setValue(0);
    }
  }, [spinAnim]);

  useEffect(() => {
    if (visible) {
      loadStandings(false);
    }
  }, [visible, loadStandings]);

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />
        <SwipeDownSheet onDismiss={onClose} isDark={isDark} showHandle={false} style={[styles.card, !isDark && styles.cardLight]}>
          <View style={[styles.header, !isDark && styles.headerLight]}>
            <View style={[styles.grabberPill, !isDark && styles.grabberPillLight]} />
            <View style={styles.headerTopRow}>
              <View style={styles.headerLeft}>
                <View style={styles.headerIconBox}>
                  <GlassTrophyIcon size={26} isDark={isDark} />
                </View>
                <View>
                  <Text style={[styles.title, !isDark && styles.textDark]} maxFontSizeMultiplier={1.25}>
                    Tabela Classificativa
                  </Text>
                  <Text style={[styles.subtitle, !isDark && styles.subtitleLight]} maxFontSizeMultiplier={1.2}>
                    Liga Portugal Betclic · 2026/2027
                  </Text>
                </View>
              </View>
              <View style={styles.headerRightActions}>
                <TouchableOpacity
                  onPress={() => loadStandings(true)}
                  style={[styles.refreshBtn, !isDark && styles.refreshBtnLight]}
                  activeOpacity={0.7}
                  disabled={isLoading}
                  accessibilityRole="button"
                  accessibilityLabel="Atualizar classificação"
                >
                  <Animated.View style={[styles.spinIconWrap, { transform: [{ rotate: spin }] }]}>
                    <RefreshCw size={14} color={isDark ? '#10B981' : '#008751'} />
                  </Animated.View>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.closeBtn, !isDark && styles.closeBtnLight]}
                  onPress={onClose}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  accessibilityRole="button"
                  accessibilityLabel="Fechar tabela"
                >
                  <X size={18} color={isDark ? '#F2EFE6' : '#0F1F16'} />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {fetchError && (
            <View style={styles.offlineNotice}>
              <WifiOff size={13} color="#FFB74D" />
              <Text style={styles.offlineNoticeText}>
                A exibir classificação guardada em cache.
              </Text>
              <TouchableOpacity onPress={() => loadStandings(true)} activeOpacity={0.7}>
                <Text style={styles.offlineRetryText}>Tentar de novo</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Cabeçalho da Tabela */}
          <View style={[styles.tableHeaderRow, !isDark && styles.tableHeaderRowLight]}>
            <Text style={[styles.colPos, styles.thText, !isDark && styles.textMutedDark]}>#</Text>
            <Text style={[styles.colTeam, styles.thText, !isDark && styles.textMutedDark]}>CLUBE</Text>
            <Text style={[styles.colStat, styles.thText, !isDark && styles.textMutedDark]}>J</Text>
            <Text style={[styles.colStat, styles.thText, !isDark && styles.textMutedDark]}>V</Text>
            <Text style={[styles.colStat, styles.thText, !isDark && styles.textMutedDark]}>E</Text>
            <Text style={[styles.colStat, styles.thText, !isDark && styles.textMutedDark]}>D</Text>
            <Text style={[styles.colStat, styles.thText, !isDark && styles.textMutedDark]}>DG</Text>
            <Text style={[styles.colPts, styles.thText, !isDark && styles.textMutedDark]}>PTS</Text>
          </View>

          <ScrollView
            style={styles.body}
            showsVerticalScrollIndicator={false}
            removeClippedSubviews={Platform.OS !== 'web'}
            bounces
            overScrollMode="always"
          >
            {isLoading && lastFetchedRef.current === 0 ? (
              <View style={{ padding: 14 }}>
                <SkeletonLoader isDark={isDark} variant="table" count={10} />
              </View>
            ) : (
            standings.map((row) => {
              const zoneColor =
                row.zone === 'cl'
                  ? '#00E676'
                  : row.zone === 'el'
                    ? '#38BDF8'
                    : row.zone === 'conf'
                      ? '#F59E0B'
                      : row.zone === 'playoff'
                        ? '#FB923C'
                        : row.zone === 'rel'
                          ? '#EF4444'
                          : 'transparent';

              return (
                <View
                  key={`${row.pos}-${row.team}`}
                  style={[
                    styles.tableRow,
                    !isDark && styles.tableRowLight,
                    row.isRioAve && (isDark ? styles.rioAveRowDark : styles.rioAveRowLight),
                  ]}
                >
                  <View style={[styles.zoneBar, { backgroundColor: zoneColor }]} />
                  <Text
                    style={[
                      styles.colPos,
                      styles.posCellText,
                      !isDark && styles.textDark,
                      row.isRioAve && (isDark ? styles.rioAveHighlightText : styles.rioAveNameLight),
                    ]}
                  >
                    {row.pos}
                  </Text>
                  <View style={styles.colTeamCell}>
                    <ClubBadge name={row.team} logo={row.logo} size="xs" isDark={isDark} />
                    <Text
                      style={[
                        styles.teamNameText,
                        !isDark && styles.textDark,
                        row.isRioAve && (isDark ? styles.rioAveNameDark : styles.rioAveNameLight),
                      ]}
                      numberOfLines={1}
                    >
                      {row.team}
                    </Text>
                  </View>
                  <Text style={[styles.colStat, styles.statCellText, !isDark && styles.textMutedDark]}>
                    {row.j}
                  </Text>
                  <Text style={[styles.colStat, styles.statCellText, !isDark && styles.textMutedDark]}>
                    {row.v}
                  </Text>
                  <Text style={[styles.colStat, styles.statCellText, !isDark && styles.textMutedDark]}>
                    {row.e ?? 0}
                  </Text>
                  <Text style={[styles.colStat, styles.statCellText, !isDark && styles.textMutedDark]}>
                    {row.d ?? 0}
                  </Text>
                  <Text style={[styles.colStat, styles.statCellText, !isDark && styles.textMutedDark]}>
                    {row.dg}
                  </Text>
                  <Text
                    style={[
                      styles.colPts,
                      styles.ptsCellText,
                      !isDark && styles.textDark,
                      row.isRioAve && (isDark ? styles.rioAveNameDark : styles.rioAveNameLight),
                    ]}
                  >
                    {row.pts}
                  </Text>
                </View>
              );
            })
            )}
          </ScrollView>

          <View style={[styles.footer, !isDark && styles.footerLight]}>
            <View style={styles.legendRow}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#00E676' }]} />
                <Text style={[styles.legendText, !isDark && styles.textMutedDark]}>UCL</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#38BDF8' }]} />
                <Text style={[styles.legendText, !isDark && styles.textMutedDark]}>UEL</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#EF4444' }]} />
                <Text style={[styles.legendText, !isDark && styles.textMutedDark]}>Descida</Text>
              </View>
            </View>
          </View>
        </SwipeDownSheet>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  card: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#090D0B',
    borderWidth: 0,
    overflow: 'hidden',
  },
  cardLight: {
    backgroundColor: '#F4F9F6',
  },
  header: {
    paddingHorizontal: 18,
    paddingTop: Platform.OS === 'ios' ? 54 : 16,
    ...Platform.select({
      web: {
        paddingTop: 'max(16px, calc(env(safe-area-inset-top, 0px) + 10px))',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
      },
    }),
    paddingBottom: 14,
    backgroundColor: 'rgba(9, 13, 11, 0.88)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(16, 185, 129, 0.22)',
  },
  headerLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderBottomColor: 'rgba(16, 185, 129, 0.2)',
  },
  grabberPill: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    alignSelf: 'center',
    marginBottom: 10,
  },
  grabberPillLight: {
    backgroundColor: 'rgba(15, 31, 22, 0.18)',
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  headerIconBox: {
    width: 40,
    height: 40,
    borderRadius: 0,
    backgroundColor: 'transparent',
    borderWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIconBoxLight: {
    backgroundColor: 'transparent',
    borderWidth: 0,
  },
  title: {
    fontFamily: RETRO_FONTS.display,
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '400',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  subtitle: {
    fontFamily: RETRO_FONTS.mono,
    color: '#10B981',
    fontSize: 10,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    marginTop: 1,
  },
  subtitleLight: {
    color: '#008751',
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  spinIconWrap: {
    width: 14,
    height: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  refreshBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(18, 28, 23, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  refreshBtnLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderColor: 'rgba(15, 31, 22, 0.14)',
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(18, 28, 23, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderColor: 'rgba(15, 31, 22, 0.14)',
  },
  offlineNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 7,
    backgroundColor: 'rgba(255, 183, 77, 0.1)',
  },
  offlineNoticeText: {
    flex: 1,
    color: '#FFB74D',
    fontSize: 11,
    fontWeight: '600',
  },
  offlineRetryText: {
    color: '#00E676',
    fontSize: 11,
    fontWeight: '800',
  },
  tableHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#0B110D',
    borderBottomWidth: 1.5,
    borderBottomColor: 'rgba(0, 230, 118, 0.25)',
  },
  tableHeaderRowLight: {
    backgroundColor: '#F3F8F5',
    borderBottomColor: 'rgba(0, 135, 81, 0.2)',
  },
  thText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#B8C8BF',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  body: {
    flexGrow: 1,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 14,
    paddingLeft: 10,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.04)',
    position: 'relative',
  },
  tableRowLight: {
    borderBottomColor: 'rgba(0, 135, 81, 0.08)',
  },
  rioAveRowDark: {
    backgroundColor: 'rgba(0, 135, 81, 0.22)',
  },
  rioAveRowLight: {
    backgroundColor: 'rgba(0, 135, 81, 0.12)',
  },
  zoneBar: {
    width: 3,
    height: 18,
    borderRadius: 2,
    marginRight: 5,
  },
  colPos: {
    width: 24,
    textAlign: 'center',
  },
  colTeam: {
    flex: 1,
    paddingLeft: 6,
  },
  colTeamCell: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 6,
    paddingRight: 4,
  },
  colStat: {
    width: 28,
    textAlign: 'center',
  },
  colPts: {
    width: 34,
    textAlign: 'right',
  },
  posCellText: {
    color: '#C7D8CE',
    fontSize: 12,
    fontWeight: '700',
  },
  teamNameText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '600',
    flex: 1,
  },
  statCellText: {
    color: '#8FA89B',
    fontSize: 11.5,
    fontWeight: '600',
  },
  ptsCellText: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 15,
    fontWeight: '400',
    letterSpacing: 0.4,
  },
  rioAveHighlightText: {
    color: '#00E676',
    fontWeight: '900',
  },
  rioAveNameDark: {
    color: '#00E676',
    fontWeight: '800',
  },
  rioAveNameLight: {
    color: '#008751',
    fontWeight: '800',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
  },
  footerLight: {
    borderTopColor: 'rgba(0, 135, 81, 0.12)',
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  legendText: {
    color: '#8FA89B',
    fontSize: 10.5,
    fontWeight: '700',
  },
  doneBtn: {
    ...RETRO_UI.btnPrimary,
    paddingVertical: 8,
    paddingHorizontal: 18,
  },
  doneBtnText: {
    ...RETRO_UI.btnPrimaryText,
    fontSize: 11.5,
  },
  textDark: {
    color: '#0E1712',
  },
  textMutedDark: {
    color: '#556A5E',
  },
});

export default memo(TabelaModal);
