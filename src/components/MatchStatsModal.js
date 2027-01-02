import React, { useState, useEffect, useCallback, useRef, useMemo, memo } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Animated,
  Easing,
  Platform,
  Linking,
  useWindowDimensions,
} from 'react-native';
import Svg, { Rect, Circle, Line, Path } from 'react-native-svg';
import {
  X,
  BarChart3,
  PlayCircle,
  RefreshCw,
  Activity,
  Users,
  ChevronDown,
  ChevronUp,
} from 'lucide-react-native';
import SwipeDownSheet from './SwipeDownSheet';
import StaggerItem from './StaggerItem';
import SkeletonLoader from './SkeletonLoader';
import { MOTION, enterConfig } from '../theme/motion';
import { fetchMatchStats, fetchMatchHighlightVideo } from '../services/matchesService';
import { triggerHaptic } from '../utils/haptics';
import { RETRO_FONTS, RETRO_UI } from '../theme/colors';

const NativeWebView = Platform.OS !== 'web' ? require('react-native-webview').WebView : null;

/**
 * Classifica a posição do jogador em linha tática (gk | def | mid | fwd)
 * e ordena esquerda -> centro -> direita para posicionar no campo 9:16.
 */
function classifyLine(posRaw) {
  const p = String(posRaw || '').toUpperCase();
  if (p === 'G' || p === 'GK' || p === 'GR') return 'gk';
  if (/^(D|LB|RB|CB|CD|LWB|RWB|SW)/.test(p) || p.includes('DEF')) return 'def';
  if (/^(F|ST|CF|LW|RW|SS|LF|RF)/.test(p) || p.includes('AVA')) return 'fwd';
  return 'mid';
}

function sideOrderScore(posRaw) {
  const p = String(posRaw || '').toUpperCase();
  if (p.includes('L')) return 0;
  if (p.includes('R')) return 2;
  return 1;
}

function layoutStartersOnPitch(players = []) {
  const starters = players.filter((p) => p.starter).slice(0, 11);
  const lines = { gk: [], def: [], mid: [], fwd: [] };
  starters.forEach((pl) => {
    lines[classifyLine(pl.pos)].push(pl);
  });

  const yMap = { gk: 87, def: 67, mid: 44, fwd: 20 };
  const positioned = [];

  Object.keys(lines).forEach((lineKey) => {
    const group = lines[lineKey].sort((a, b) => sideOrderScore(a.pos) - sideOrderScore(b.pos));
    const count = group.length;
    group.forEach((pl, idx) => {
      const xPct = count === 1 ? 50 : 16 + (idx * 68) / (count - 1);
      positioned.push({
        ...pl,
        xPct,
        yPct: yMap[lineKey],
      });
    });
  });

  return positioned;
}

