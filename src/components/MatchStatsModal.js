import React, { useState, useEffect, useCallback, memo } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Platform,
  Linking,
} from 'react-native';
import { X, BarChart3, PlayCircle, RefreshCw, Activity, Users, ChevronDown, ChevronUp } from 'lucide-react-native';
import SwipeDownSheet from './SwipeDownSheet';
import { fetchMatchStats, fetchMatchHighlightVideo } from '../services/matchesService';
import { triggerHaptic } from '../utils/haptics';

const NativeWebView = Platform.OS !== 'web' ? require('react-native-webview').WebView : null;

function MatchStatsModal({ visible, match, onClose, isDark = true }) {
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [showPlayer, setShowPlayer] = useState(false);
  const [videoLoading, setVideoLoading] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [playerStatsExpanded, setPlayerStatsExpanded] = useState(false);
  const [playerStatsSide, setPlayerStatsSide] = useState('home');

  const homeName = match?.homeTeam?.name || 'Casa';
  const awayName = match?.awayTeam?.name || 'Fora';
  const isHomeRioAve = homeName.toLowerCase().includes('rio ave');
  const isAwayRioAve = awayName.toLowerCase().includes('rio ave');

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
      } finally {
        setLoading(false);
      }
    },
    [match?.id, homeName, awayName]
  );

  useEffect(() => {
    if (visible && match?.id) {
      setShowPlayer(false);
      setVideoError(false);
      setPlayerStatsExpanded(false);
      setPlayerStatsSide(isAwayRioAve && !isHomeRioAve ? 'away' : 'home');
      loadStats(false);
    }
  }, [visible, match?.id, isHomeRioAve, isAwayRioAve, loadStats]);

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

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.backdrop, !isDark && styles.backdropLight]}>
        <SwipeDownSheet
          onDismiss={onClose}
          isDark={isDark}
          showHandle={false}
          style={[styles.sheet, isDark ? styles.sheetDark : styles.sheetLight]}
        >
          {/* Cabeçalho Estilo Apple Liquid Glass igual a Eventos / Galeria */}
          <View style={[styles.glassHeader, !isDark && styles.glassHeaderLight]}>
            <View style={styles.headerTopRow}>
              <View style={styles.headerTitleGroup}>
                <View style={[styles.appleIconPill, !isDark && styles.appleIconPillLight]}>
                  <BarChart3 size={18} color={isDark ? '#34D399' : '#00874E'} strokeWidth={2.2} />
                </View>
                <View>
                  <Text style={[styles.eyebrow, !isDark && styles.eyebrowLight]}>
                    {match.competition || 'LIGA PORTUGAL BETCLIC'} · {match.dateShort}
                  </Text>
                  <Text style={[styles.largeTitle, !isDark && styles.largeTitleLight]}>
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
            contentContainerStyle={styles.bodyContent}
            showsVerticalScrollIndicator={false}
          >
            {loading ? (
              <View style={styles.loadingBox}>
                <ActivityIndicator size="large" color="#00E676" />
                <Text style={[styles.loadingText, !isDark && styles.textMutedDark]}>
                  A carregar estatísticas oficiais do jogo...
                </Text>
              </View>
            ) : stats?.ok ? (
              <>
                {/* 1. Momentum de Ataque */}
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
                        const hPct = val > 0 ? Math.max(12, Math.min(100, (val / 10) * 100)) : 0;
                        return (
                          <View key={`top-${i}`} style={styles.momentumCol}>
                            {hPct > 0 && (
                              <View
                                style={[
                                  styles.momentumBarTop,
                                  { height: `${hPct}%`, backgroundColor: homeBarColor },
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
                        const hPct = val < 0 ? Math.max(12, Math.min(100, (Math.abs(val) / 10) * 100)) : 0;
                        return (
                          <View key={`bot-${i}`} style={styles.momentumColBottom}>
                            {hPct > 0 && (
                              <View
                                style={[
                                  styles.momentumBarBottom,
                                  { height: `${hPct}%`, backgroundColor: awayBarColor },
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

                {/* 2. Estatísticas da Partida */}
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
                      return (
                        <View key={row.id} style={styles.statItem}>
                          <View style={styles.statValuesRow}>
                            <Text style={[styles.statValText, !isDark && styles.textDark]}>
                              {row.homeDisplay}
                            </Text>
                            <Text style={[styles.statNameText, !isDark && styles.textMutedDark]}>
                              {row.label}
                            </Text>
                            <Text style={[styles.statValText, !isDark && styles.textDark]}>
                              {row.awayDisplay}
                            </Text>
                          </View>
                          <View style={[styles.splitBarTrack, !isDark && styles.splitBarTrackLight]}>
                            <View
                              style={[
                                styles.splitBarLeft,
                                { width: `${homePct}%`, backgroundColor: homeBarColor },
                              ]}
                            />
                            <View
                              style={[
                                styles.splitBarRight,
                                { width: `${awayPct}%`, backgroundColor: awayBarColor },
                              ]}
                            />
                          </View>
                        </View>
                      );
                    })}
                  </View>
                </View>
                </>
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

                {/* 3. Estatísticas Jogador (Expansível) */}
                {(stats?.playerStats?.home?.length > 0 || stats?.playerStats?.away?.length > 0) && (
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
                          Estatísticas Jogador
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
                        <View style={styles.teamToggleRow}>
                          <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={() => {
                              triggerHaptic('light');
                              setPlayerStatsSide('home');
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

                        <View style={styles.playerStatsList}>
                          {(stats.playerStats?.[playerStatsSide] || []).map((pl) => (
                            <View
                              key={pl.id}
                              style={[styles.playerStatRow, !isDark && styles.playerStatRowLight]}
                            >
                              <View style={styles.playerStatTop}>
                                <View style={styles.playerNameWrap}>
                                  <View style={[styles.jerseyBadge, !isDark && styles.jerseyBadgeLight]}>
                                    <Text style={styles.jerseyText}>{pl.jersey}</Text>
                                  </View>
                                  <View style={{ flex: 1 }}>
                                    <Text style={[styles.playerNameText, !isDark && styles.textDark]} numberOfLines={1}>
                                      {pl.name}
                                    </Text>
                                    <Text style={[styles.playerRoleSub, !isDark && styles.textMutedDark]}>
                                      {pl.starter ? 'Titular' : 'Suplente'}
                                      {pl.pos ? ` · ${pl.pos}` : ''}
                                    </Text>
                                  </View>
                                </View>

                                <View style={styles.playerCardIcons}>
                                  {pl.yellowCards > 0 && <View style={styles.yellowCardIcon} />}
                                  {pl.redCards > 0 && <View style={styles.redCardIcon} />}
                                </View>
                              </View>

                              <View style={styles.playerChipsRow}>
                                {pl.goals > 0 && (
                                  <View style={[styles.pChip, styles.pChipGoal]}>
                                    <Text style={styles.pChipGoalText}>{pl.goals} Golo{pl.goals > 1 ? 's' : ''}</Text>
                                  </View>
                                )}
                                {pl.assists > 0 && (
                                  <View style={[styles.pChip, styles.pChipAssist]}>
                                    <Text style={styles.pChipAssistText}>{pl.assists} Assist.</Text>
                                  </View>
                                )}
                                <View style={[styles.pChip, !isDark && styles.pChipLight]}>
                                  <Text style={[styles.pChipText, !isDark && styles.textMutedDark]}>
                                    Rem: {pl.shots} ({pl.shotsOnTarget})
                                  </Text>
                                </View>
                                {pl.saves > 0 && (
                                  <View style={[styles.pChip, !isDark && styles.pChipLight]}>
                                    <Text style={[styles.pChipText, !isDark && styles.textMutedDark]}>
                                      Defesas: {pl.saves}
                                    </Text>
                                  </View>
                                )}
                                <View style={[styles.pChip, !isDark && styles.pChipLight]}>
                                  <Text style={[styles.pChipText, !isDark && styles.textMutedDark]}>
                                    Faltas: {pl.fouls}
                                  </Text>
                                </View>
                              </View>
                            </View>
                          ))}
                        </View>
                      </View>
                    )}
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
    backgroundColor: '#0A120D',
  },
  sheetLight: {
    backgroundColor: '#F5F9F6',
  },
  glassHeader: {
    paddingTop: Platform.OS === 'ios' ? 54 : 20,
    ...Platform.select({
      web: {
        paddingTop: 'max(20px, calc(env(safe-area-inset-top, 0px) + 12px))',
      },
    }),
    paddingBottom: 16,
    paddingHorizontal: 18,
    backgroundColor: 'rgba(16, 28, 21, 0.94)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  glassHeaderLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderBottomColor: 'rgba(15, 31, 22, 0.08)',
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  appleIconPill: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: 'rgba(0, 168, 89, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(0, 168, 89, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  appleIconPillLight: {
    backgroundColor: 'rgba(0, 135, 78, 0.09)',
    borderColor: 'rgba(0, 135, 78, 0.2)',
  },
  eyebrow: {
    color: '#6EE7B7',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.1,
    marginBottom: 1,
  },
  eyebrowLight: {
    color: '#00874E',
  },
  largeTitle: {
    color: '#F8FAFC',
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  largeTitleLight: {
    color: '#0F1F16',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  closeGlassBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeGlassBtnLight: {
    backgroundColor: 'rgba(15, 31, 22, 0.06)',
    borderColor: 'rgba(15, 31, 22, 0.1)',
  },
  body: {
    flex: 1,
  },
  bodyContent: {
    padding: 16,
    paddingBottom: 38,
    gap: 14,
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
    backgroundColor: '#000000',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.35)',
    padding: 15,
    gap: 12,
  },
  sectionCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(0, 135, 81, 0.2)',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '900',
    letterSpacing: 0.2,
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
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingTop: 10,
    paddingBottom: 6,
  },
  momentumChartWrapLight: {
    backgroundColor: '#F3F8F5',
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
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '900',
    minWidth: 56,
  },
  statNameText: {
    color: '#9EB3A7',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
    flex: 1,
  },
  splitBarTrack: {
    height: 6,
    borderRadius: 3,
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
    borderTopLeftRadius: 3,
    borderBottomLeftRadius: 3,
  },
  splitBarRight: {
    height: '100%',
    borderTopRightRadius: 3,
    borderBottomRightRadius: 3,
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
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
  },
  teamTogglePillLight: {
    backgroundColor: '#EFF5F1',
    borderColor: 'rgba(15, 31, 22, 0.1)',
  },
  teamTogglePillActive: {
    backgroundColor: 'rgba(0, 179, 104, 0.2)',
    borderColor: '#00E676',
  },
  teamToggleText: {
    color: '#9EB3A7',
    fontSize: 12,
    fontWeight: '800',
  },
  teamToggleTextActive: {
    color: '#34D399',
  },
  playerStatsList: {
    gap: 8,
  },
  playerStatRow: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 12,
    padding: 10,
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  playerStatRowLight: {
    backgroundColor: '#F4F8F5',
    borderColor: 'rgba(15, 31, 22, 0.07)',
  },
  playerStatTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  playerNameWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    flex: 1,
  },
  jerseyBadge: {
    minWidth: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: '#008751',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  jerseyBadgeLight: {
    backgroundColor: '#008751',
  },
  jerseyText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
  },
  playerNameText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  playerRoleSub: {
    color: '#8FA89B',
    fontSize: 10.5,
    fontWeight: '600',
  },
  playerCardIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  yellowCardIcon: {
    width: 9,
    height: 13,
    borderRadius: 2,
    backgroundColor: '#FACC15',
  },
  redCardIcon: {
    width: 9,
    height: 13,
    borderRadius: 2,
    backgroundColor: '#EF4444',
  },
  playerChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  pChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
  },
  pChipLight: {
    backgroundColor: '#E5EFE9',
  },
  pChipText: {
    color: '#CBD5E1',
    fontSize: 10.5,
    fontWeight: '700',
  },
  pChipGoal: {
    backgroundColor: 'rgba(0, 230, 118, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.4)',
  },
  pChipGoalText: {
    color: '#34D399',
    fontSize: 10.5,
    fontWeight: '900',
  },
  pChipAssist: {
    backgroundColor: 'rgba(56, 189, 248, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.4)',
  },
  pChipAssistText: {
    color: '#38BDF8',
    fontSize: 10.5,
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
    backgroundColor: '#DC2626',
    borderRadius: 16,
    paddingVertical: 15,
    paddingHorizontal: 18,
    ...Platform.select({
      web: {
        boxShadow: '0 8px 22px rgba(220, 38, 38, 0.35)',
        cursor: 'pointer',
      },
      default: {
        elevation: 6,
      },
    }),
  },
  videoBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.2,
  },
  textDark: {
    color: '#0E1712',
  },
  textMutedDark: {
    color: '#556A5E',
  },
});

export default memo(MatchStatsModal);