function MatchStatsModal({ visible, match, onClose, isDark = true }) {
  const { width: winWidth, height: winHeight } = useWindowDimensions();
  const isSmallPhone = winWidth < 380;
  const pitchMaxWidth = Math.min(winWidth - 64, Math.round(winHeight * 0.54 * (9 / 16)), 330);

  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [showPlayer, setShowPlayer] = useState(false);
  const [videoLoading, setVideoLoading] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [playerStatsExpanded, setPlayerStatsExpanded] = useState(false);
  const [playerStatsSide, setPlayerStatsSide] = useState('home');
  const [selectedPitchPlayer, setSelectedPitchPlayer] = useState(null);

  const revealAnim = useRef(new Animated.Value(0)).current;
  const pitchAnim = useRef(new Animated.Value(0)).current;

  const homeName = match?.homeTeam?.name || 'Casa';
  const awayName = match?.awayTeam?.name || 'Fora';
  const isHomeRioAve = homeName.toLowerCase().includes('rio ave');
  const isAwayRioAve = awayName.toLowerCase().includes('rio ave');

  const runStatsEntrance = useCallback(() => {
    revealAnim.setValue(0);
    Animated.timing(revealAnim, {
      toValue: 1,
      duration: MOTION.slow,
      easing: MOTION.easeEnter,
      useNativeDriver: false,
    }).start();
  }, [revealAnim]);

  const loadStats = useCallback(
    async (force = false) => {
      if (!match?.id) return;
      setLoading(true);
      try {
        const res = await fetchMatchStats(match.id, {
          homeName,
          awayName,
          force,
        });
        setStats(res);
        if (res?.ok) {
          runStatsEntrance();
        }
      } finally {
        setLoading(false);
      }
    },
    [match?.id, homeName, awayName, runStatsEntrance]
  );

  useEffect(() => {
    if (visible && match?.id) {
      setShowPlayer(false);
      setVideoError(false);
      setPlayerStatsExpanded(false);
      setSelectedPitchPlayer(null);
      setPlayerStatsSide(isAwayRioAve && !isHomeRioAve ? 'away' : 'home');
      loadStats(false);
    }
  }, [visible, match?.id, isHomeRioAve, isAwayRioAve, loadStats]);

  useEffect(() => {
    if (!playerStatsExpanded) {
      pitchAnim.setValue(0);
      return;
    }
    pitchAnim.setValue(0);
    Animated.timing(pitchAnim, enterConfig(1, MOTION.move)).start();
  }, [playerStatsExpanded, playerStatsSide, pitchAnim]);

  const currentTeamPlayers = useMemo(
    () => stats?.playerStats?.[playerStatsSide] || [],
    [stats?.playerStats, playerStatsSide]
  );

  const pitchStarters = useMemo(
    () => layoutStartersOnPitch(currentTeamPlayers),
    [currentTeamPlayers]
  );

  const substitutes = useMemo(
    () => currentTeamPlayers.filter((p) => !p.starter),
    [currentTeamPlayers]
  );

  if (!visible || !match) return null;

  const handleOpenHighlights = async () => {
    triggerHaptic('medium');
    setVideoError(false);
    if (stats?.embedUrl) {
      setShowPlayer(true);
      return;
    }
    setVideoLoading(true);
    try {
      const hl = await fetchMatchHighlightVideo(homeName, awayName);
      if (hl?.embedUrl) {
        setStats((prev) => ({
          ...(prev || {}),
          embedUrl: hl.embedUrl,
          highlightsUrl: hl.watchUrl || prev?.highlightsUrl,
        }));
        setShowPlayer(true);
      } else if (hl?.watchUrl || stats?.highlightsUrl) {
        const target = hl?.watchUrl || stats?.highlightsUrl;
        if (Platform.OS === 'web' && typeof window !== 'undefined') {
          window.open(target, '_blank', 'noopener,noreferrer');
        } else {
          Linking.openURL(target).catch(() => {});
        }
      } else {
        setVideoError(true);
      }
    } finally {
      setVideoLoading(false);
    }
  };

  const homeBarColor = isHomeRioAve ? '#00E676' : '#38BDF8';
  const awayBarColor = isAwayRioAve ? '#00E676' : '#F59E0B';
  const isSelectedRioAve =
    (playerStatsSide === 'home' && isHomeRioAve) ||
    (playerStatsSide === 'away' && isAwayRioAve);
  const pitchNodeColor = isSelectedRioAve ? '#008751' : '#1E293B';
  const pitchNodeBorder = isSelectedRioAve ? '#00E676' : '#38BDF8';

  const cardTranslateY = revealAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [14, 0],
  });

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.backdrop, !isDark && styles.backdropLight]}>
        <SwipeDownSheet
          onDismiss={onClose}
          isDark={isDark}
          showHandle={false}
          disableSwipeUp
          style={[styles.sheet, isDark ? styles.sheetDark : styles.sheetLight]}
        >
          {/* Brilho radial esmeralda subtil no topo */}
          <View
            pointerEvents="none"
            style={[styles.topRadialGlow, !isDark && styles.topRadialGlowLight]}
          />

          {/* Cabeçalho Estilo Apple Liquid Glass igual a Eventos / Galeria */}
          <View style={[styles.glassHeader, !isDark && styles.glassHeaderLight]}>
            <View style={[styles.grabberPill, !isDark && styles.grabberPillLight]} />
            <View style={styles.headerTopRow}>
              <View style={styles.headerTitleGroup}>
                <View style={[styles.appleIconPill, !isDark && styles.appleIconPillLight]}>
                  <BarChart3 size={18} color={isDark ? '#34D399' : '#00874E'} strokeWidth={2.2} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.eyebrow, !isDark && styles.eyebrowLight]} numberOfLines={1}>
                    {match.competition || 'LIGA PORTUGAL BETCLIC'} · {match.dateShort}
                  </Text>
                  <Text
                    style={[
                      styles.largeTitle,
                      isSmallPhone && styles.largeTitleSmall,
                      !isDark && styles.largeTitleLight,
                    ]}
                    numberOfLines={1}
                  >
                    Estatísticas
                  </Text>
                </View>
              </View>

              <View style={styles.headerRight}>
                <TouchableOpacity
                  onPress={() => {
                    triggerHaptic('light');
                    loadStats(true);
                  }}
                  style={[styles.closeGlassBtn, !isDark && styles.closeGlassBtnLight]}
                  disabled={loading}
                  accessibilityLabel="Atualizar estatísticas"
                >
                  <RefreshCw size={16} color={isDark ? '#34D399' : '#00874E'} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={onClose}
                  style={[styles.closeGlassBtn, !isDark && styles.closeGlassBtnLight]}
                  accessibilityLabel="Fechar estatísticas"
                >
                  <X size={18} color={isDark ? '#E2E8F0' : '#0F1F16'} />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <ScrollView
            style={styles.body}
            contentContainerStyle={[styles.bodyContent, isSmallPhone && styles.bodyContentSmall]}
            showsVerticalScrollIndicator={false}
            removeClippedSubviews={Platform.OS !== 'web'}
            bounces
            overScrollMode="always"
          >
            {loading ? (
              <View style={{ paddingVertical: 6 }}>
                <SkeletonLoader isDark={isDark} variant="list" count={3} />
              </View>
            ) : stats?.ok ? (
              <Animated.View
                style={{
                  gap: 14,
                  opacity: revealAnim,
                  transform: [{ translateY: cardTranslateY }],
                }}
              >
                {/* 1. Momentum de Ataque (Animado) */}
                <StaggerItem index={0} step={65} offsetY={10} duration={300}>
                <View style={[styles.sectionCard, !isDark && styles.sectionCardLight]}>
                  <View style={styles.sectionHeader}>
                    <Activity size={15} color={isDark ? '#34D399' : '#008751'} />
                    <Text style={[styles.sectionTitle, !isDark && styles.textDark]}>
                      Momentum de Ataque
                    </Text>
                  </View>

                  <View style={styles.momentumLegendRow}>
                    <View style={styles.legendItem}>
                      <View style={[styles.legendDot, { backgroundColor: homeBarColor }]} />
                      <Text style={[styles.legendText, !isDark && styles.textMutedDark]} numberOfLines={1}>
                        {homeName}
                      </Text>
                    </View>
                    <View style={styles.legendItem}>
                      <View style={[styles.legendDot, { backgroundColor: awayBarColor }]} />
                      <Text style={[styles.legendText, !isDark && styles.textMutedDark]} numberOfLines={1}>
                        {awayName}
                      </Text>
                    </View>
                  </View>

                  <View style={[styles.momentumChartWrap, !isDark && styles.momentumChartWrapLight]}>
                    <View style={styles.momentumHalfTop}>
                      {(stats.momentum || []).map((val, i) => {
                        const targetPct = val > 0 ? Math.max(12, Math.min(100, (val / 10) * 100)) : 0;
                        const animH = revealAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: ['0%', `${targetPct}%`],
                        });
                        return (
                          <View key={`top-${i}`} style={styles.momentumCol}>
                            {targetPct > 0 && (
                              <Animated.View
                                style={[
                                  styles.momentumBarTop,
                                  { height: animH, backgroundColor: homeBarColor },
                                ]}
                              />
                            )}
                          </View>
                        );
                      })}
                    </View>

                    <View style={[styles.momentumMidLine, !isDark && styles.momentumMidLineLight]} />

                    <View style={styles.momentumHalfBottom}>
                      {(stats.momentum || []).map((val, i) => {
                        const targetPct = val < 0 ? Math.max(12, Math.min(100, (Math.abs(val) / 10) * 100)) : 0;
                        const animH = revealAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: ['0%', `${targetPct}%`],
                        });
                        return (
                          <View key={`bot-${i}`} style={styles.momentumColBottom}>
                            {targetPct > 0 && (
                              <Animated.View
                                style={[
                                  styles.momentumBarBottom,
                                  { height: animH, backgroundColor: awayBarColor },
                                ]}
                              />
                            )}
                          </View>
                        );
                      })}
                    </View>

                    <View style={styles.momentumTimeAxis}>
                      <Text style={[styles.axisText, !isDark && styles.textMutedDark]}>0'</Text>
                      <Text style={[styles.axisText, !isDark && styles.textMutedDark]}>45'</Text>
                      <Text style={[styles.axisText, !isDark && styles.textMutedDark]}>90'</Text>
                    </View>
                  </View>
                </View>
                </StaggerItem>

                {/* 2. Estatísticas da Partida (Barras Animadas) */}
                <StaggerItem index={1} step={65} offsetY={10} duration={300}>
                <View style={[styles.sectionCard, !isDark && styles.sectionCardLight]}>
                  <View style={styles.sectionHeader}>
                    <BarChart3 size={15} color={isDark ? '#34D399' : '#008751'} />
                    <Text style={[styles.sectionTitle, !isDark && styles.textDark]}>
                      Estatísticas da Partida
                    </Text>
                  </View>

                  <View style={styles.statsList}>
                    {(stats.rows || []).map((row) => {
                      const total = row.homeVal + row.awayVal;
                      const homePct = total > 0 ? (row.homeVal / total) * 100 : 50;
                      const awayPct = total > 0 ? (row.awayVal / total) * 100 : 50;
                      const animLeft = revealAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: ['0%', `${homePct}%`],
                      });
                      const animRight = revealAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: ['0%', `${awayPct}%`],
                      });
                      return (
                        <View key={row.id} style={styles.statItem}>
                          <View style={styles.statValuesRow}>
                            <Text
                              style={[styles.statValText, isSmallPhone && styles.statValTextSmall, !isDark && styles.textDark]}
                              numberOfLines={1}
                            >
                              {row.homeDisplay}
                            </Text>
                            <Text
                              style={[styles.statNameText, isSmallPhone && styles.statNameTextSmall, !isDark && styles.textMutedDark]}
                              numberOfLines={1}
                            >
                              {row.label}
                            </Text>
                            <Text
                              style={[styles.statValText, styles.statValRight, isSmallPhone && styles.statValTextSmall, !isDark && styles.textDark]}
                              numberOfLines={1}
                            >
                              {row.awayDisplay}
                            </Text>
                          </View>
                          <View style={[styles.splitBarTrack, !isDark && styles.splitBarTrackLight]}>
                            <Animated.View
                              style={[
                                styles.splitBarLeft,
                                { width: animLeft, backgroundColor: homeBarColor },
                              ]}
                            />
                            <Animated.View
                              style={[
                                styles.splitBarRight,
                                { width: animRight, backgroundColor: awayBarColor },
                              ]}
                            />
                          </View>
                        </View>
                      );
                    })}
                  </View>
                </View>
                </StaggerItem>

                {/* 3. Estatísticas Jogador (Campo 9:16 Tático + Dados) */}
                {(stats?.playerStats?.home?.length > 0 || stats?.playerStats?.away?.length > 0) && (
                  <StaggerItem index={2} step={65} offsetY={10} duration={300}>
                  <View style={[styles.sectionCard, !isDark && styles.sectionCardLight]}>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => {
                        triggerHaptic('light');
                        setPlayerStatsExpanded((prev) => !prev);
                      }}
                      style={styles.accordionHeader}
                      accessibilityRole="button"
                      accessibilityLabel="Expandir ou recolher Estatísticas Jogador"
                    >
                      <View style={styles.sectionHeader}>
                        <Users size={15} color={isDark ? '#34D399' : '#008751'} />
                        <Text style={[styles.sectionTitle, !isDark && styles.textDark]}>
                          Estatísticas Jogadores
                        </Text>
                      </View>
                      {playerStatsExpanded ? (
                        <ChevronUp size={18} color={isDark ? '#9EB3A7' : '#475569'} />
                      ) : (
                        <ChevronDown size={18} color={isDark ? '#9EB3A7' : '#475569'} />
                      )}
                    </TouchableOpacity>

                    {playerStatsExpanded && (
                      <View style={styles.playerStatsBody}>
                        {/* Seletor de Equipa */}
                        <View style={styles.teamToggleRow}>
                          <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={() => {
                              triggerHaptic('light');
                              setPlayerStatsSide('home');
                              setSelectedPitchPlayer(null);
                            }}
                            style={[
                              styles.teamTogglePill,
                              !isDark && styles.teamTogglePillLight,
                              playerStatsSide === 'home' && styles.teamTogglePillActive,
                            ]}
                          >
                            <Text
                              style={[
                                styles.teamToggleText,
                                !isDark && styles.textMutedDark,
                                playerStatsSide === 'home' && styles.teamToggleTextActive,
                              ]}
                              numberOfLines={1}
                            >
                              {homeName}
                            </Text>
                          </TouchableOpacity>

                          <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={() => {
                              triggerHaptic('light');
                              setPlayerStatsSide('away');
                              setSelectedPitchPlayer(null);
                            }}
                            style={[
                              styles.teamTogglePill,
                              !isDark && styles.teamTogglePillLight,
                              playerStatsSide === 'away' && styles.teamTogglePillActive,
                            ]}
                          >
                            <Text
                              style={[
                                styles.teamToggleText,
                                !isDark && styles.textMutedDark,
                                playerStatsSide === 'away' && styles.teamToggleTextActive,
                              ]}
                              numberOfLines={1}
                            >
                              {awayName}
                            </Text>
                          </TouchableOpacity>
                        </View>

                        {/* Campo de Futebol 9:16 */}
                        <View style={[styles.pitchWrap, { maxWidth: pitchMaxWidth, alignSelf: 'center' }]}>
                          <Svg
                            width="100%"
                            height="100%"
                            viewBox="0 0 270 480"
                            preserveAspectRatio="none"
                            style={StyleSheet.absoluteFill}
                          >
                            {/* Faixas de relva alternadas */}
                            <Rect x="0" y="0" width="270" height="480" fill="#0B3B22" />
                            <Rect x="0" y="48" width="270" height="48" fill="#0D4327" />
                            <Rect x="0" y="144" width="270" height="48" fill="#0D4327" />
                            <Rect x="0" y="240" width="270" height="48" fill="#0D4327" />
                            <Rect x="0" y="336" width="270" height="48" fill="#0D4327" />
                            <Rect x="0" y="432" width="270" height="48" fill="#0D4327" />

                            {/* Linhas do campo */}
                            <Rect
                              x="10"
                              y="10"
                              width="250"
                              height="460"
                              rx="6"
                              fill="none"
                              stroke="rgba(255,255,255,0.42)"
                              strokeWidth="1.8"
                            />
                            <Line
                              x1="10"
                              y1="240"
                              x2="260"
                              y2="240"
                              stroke="rgba(255,255,255,0.38)"
                              strokeWidth="1.6"
                            />
                            <Circle
                              cx="135"
                              cy="240"
                              r="34"
                              fill="none"
                              stroke="rgba(255,255,255,0.38)"
                              strokeWidth="1.6"
                            />
                            <Circle cx="135" cy="240" r="2.8" fill="rgba(255,255,255,0.55)" />

                            {/* Área superior (Ataque) */}
                            <Rect
                              x="62"
                              y="10"
                              width="146"
                              height="66"
                              fill="none"
                              stroke="rgba(255,255,255,0.38)"
                              strokeWidth="1.6"
                            />
                            <Rect
                              x="98"
                              y="10"
                              width="74"
                              height="24"
                              fill="none"
                              stroke="rgba(255,255,255,0.35)"
                              strokeWidth="1.4"
                            />
                            <Path
                              d="M 105 76 A 32 22 0 0 0 165 76"
                              fill="none"
                              stroke="rgba(255,255,255,0.35)"
                              strokeWidth="1.4"
                            />

                            {/* Área inferior (Guarda-Redes) */}
                            <Rect
                              x="62"
                              y="404"
                              width="146"
                              height="66"
                              fill="none"
                              stroke="rgba(255,255,255,0.38)"
                              strokeWidth="1.6"
                            />
                            <Rect
                              x="98"
                              y="446"
                              width="74"
                              height="24"
                              fill="none"
                              stroke="rgba(255,255,255,0.35)"
                              strokeWidth="1.4"
                            />
                            <Path
                              d="M 105 404 A 32 22 0 0 1 165 404"
                              fill="none"
                              stroke="rgba(255,255,255,0.35)"
                              strokeWidth="1.4"
                            />
                          </Svg>

                          {/* Jogadores Titulares no Campo (apenas bolinhas) */}
                          {pitchStarters.map((pl) => {
                            const isSel = selectedPitchPlayer?.id === pl.id;

                            return (
                              <Animated.View
                                key={pl.id}
                                style={[
                                  styles.pitchPlayerNode,
                                  {
                                    left: `${pl.xPct}%`,
                                    top: `${pl.yPct}%`,
                                    transform: [{ scale: pitchAnim }],
                                  },
                                ]}
                              >
                                <TouchableOpacity
                                  activeOpacity={0.85}
                                  onPress={() => {
                                    triggerHaptic('light');
                                    setSelectedPitchPlayer(pl);
                                  }}
                                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                                  style={styles.pitchNodeTouch}
                                  accessibilityRole="button"
                                  accessibilityLabel={`Jogador ${pl.name}, camisola ${pl.jersey}`}
                                >
                                  <View
                                    style={[
                                      styles.pitchJerseyCircle,
                                      { backgroundColor: pitchNodeColor, borderColor: pitchNodeBorder },
                                      isSel && styles.pitchJerseySelected,
                                    ]}
                                  >
                                    <Text style={styles.pitchJerseyNum}>{pl.jersey}</Text>

                                    {pl.goals > 0 && (
                                      <View style={styles.nodeGoalBadge}>
                                        <Text style={styles.nodeBadgeTxt}>⚽{pl.goals}</Text>
                                      </View>
                                    )}
                                    {pl.assists > 0 && (
                                      <View style={styles.nodeAssistBadge}>
                                        <Text style={styles.nodeBadgeTxt}>A{pl.assists}</Text>
                                      </View>
                                    )}
                                    {(pl.yellowCards > 0 || pl.redCards > 0) && (
                                      <View
                                        style={[
                                          styles.nodeCardMini,
                                          { backgroundColor: pl.redCards > 0 ? '#EF4444' : '#FACC15' },
                                        ]}
                                      />
                                    )}
                                  </View>
                                </TouchableOpacity>
                              </Animated.View>
                            );
                          })}
                        </View>

                        {/* Ficha rápida do jogador selecionado */}
                        {selectedPitchPlayer ? (
                          <View style={[styles.selectedPlayerCard, !isDark && styles.selectedPlayerCardLight]}>
                            <View style={styles.selectedPlayerTop}>
                              <View style={[styles.jerseyBadge, { backgroundColor: pitchNodeColor }]}>
                                <Text style={styles.jerseyText}>{selectedPitchPlayer.jersey}</Text>
                              </View>
                              <View style={{ flex: 1 }}>
                                <Text style={[styles.playerNameText, !isDark && styles.textDark]}>
                                  {selectedPitchPlayer.name}
                                </Text>
                                <Text style={[styles.playerRoleSub, !isDark && styles.textMutedDark]}>
                                  {selectedPitchPlayer.starter ? 'Titular' : 'Suplente'}
                                  {selectedPitchPlayer.pos ? ` · ${selectedPitchPlayer.pos}` : ''}
                                </Text>
                              </View>
                            </View>
                            <View style={styles.playerChipsRow}>
                              <View style={[styles.pChip, styles.pChipGoal]}>
                                <Text style={styles.pChipGoalText}>Golos: {selectedPitchPlayer.goals}</Text>
                              </View>
                              <View style={[styles.pChip, styles.pChipAssist]}>
                                <Text style={styles.pChipAssistText}>Assist.: {selectedPitchPlayer.assists}</Text>
                              </View>
                              <View style={[styles.pChip, !isDark && styles.pChipLight]}>
                                <Text style={[styles.pChipText, !isDark && styles.textMutedDark]}>
                                  Remates: {selectedPitchPlayer.shots} ({selectedPitchPlayer.shotsOnTarget} à baliza)
                                </Text>
                              </View>
                              {selectedPitchPlayer.saves > 0 && (
                                <View style={[styles.pChip, !isDark && styles.pChipLight]}>
                                  <Text style={[styles.pChipText, !isDark && styles.textMutedDark]}>
                                    Defesas: {selectedPitchPlayer.saves}
                                  </Text>
                                </View>
                              )}
                              <View style={[styles.pChip, !isDark && styles.pChipLight]}>
                                <Text style={[styles.pChipText, !isDark && styles.textMutedDark]}>
                                  Faltas: {selectedPitchPlayer.fouls}
                                </Text>
                              </View>
                            </View>
                          </View>
                        ) : (
                          <Text style={[styles.tapHintText, !isDark && styles.textMutedDark]}>
                            Toca num jogador no campo para ver as estatísticas individuais completas.
                          </Text>
                        )}

                        {/* Suplentes Utilizados */}
                        {substitutes.length > 0 && (
                          <View style={styles.subsSection}>
                            <Text style={[styles.subsTitle, !isDark && styles.textMutedDark]}>
                              SUPLENTES UTILIZADOS
                            </Text>
                            <View style={styles.subsWrap}>
                              {substitutes.map((sub) => {
                                const isSel = selectedPitchPlayer?.id === sub.id;
                                return (
                                  <TouchableOpacity
                                    key={sub.id}
                                    activeOpacity={0.8}
                                    onPress={() => {
                                      triggerHaptic('light');
                                      setSelectedPitchPlayer(sub);
                                    }}
                                    style={[
                                      styles.subPill,
                                      !isDark && styles.subPillLight,
                                      isSel && styles.subPillActive,
                                    ]}
                                  >
                                    <Text style={styles.subJersey}>#{sub.jersey}</Text>
                                    <Text style={[styles.subName, !isDark && styles.textDark]} numberOfLines={1}>
                                      {sub.name}
                                    </Text>
                                    {sub.goals > 0 && <Text style={styles.subExtra}>⚽{sub.goals}</Text>}
                                    {sub.assists > 0 && <Text style={styles.subExtra}>A{sub.assists}</Text>}
                                  </TouchableOpacity>
                                );
                              })}
                            </View>
                          </View>
                        )}
                      </View>
                    )}
                  </View>
                  </StaggerItem>
                )}
              </Animated.View>
            ) : (
              <View style={[styles.sectionCard, !isDark && styles.sectionCardLight]}>
                <Text style={[styles.emptyTitle, !isDark && styles.textDark]}>
                  Estatísticas detalhadas indisponíveis
                </Text>
                <Text style={[styles.emptySub, !isDark && styles.textMutedDark]}>
                  Não foi possível obter os dados detalhados deste jogo neste momento. Podes assistir ao resumo em vídeo abaixo.
                </Text>
              </View>
            )}

            {/* 4. Vídeo do Resumo do Jogo (Reprodutor Integrado na App) */}
            {showPlayer && stats?.embedUrl ? (
              <View style={[styles.sectionCard, !isDark && styles.sectionCardLight]}>
                <View style={styles.sectionHeader}>
                  <PlayCircle size={16} color="#EF4444" />
                  <Text style={[styles.sectionTitle, !isDark && styles.textDark]}>
                    Vídeo do Resumo
                  </Text>
                </View>
                <View style={styles.videoPlayerWrap}>
                  {Platform.OS === 'web' ? (
                    <iframe
                      src={`${stats.embedUrl}&autoplay=1`}
                      title={`Resumo ${homeName} vs ${awayName}`}
                      style={{ width: '100%', height: '100%', border: 'none' }}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                    />
                  ) : NativeWebView ? (
                    <NativeWebView
                      source={{ uri: `${stats.embedUrl}&autoplay=1` }}
                      style={{ flex: 1, backgroundColor: '#000000' }}
                      allowsFullscreenVideo
                      allowsInlineMediaPlayback
                      mediaPlaybackRequiresUserAction={false}
                    />
                  ) : null}
                </View>
              </View>
            ) : (
              <View style={{ gap: 8 }}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={handleOpenHighlights}
                  disabled={videoLoading}
                  style={styles.videoBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Reproduzir vídeo do resumo do jogo na app"
                >
                  {videoLoading ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <PlayCircle size={20} color="#FFFFFF" strokeWidth={2.2} />
                  )}
                  <Text style={styles.videoBtnText}>
                    {videoLoading ? 'A carregar resumo...' : 'Reproduzir Vídeo do Resumo'}
                  </Text>
                </TouchableOpacity>
                {videoError && (
                  <Text style={[styles.emptySub, { textAlign: 'center' }, !isDark && styles.textMutedDark]}>
                    Resumo em vídeo ainda não disponível para este jogo.
                  </Text>
                )}
              </View>
            )}
          </ScrollView>
        </SwipeDownSheet>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    justifyContent: 'flex-end',
  },
  backdropLight: {
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  sheet: {
    flex: 1,
    height: '100%',
    width: '100%',
    overflow: 'hidden',
  },
  sheetDark: {
    backgroundColor: '#090D0B',
  },
  sheetLight: {
    backgroundColor: '#F4F9F6',
  },
  topRadialGlow: {
    position: 'absolute',
    top: -60,
    left: '10%',
    right: '10%',
    height: 160,
    borderRadius: 999,
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    ...Platform.select({
      web: {
        filter: 'blur(44px)',
      },
    }),
  },
  topRadialGlowLight: {
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
  },
  glassHeader: {
    paddingTop: Platform.OS === 'ios' ? 54 : 16,
    ...Platform.select({
      web: {
        paddingTop: 'max(16px, calc(env(safe-area-inset-top, 0px) + 10px))',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
      },
    }),
    paddingBottom: 15,
    paddingHorizontal: 18,
    backgroundColor: 'rgba(9, 13, 11, 0.88)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(16, 185, 129, 0.22)',
  },
  glassHeaderLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderBottomColor: 'rgba(16, 185, 129, 0.2)',
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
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
  headerTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  appleIconPill: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  appleIconPillLight: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderColor: 'rgba(16, 185, 129, 0.32)',
  },
  eyebrow: {
    fontFamily: RETRO_FONTS.mono,
    color: '#10B981',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 1,
  },
  eyebrowLight: {
    color: '#008751',
  },
  largeTitle: {
    fontFamily: RETRO_FONTS.display,
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '400',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
  largeTitleSmall: {
    fontSize: 20,
  },
  largeTitleLight: {
    color: '#0E1712',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  closeGlassBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(18, 28, 23, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeGlassBtnLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderColor: 'rgba(15, 31, 22, 0.14)',
  },
  body: {
    flex: 1,
  },
  bodyContent: {
    padding: 16,
    paddingBottom: 38,
    gap: 14,
  },
  bodyContentSmall: {
    padding: 12,
    paddingBottom: 34,
    ...Platform.select({
      web: { paddingBottom: 'max(34px, calc(env(safe-area-inset-bottom, 0px) + 16px))' },
    }),
    gap: 12,
  },
  loadingBox: {
    paddingVertical: 48,
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    color: '#8FA89B',
    fontSize: 13,
    fontWeight: '600',
  },
  sectionCard: {
    ...RETRO_UI.cardDark,
    borderRadius: 16,
    padding: 15,
    gap: 12,
  },
  sectionCardLight: {
    ...RETRO_UI.cardLight,
    borderRadius: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 17,
    fontWeight: '400',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  momentumLegendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  legendDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  legendText: {
    color: '#9EB3A7',
    fontSize: 11.5,
    fontWeight: '700',
  },
  momentumChartWrap: {
    backgroundColor: 'rgba(9, 13, 11, 0.65)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.2)',
    paddingHorizontal: 8,
    paddingTop: 10,
    paddingBottom: 6,
  },
  momentumChartWrapLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    borderColor: 'rgba(16, 185, 129, 0.22)',
  },
  momentumHalfTop: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
  },
  momentumHalfBottom: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 3,
  },
  momentumCol: {
    flex: 1,
    height: '100%',
    justifyContent: 'flex-end',
  },
  momentumColBottom: {
    flex: 1,
    height: '100%',
    justifyContent: 'flex-start',
  },
  momentumBarTop: {
    width: '100%',
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
  },
  momentumBarBottom: {
    width: '100%',
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
  },
  momentumMidLine: {
    height: 1.5,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    marginVertical: 2,
  },
  momentumMidLineLight: {
    backgroundColor: 'rgba(15, 31, 22, 0.15)',
  },
  momentumTimeAxis: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  axisText: {
    color: '#7E9689',
    fontSize: 10,
    fontWeight: '700',
  },
  statsList: {
    gap: 12,
  },
  statItem: {
    gap: 5,
  },
  statValuesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statValText: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 15,
    fontWeight: '400',
    letterSpacing: 0.5,
    minWidth: 52,
    flexShrink: 0,
  },
  statValTextSmall: {
    fontSize: 13.5,
    minWidth: 44,
  },
  statValRight: {
    textAlign: 'right',
  },
  statNameText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#B8C8BF',
    fontSize: 10.5,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    textAlign: 'center',
    flex: 1,
    paddingHorizontal: 4,
  },
  statNameTextSmall: {
    fontSize: 9.5,
  },
  splitBarTrack: {
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    flexDirection: 'row',
    overflow: 'hidden',
    gap: 2,
  },
  splitBarTrackLight: {
    backgroundColor: '#E5EFE9',
  },
  splitBarLeft: {
    height: '100%',
    borderTopLeftRadius: 1,
    borderBottomLeftRadius: 1,
  },
  splitBarRight: {
    height: '100%',
    borderTopRightRadius: 1,
    borderBottomRightRadius: 1,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  emptySub: {
    color: '#8FA89B',
    fontSize: 12.5,
    lineHeight: 18,
  },
  accordionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  playerStatsBody: {
    gap: 12,
    paddingTop: 4,
  },
  teamToggleRow: {
    flexDirection: 'row',
    gap: 8,
  },
  teamTogglePill: {
    ...RETRO_UI.btnGhost,
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  teamTogglePillLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    borderColor: 'rgba(16, 185, 129, 0.25)',
    ...Platform.select({
      web: {
        backgroundImage: 'none',
        boxShadow: 'none',
      },
    }),
  },
  teamTogglePillActive: {
    backgroundColor: '#10B981',
    borderColor: 'rgba(255, 255, 255, 0.25)',
    ...Platform.select({
      web: {
        backgroundImage: 'none',
        boxShadow: '0 4px 12px rgba(16, 185, 129, 0.28)',
      },
    }),
  },
  teamToggleText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#B8C8BF',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  teamToggleTextActive: {
    color: '#031008',
    fontWeight: '900',
  },
  pitchWrap: {
    width: '100%',
    aspectRatio: 9 / 16,
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.45)',
  },
  pitchPlayerNode: {
    position: 'absolute',
    width: 44,
    marginLeft: -22,
    marginTop: -17,
    alignItems: 'center',
  },
  pitchNodeTouch: {
    alignItems: 'center',
    gap: 3,
  },
  pitchJerseyCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  pitchJerseySelected: {
    borderColor: '#FACC15',
    borderWidth: 2.5,
    transform: [{ scale: 1.12 }],
  },
  pitchJerseyNum: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
  nodeGoalBadge: {
    position: 'absolute',
    top: -6,
    right: -10,
    backgroundColor: '#00E676',
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  nodeAssistBadge: {
    position: 'absolute',
    bottom: -5,
    right: -9,
    backgroundColor: '#38BDF8',
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  nodeBadgeTxt: {
    color: '#04120A',
    fontSize: 8.5,
    fontWeight: '900',
  },
  nodeCardMini: {
    position: 'absolute',
    top: -4,
    left: -5,
    width: 8,
    height: 11,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: '#000000',
  },
  pitchNamePill: {
    backgroundColor: 'rgba(0, 0, 0, 0.78)',
    borderRadius: 6,
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    maxWidth: 66,
  },
  pitchNameText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '800',
    textAlign: 'center',
  },
  pitchMicroStat: {
    color: '#A7F3D0',
    fontSize: 8.5,
    fontWeight: '800',
    backgroundColor: 'rgba(0, 135, 81, 0.65)',
    paddingHorizontal: 4,
    borderRadius: 4,
  },
  selectedPlayerCard: {
    ...RETRO_UI.cardDark,
    borderRadius: 14,
    padding: 12,
    gap: 10,
    borderColor: 'rgba(16, 185, 129, 0.45)',
  },
  selectedPlayerCardLight: {
    ...RETRO_UI.cardLight,
    borderRadius: 14,
    borderColor: 'rgba(16, 185, 129, 0.35)',
  },
  selectedPlayerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  jerseyBadge: {
    minWidth: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  jerseyText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
  playerNameText: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 16,
    fontWeight: '400',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  playerRoleSub: {
    color: '#8FA89B',
    fontSize: 11,
    fontWeight: '600',
  },
  playerChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  pChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  pChipLight: {
    backgroundColor: '#E5EFE9',
  },
  pChipText: {
    color: '#CBD5E1',
    fontSize: 11,
    fontWeight: '700',
  },
  pChipGoal: {
    backgroundColor: 'rgba(0, 230, 118, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.45)',
  },
  pChipGoalText: {
    color: '#34D399',
    fontSize: 11,
    fontWeight: '900',
  },
  pChipAssist: {
    backgroundColor: 'rgba(56, 189, 248, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.45)',
  },
  pChipAssistText: {
    color: '#38BDF8',
    fontSize: 11,
    fontWeight: '900',
  },
  tapHintText: {
    color: '#8FA89B',
    fontSize: 11.5,
    textAlign: 'center',
    fontWeight: '600',
  },
  subsSection: {
    gap: 8,
    marginTop: 2,
  },
  subsTitle: {
    color: '#8FA89B',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  subsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  subPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(18, 28, 23, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  subPillLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    borderColor: 'rgba(16, 185, 129, 0.25)',
  },
  subPillActive: {
    borderColor: '#FACC15',
    backgroundColor: 'rgba(250, 204, 21, 0.12)',
  },
  subJersey: {
    color: '#34D399',
    fontSize: 10.5,
    fontWeight: '900',
  },
  subName: {
    color: '#E2ECE6',
    fontSize: 11.5,
    fontWeight: '700',
    maxWidth: 110,
  },
  subExtra: {
    color: '#FACC15',
    fontSize: 10,
    fontWeight: '900',
  },
  videoPlayerWrap: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#000000',
  },
  videoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: 'rgba(220, 38, 38, 0.88)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    paddingVertical: 14,
    paddingHorizontal: 18,
    ...Platform.select({
      web: {
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        boxShadow: '0 4px 14px rgba(220, 38, 38, 0.35)',
        cursor: 'pointer',
      },
      default: {
        elevation: 6,
      },
    }),
  },
  videoBtnText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  textDark: {
    color: '#0E1712',
  },
  textMutedDark: {
    color: '#556A5E',
  },
});

export default memo(MatchStatsModal);
