import React, { useState, useEffect, useCallback, useRef, useMemo, memo } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  Image,
  Animated,
  Linking,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { X, Users, Shield, RefreshCw, Trophy, BarChart3, Award, ExternalLink, ChevronLeft, ChevronRight, ArrowUpRight } from 'lucide-react-native';
import Svg, { Rect, Circle } from 'react-native-svg';
import { COLORS, RETRO_FONTS, RETRO_UI } from '../theme/colors';
import {
  fetchRioAveZeroZeroData,
  ZEROZERO_FALLBACK,
  ZEROZERO_TEAM_URL,
  getStaffPhoto,
  getZeroZeroPlayerPhoto,
} from '../services/zerozeroService';
import ClubBadge from './ClubBadge';
import SwipeDownSheet from './SwipeDownSheet';
import OfflineNotice from './OfflineNotice';
import {
  RioAveSquadIcon,
  RioAveTrophyIcon,
  RioAveStatsIcon,
  RioAveStaffIcon,
} from './QuickShortcutsIcons';
import { triggerHaptic } from '../utils/haptics';

import {
  STADIUM_IMAGE_URL,
  RioAveJerseyIcon,
  PlayerAvatar,
  POS_FILTERS,
} from './plantel/PlantelShared';
import styles from './plantel/plantelStyles';

export { RioAveJerseyIcon };

function PlantelModal({ visible, onClose, isDark = true }) {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const isCompactPhone = screenWidth < 380;
  const isShortPhone = screenHeight < 700;
  const [activeSection, setActiveSection] = useState(null); // null (menu) | 'plantel' | 'top' | 'stats' | 'staff'
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [squad, setSquad] = useState(ZEROZERO_FALLBACK.plantel);
  const [equipaTecnica, setEquipaTecnica] = useState(ZEROZERO_FALLBACK.equipaTecnica);
  const [osTop, setOsTop] = useState(ZEROZERO_FALLBACK.osTop);
  const [estatistica, setEstatistica] = useState({
    liga: null,
    medias: ZEROZERO_FALLBACK.estatistica.medias,
    dadosGerais: ZEROZERO_FALLBACK.estatistica.dadosGerais,
  });
  const [selectedGroup, setSelectedGroup] = useState('all');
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

  const loadRoster = useCallback(async (force = false) => {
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
      const data = await fetchRioAveZeroZeroData(force);
      if (!isMountedRef.current) return;
      if (Array.isArray(data?.plantel) && data.plantel.length > 0) {
        setSquad(data.plantel);
      }
      if (Array.isArray(data?.equipaTecnica) && data.equipaTecnica.length > 0) {
        setEquipaTecnica(data.equipaTecnica);
      }
      if (data?.osTop) {
        setOsTop(data.osTop);
      }
      if (data?.estatistica) {
        setEstatistica(data.estatistica);
      }
      lastFetchedRef.current = Date.now();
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
      setActiveSection(null);
      setSelectedPerson(null);
      loadRoster(false);
    }
  }, [visible, loadRoster]);

  const totalPlayers = useMemo(
    () => squad.reduce((sum, s) => sum + s.players.length, 0),
    [squad]
  );

  const filteredSquad = useMemo(() => {
    if (selectedGroup === 'all') return squad;
    return squad.filter((s) => s.group === selectedGroup);
  }, [squad, selectedGroup]);

  const handleCloseOrBack = useCallback(() => {
    triggerHaptic('light');
    if (selectedPerson) {
      setSelectedPerson(null);
      return;
    }
    if (activeSection) {
      setActiveSection(null);
      return;
    }
    onClose && onClose();
  }, [selectedPerson, activeSection, onClose]);

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleCloseOrBack}>
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={handleCloseOrBack} />
        <SwipeDownSheet onDismiss={handleCloseOrBack} isDark={isDark} style={[styles.card, !isDark && styles.cardLight]}>
          <View style={[styles.header, !isDark && styles.headerLight]}>
            <View style={styles.headerLeft}>
              {activeSection ? (
                <TouchableOpacity
                  onPress={() => {
                    triggerHaptic('light');
                    setActiveSection(null);
                  }}
                  style={[styles.backBtn, !isDark && styles.closeBtnLight]}
                  accessibilityRole="button"
                  accessibilityLabel="Voltar ao menu Equipa Rio-Ave"
                >
                  <ChevronLeft size={20} color={isDark ? '#FFFFFF' : '#0E1712'} />
                </TouchableOpacity>
              ) : (
                <View style={[styles.headerIconBox, !isDark && styles.headerIconBoxLight]}>
                  <ClubBadge name="Rio Ave FC" size="sm" showContainer={false} />
                </View>
              )}
              <View>
                <Text style={[styles.title, !isDark && styles.textDark]} maxFontSizeMultiplier={1.25}>
                  {activeSection === 'plantel'
                    ? 'Plantel'
                    : activeSection === 'top'
                    ? 'Os Top'
                    : activeSection === 'stats'
                    ? 'Estatísticas'
                    : activeSection === 'staff'
                    ? 'Equipa Técnica'
                    : 'Equipa Rio-Ave'}
                </Text>
              </View>
            </View>
            <View style={styles.headerRightActions}>
              <TouchableOpacity
                onPress={() => loadRoster(true)}
                style={[styles.refreshBtn, !isDark && styles.refreshBtnLight]}
                activeOpacity={0.7}
                disabled={isLoading}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityRole="button"
                accessibilityLabel="Atualizar plantel"
              >
                <Animated.View style={[styles.spinIconWrap, { transform: [{ rotate: spin }] }]}>
                  <RefreshCw size={14} color={isDark ? COLORS.primaryLight : '#00874E'} />
                </Animated.View>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.closeBtn, !isDark && styles.closeBtnLight]}
                onPress={handleCloseOrBack}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityRole="button"
                accessibilityLabel={activeSection ? 'Voltar ao menu Equipa Rio-Ave' : 'Fechar plantel'}
              >
                <X size={18} color={isDark ? COLORS.textMuted : '#5A6E63'} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Filtro rápido por setor (apenas na aba Plantel) */}
          {activeSection === 'plantel' && (
            <View style={[styles.filterBar, !isDark && styles.filterBarLight]}>
              {POS_FILTERS.map((f) => {
                const active = selectedGroup === f.id;
                return (
                  <TouchableOpacity
                    key={f.id}
                    style={[
                      styles.filterPill,
                      !isDark && styles.filterPillLight,
                      active && styles.filterPillActive,
                    ]}
                    onPress={() => {
                      triggerHaptic('light');
                      setSelectedGroup(f.id);
                    }}
                    activeOpacity={0.75}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                  >
                    <Text
                      style={[
                        styles.filterPillText,
                        !isDark && styles.filterPillTextLight,
                        active && styles.filterPillTextActive,
                      ]}
                      maxFontSizeMultiplier={1.2}
                    >
                      {f.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {fetchError && (
            <OfflineNotice
              message="A exibir plantel guardado em cache."
              onRetry={() => loadRoster(true)}
              isDark={isDark}
            />
          )}

          <ScrollView
            style={styles.body}
            contentContainerStyle={[
              styles.bodyContent,
              isCompactPhone && styles.bodyContentCompact,
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            removeClippedSubviews={Platform.OS !== 'web'}
          >
            {activeSection === null && (
              <>
                <View style={styles.bentoGrid}>
                  {[
                    {
                      id: 'plantel',
                      title: 'Plantel',
                      sub: 'Guarda-Redes, Defesas, Médios e Avançados',
                      badge: `${totalPlayers}`,
                      Icon: RioAveSquadIcon,
                      accent: '#34D399',
                      gradDark: ['rgba(16, 48, 30, 0.95)', 'rgba(13, 24, 18, 0.98)'],
                      gradLight: ['#ECFDF5', '#FFFFFF'],
                      borderDark: 'rgba(52, 211, 153, 0.35)',
                    },
                    {
                      id: 'top',
                      title: 'Os Top',
                      sub: 'Top Jogos e Top Golos da época 26/27',
                      badge: 'TOP',
                      Icon: RioAveTrophyIcon,
                      accent: '#FBBF24',
                      gradDark: ['rgba(46, 34, 14, 0.95)', 'rgba(16, 20, 17, 0.98)'],
                      gradLight: ['#FFFBEB', '#FFFFFF'],
                      borderDark: 'rgba(251, 191, 36, 0.38)',
                    },
                    {
                      id: 'stats',
                      title: 'Estatísticas',
                      sub: 'Liga Betclic, Médias e Dados do Clube',
                      badge: '26/27',
                      Icon: RioAveStatsIcon,
                      accent: '#38BDF8',
                      gradDark: ['rgba(14, 34, 48, 0.95)', 'rgba(13, 20, 22, 0.98)'],
                      gradLight: ['#F0F9FF', '#FFFFFF'],
                      borderDark: 'rgba(56, 189, 248, 0.35)',
                    },
                    {
                      id: 'staff',
                      title: 'Equipa Técnica',
                      sub: 'Treinador Principal e Staff Técnico',
                      badge: `${equipaTecnica.length}`,
                      Icon: RioAveStaffIcon,
                      accent: '#A78BFA',
                      gradDark: ['rgba(30, 24, 52, 0.95)', 'rgba(15, 18, 22, 0.98)'],
                      gradLight: ['#F5F3FF', '#FFFFFF'],
                      borderDark: 'rgba(167, 139, 250, 0.35)',
                    },
                  ].map((opt) => {
                    const OptIcon = opt.Icon;
                    return (
                      <TouchableOpacity
                        key={opt.id}
                        onPress={() => {
                          triggerHaptic('light');
                          setActiveSection(opt.id);
                        }}
                        activeOpacity={0.85}
                        style={styles.bentoCardWrap}
                        accessibilityRole="button"
                        accessibilityLabel={`Abrir ${opt.title}`}
                      >
                        <View
                          style={[
                            styles.bentoCard,
                            !isDark && styles.bentoCardLight,
                          ]}
                        >
                          <View style={styles.bentoTopRow}>
                            <View
                              style={[
                                styles.bentoIconWrap,
                                !isDark && styles.bentoIconWrapLight,
                              ]}
                            >
                              <OptIcon size={34} />
                            </View>
                            <View
                              style={[
                                styles.bentoCountPill,
                                {
                                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#EDF5F0',
                                  borderColor: isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(0, 135, 81, 0.18)',
                                },
                              ]}
                            >
                              <Text style={[styles.bentoCountText, { color: isDark ? opt.accent : '#008751' }]}>
                                {opt.badge}
                              </Text>
                            </View>
                          </View>

                          <View style={styles.bentoBody}>
                            <Text
                              style={[
                                styles.bentoTitle,
                                isCompactPhone && styles.bentoTitleCompact,
                                !isDark && styles.textDark,
                              ]}
                              numberOfLines={1}
                              adjustsFontSizeToFit
                              minimumFontScale={0.82}
                              maxFontSizeMultiplier={1.15}
                            >
                              {opt.title}
                            </Text>
                          </View>

                          <View style={styles.bentoFooter}>
                            <Text style={[styles.bentoOpenText, { color: isDark ? opt.accent : '#008751' }]}>
                              Explorar
                            </Text>
                            <ArrowUpRight size={14} color={isDark ? opt.accent : '#008751'} strokeWidth={2.4} />
                          </View>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Cartão Estádio do Rio Ave FC (Arcos) */}
                <View
                  style={[
                    styles.stadiumOuterCard,
                    isShortPhone && styles.stadiumOuterCardCompact,
                    !isDark && styles.stadiumOuterCardLight,
                  ]}
                >
                  <View style={styles.stadiumTopHeader}>
                    <View style={styles.stadiumTopAccent} />
                    <Text style={[styles.stadiumSectionLabel, !isDark && styles.textDark]}>
                      ESTÁDIO
                    </Text>
                  </View>

                  <View style={styles.stadiumImageWrap}>
                    <Image
                      source={{ uri: STADIUM_IMAGE_URL }}
                      style={StyleSheet.absoluteFill}
                      resizeMode="cover"
                    />
                    <LinearGradient
                      colors={[
                        'rgba(0, 0, 0, 0.08)',
                        'rgba(8, 14, 11, 0.52)',
                        'rgba(8, 14, 11, 0.96)',
                      ]}
                      locations={[0, 0.45, 1]}
                      style={StyleSheet.absoluteFill}
                    />

                    <View style={styles.stadiumOverlayContent}>
                      <Text style={styles.stadiumTitle}>
                        Estádio do Rio Ave FC (Arcos)
                      </Text>

                      <View style={styles.stadiumLocationRow}>
                        <Svg width={18} height={12} viewBox="0 0 18 12" style={styles.ptFlag}>
                          <Rect x="0" y="0" width="7" height="12" rx="1" fill="#006600" />
                          <Rect x="7" y="0" width="11" height="12" rx="1" fill="#D52B1E" />
                          <Circle cx="7" cy="6" r="2.2" fill="#FFCC00" />
                        </Svg>
                        <Text style={styles.stadiumLocationText}>Vila do Conde</Text>
                      </View>

                      <View style={styles.stadiumMetaRow}>
                        <View style={styles.stadiumMetaCol}>
                          <Text style={styles.stadiumMetaLabel}>LOTAÇÃO</Text>
                          <Text style={styles.stadiumMetaValue}>5300</Text>
                        </View>
                        <View style={styles.stadiumMetaCol}>
                          <Text style={styles.stadiumMetaLabel}>MEDIDAS</Text>
                          <Text style={styles.stadiumMetaValue}>105x68</Text>
                        </View>
                        <View style={styles.stadiumMetaCol}>
                          <Text style={styles.stadiumMetaLabel}>INAUGURAÇÃO</Text>
                          <Text style={styles.stadiumMetaValue}>1984</Text>
                        </View>
                      </View>
                    </View>
                  </View>
                </View>
              </>
            )}

            {activeSection === 'plantel' && (
              <>
                {filteredSquad.map((section) => (
                  <View key={section.group} style={styles.groupBlock}>
                    <View style={styles.groupHeader}>
                      <Shield size={13} color={isDark ? '#00E676' : '#008751'} />
                      <Text style={[styles.groupTitle, !isDark && styles.groupTitleLight]}>
                        {section.group} ({section.players.length})
                      </Text>
                    </View>

                    <View style={styles.playersGrid}>
                      {section.players.map((p) => {
                        const resolvedPhoto = p.photo || getZeroZeroPlayerPhoto(p.name);
                        return (
                          <TouchableOpacity
                            key={`${section.group}-${p.id || p.name}`}
                            activeOpacity={0.78}
                            onPress={() => {
                              triggerHaptic('light');
                              setSelectedPerson({
                                ...p,
                                photo: resolvedPhoto,
                                group: section.group,
                                kind: 'player',
                              });
                            }}
                            style={[styles.playerGridCard, !isDark && styles.playerGridCardLight]}
                            accessibilityRole="button"
                            accessibilityLabel={`Ver informações de ${p.name}`}
                          >
                            <View style={[styles.gridPosBadge, !isDark && styles.posPillLight]}>
                              <Text style={[styles.posText, !isDark && styles.posTextLight]}>{p.pos}</Text>
                            </View>
                            <PlayerAvatar
                              name={p.name}
                              photo={resolvedPhoto}
                              number={p.number}
                              isDark={isDark}
                            />
                            <View style={styles.gridPlayerInfo}>
                              <Text
                                style={[styles.gridPlayerName, !isDark && styles.textDark]}
                                numberOfLines={1}
                                maxFontSizeMultiplier={1.18}
                              >
                                {p.name}
                              </Text>
                              <Text
                                style={[styles.gridPlayerNat, !isDark && styles.textMutedDark]}
                                numberOfLines={1}
                                maxFontSizeMultiplier={1.18}
                              >
                                {p.nat || p.age || 'Rio Ave FC'}
                              </Text>
                            </View>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                ))}
              </>
            )}

            {activeSection === 'staff' && (() => {
              const headCoach =
                equipaTecnica.find((st) =>
                  String(st.role || '').toLowerCase().includes('treinador principal')
                ) || equipaTecnica[0];
              const restStaff = headCoach
                ? equipaTecnica.filter((st) => st !== headCoach)
                : equipaTecnica;

              const renderStaffCard = (st, idx, isFeatured = false) => {
                const resolvedStaffPhoto = st.photo || getStaffPhoto(st.name);
                return (
                  <TouchableOpacity
                    key={`staff-${idx}-${st.name}`}
                    activeOpacity={0.78}
                    onPress={() => {
                      triggerHaptic('light');
                      setSelectedPerson({
                        ...st,
                        photo: resolvedStaffPhoto,
                        number: 'CT',
                        pos: isFeatured ? 'TREINADOR' : 'TEC',
                        kind: 'staff',
                      });
                    }}
                    style={[
                      styles.playerGridCard,
                      isFeatured && styles.playerGridCardFull,
                      isFeatured && styles.headCoachCard,
                      !isDark && styles.playerGridCardLight,
                      isFeatured && !isDark && styles.headCoachCardLight,
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel={`Ver informações de ${st.name}`}
                  >
                    {!isFeatured && (
                      <View style={[styles.gridPosBadge, !isDark && styles.posPillLight]}>
                        <Text style={[styles.posText, !isDark && styles.posTextLight]}>TEC</Text>
                      </View>
                    )}
                    <PlayerAvatar name={st.name} photo={resolvedStaffPhoto} number="CT" isDark={isDark} />
                    <View style={styles.gridPlayerInfo}>
                      <Text
                        style={[
                          styles.gridPlayerName,
                          isFeatured && styles.headCoachName,
                          !isDark && styles.textDark,
                        ]}
                        numberOfLines={1}
                        maxFontSizeMultiplier={1.18}
                      >
                        {st.name}
                      </Text>
                      <Text
                        style={[
                          styles.gridPlayerNat,
                          isFeatured && styles.headCoachRole,
                          !isDark && styles.textMutedDark,
                        ]}
                        numberOfLines={1}
                        maxFontSizeMultiplier={1.18}
                      >
                        {st.role}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              };

              return (
                <View style={styles.groupBlock}>
                  <View style={styles.groupHeader}>
                    <Users size={13} color={isDark ? '#00E676' : '#008751'} />
                    <Text style={[styles.groupTitle, !isDark && styles.groupTitleLight]}>
                      Equipa Técnica ({equipaTecnica.length})
                    </Text>
                  </View>
                  {headCoach && renderStaffCard(headCoach, 'head', true)}
                  {restStaff.length > 0 && (
                    <View style={styles.playersGrid}>
                      {restStaff.map((st, idx) => renderStaffCard(st, idx, false))}
                    </View>
                  )}
                </View>
              );
            })()}

            {activeSection === 'top' && (() => {
              const renderTopCard = (item, idx, keyPrefix, isLeader = false) => (
                <View
                  key={`${keyPrefix}-${idx}-${item.name}`}
                  style={[
                    styles.playerGridCard,
                    isLeader && styles.playerGridCardFull,
                    isLeader && styles.headCoachCard,
                    !isDark && styles.playerGridCardLight,
                    isLeader && !isDark && styles.headCoachCardLight,
                  ]}
                >
                  <View style={[styles.gridPosBadge, !isDark && styles.posPillLight]}>
                    <Text style={[styles.posText, !isDark && styles.posTextLight]}>#{item.rank}</Text>
                  </View>
                  <PlayerAvatar
                    name={item.name}
                    photo={item.photo || getZeroZeroPlayerPhoto(item.name)}
                    number={`${item.rank}º`}
                    isDark={isDark}
                  />
                  <View style={styles.gridPlayerInfo}>
                    <Text
                      style={[
                        styles.gridPlayerName,
                        isLeader && styles.headCoachName,
                        !isDark && styles.textDark,
                      ]}
                      numberOfLines={1}
                      maxFontSizeMultiplier={1.18}
                    >
                      {item.name}
                    </Text>
                  </View>
                  <View style={[styles.topValuePill, !isDark && styles.topValuePillLight]}>
                    <Text
                      style={[styles.topValueText, !isDark && { color: '#00874E' }]}
                      maxFontSizeMultiplier={1.18}
                    >
                      {item.value}
                    </Text>
                  </View>
                </View>
              );

              const renderTopCategory = (title, IconComp, iconColor, list, keyPrefix) => {
                const top3 = (list || []).slice(0, 3);
                const leader = top3[0];
                const rest = top3.slice(1);
                return (
                  <View style={styles.groupBlock}>
                    <View style={styles.groupHeader}>
                      <IconComp size={13} color={iconColor} />
                      <Text style={[styles.groupTitle, !isDark && styles.groupTitleLight]}>
                        {title}
                      </Text>
                    </View>
                    {leader && renderTopCard(leader, 0, keyPrefix, true)}
                    {rest.length > 0 && (
                      <View style={styles.playersGrid}>
                        {rest.map((item, idx) => renderTopCard(item, idx + 1, keyPrefix, false))}
                      </View>
                    )}
                  </View>
                );
              };

              return (
                <>
                  {renderTopCategory(
                    'Top Golos (2026/27)',
                    Award,
                    isDark ? '#34D399' : '#008751',
                    osTop?.topGolos,
                    'topg'
                  )}
                  {renderTopCategory(
                    'Top Jogos (2026/27)',
                    Trophy,
                    isDark ? '#FBBF24' : '#B45309',
                    osTop?.topJogos,
                    'topj'
                  )}
                </>
              );
            })()}

            {activeSection === 'stats' && (() => {
              const liga = estatistica?.liga;
              const played = Number(liga?.played ?? liga?.j ?? 0);
              const wins = Number(liga?.wins ?? liga?.v ?? 0);
              const draws = Number(liga?.draws ?? liga?.e ?? 0);
              const losses = Number(liga?.losses ?? liga?.d ?? 0);
              const totalWdl = Math.max(1, wins + draws + losses);
              const wPct = (wins / totalWdl) * 100;
              const dPct = (draws / totalWdl) * 100;
              const lPct = (losses / totalWdl) * 100;

              return (
                <>
                  {liga && (
                    <View style={styles.groupBlock}>
                      <View style={styles.groupHeader}>
                        <BarChart3 size={13} color={isDark ? '#00E676' : '#008751'} />
                        <Text style={[styles.groupTitle, !isDark && styles.groupTitleLight]}>
                          Liga Portugal Betclic 26/27
                        </Text>
                      </View>

                      {/* KPI Hero Row: Posição + Pontos */}
                      <View style={styles.kpiHeroRow}>
                        <View style={[styles.kpiHeroCard, !isDark && styles.kpiHeroCardLight]}>
                          <Text style={[styles.kpiHeroLabel, !isDark && styles.textMutedDark]}>POSIÇÃO</Text>
                          <Text style={[styles.kpiHeroValue, !isDark && styles.textDark]}>
                            {liga.pos != null ? `${liga.pos}º` : '—'}
                          </Text>
                        </View>
                        <View style={[styles.kpiHeroCard, !isDark && styles.kpiHeroCardLight]}>
                          <Text style={[styles.kpiHeroLabel, !isDark && styles.textMutedDark]}>PONTOS</Text>
                          <Text style={[styles.kpiHeroValueAccent, !isDark && styles.kpiHeroValueAccentLight]}>
                            {String(liga.pts ?? 0)}
                          </Text>
                        </View>
                      </View>

                      {/* Cartão Tonal Unificado: V/E/D + Barra Segmentada + Jogos/Golos/Diferença */}
                      <View style={[styles.ligaUnifiedCard, !isDark && styles.ligaUnifiedCardLight]}>
                        <View style={styles.wdlHeaderRow}>
                          <Text style={[styles.wdlLegendText, { color: '#34D399' }]}>{wins} V</Text>
                          <Text style={[styles.wdlLegendText, { color: '#FBBF24' }]}>{draws} E</Text>
                          <Text style={[styles.wdlLegendText, { color: '#F87171' }]}>{losses} D</Text>
                        </View>
                        <View style={[styles.wdlBarTrack, !isDark && styles.wdlBarTrackLight]}>
                          {wins > 0 && <View style={[styles.wdlSeg, { width: `${wPct}%`, backgroundColor: '#00E676' }]} />}
                          {draws > 0 && <View style={[styles.wdlSeg, { width: `${dPct}%`, backgroundColor: '#FBBF24' }]} />}
                          {losses > 0 && <View style={[styles.wdlSeg, { width: `${lPct}%`, backgroundColor: '#EF4444' }]} />}
                        </View>

                        <View style={[styles.ligaDivider, !isDark && styles.ligaDividerLight]} />

                        <View style={styles.ligaBottomStrip}>
                          <View style={styles.ligaBottomCol}>
                            <Text style={[styles.ligaBottomVal, !isDark && styles.textDark]}>{played}</Text>
                            <Text style={[styles.ligaBottomLabel, !isDark && styles.textMutedDark]}>JOGOS</Text>
                          </View>
                          <View style={[styles.ligaVertSep, !isDark && styles.ligaVertSepLight]} />
                          <View style={styles.ligaBottomCol}>
                            <Text style={[styles.ligaBottomVal, !isDark && styles.textDark]}>
                              {`${liga.gf ?? liga.gm ?? 0}:${liga.ga ?? liga.gs ?? 0}`}
                            </Text>
                            <Text style={[styles.ligaBottomLabel, !isDark && styles.textMutedDark]}>GOLOS</Text>
                          </View>
                          <View style={[styles.ligaVertSep, !isDark && styles.ligaVertSepLight]} />
                          <View style={styles.ligaBottomCol}>
                            <Text style={[styles.ligaBottomVal, !isDark && styles.textDark]}>
                              {String(liga.gd ?? liga.dg ?? '0')}
                            </Text>
                            <Text style={[styles.ligaBottomLabel, !isDark && styles.textMutedDark]}>DIFERENÇA</Text>
                          </View>
                        </View>
                      </View>
                    </View>
                  )}

                  {/* Médias do Plantel (Bento 2x2) */}
                  <View style={styles.groupBlock}>
                    <View style={styles.groupHeader}>
                      <Users size={13} color={isDark ? '#00E676' : '#008751'} />
                      <Text style={[styles.groupTitle, !isDark && styles.groupTitleLight]}>
                        Médias do Plantel
                      </Text>
                    </View>
                    <View style={styles.statsGrid}>
                      {(estatistica?.medias || []).map((m) => (
                        <View key={m.label} style={[styles.statBox, styles.statBoxWide, !isDark && styles.statBoxLight]}>
                          <Text style={[styles.statBoxVal, !isDark && styles.textDark]}>{m.value}</Text>
                          <Text style={[styles.statBoxLabel, !isDark && styles.textMutedDark]}>{m.label}</Text>
                        </View>
                      ))}
                    </View>
                  </View>

                  {/* Dados Gerais do Clube (Lista Agrupada Estilo Apple Inset Grouped) */}
                  <View style={styles.groupBlock}>
                    <View style={styles.groupHeader}>
                      <Shield size={13} color={isDark ? '#00E676' : '#008751'} />
                      <Text style={[styles.groupTitle, !isDark && styles.groupTitleLight]}>
                        Dados Gerais do Clube
                      </Text>
                    </View>
                    <View style={[styles.clubGroupedCard, !isDark && styles.clubGroupedCardLight]}>
                      {(estatistica?.dadosGerais || []).map((dg, idx, arr) => (
                        <View
                          key={dg.label}
                          style={[
                            styles.clubGroupedRow,
                            idx < arr.length - 1 && (isDark ? styles.clubRowBorderDark : styles.clubRowBorderLight),
                          ]}
                        >
                          <Text style={[styles.dgLabel, !isDark && styles.textMutedDark]}>{dg.label}</Text>
                          <Text style={[styles.dgVal, !isDark && styles.textDark]}>{dg.value}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                </>
              );
            })()}
          </ScrollView>
        </SwipeDownSheet>

        {/* Modal de Ficha do Jogador / Elemento */}
        {selectedPerson && (() => {
          const pNorm = String(selectedPerson.name || '').toLowerCase();
          const topJ = (osTop?.topJogos || []).find((x) => String(x.name || '').toLowerCase().includes(pNorm.split(' ')[0]));
          const topG = (osTop?.topGolos || []).find((x) => String(x.name || '').toLowerCase().includes(pNorm.split(' ')[0]));
          return (
            <View style={styles.personOverlay}>
              <TouchableOpacity
                style={StyleSheet.absoluteFill}
                activeOpacity={1}
                onPress={() => setSelectedPerson(null)}
              />
              <View style={[styles.personCard, !isDark && styles.personCardLight]}>
                <TouchableOpacity
                  onPress={() => setSelectedPerson(null)}
                  style={[styles.personCloseBtn, !isDark && styles.closeBtnLight]}
                  accessibilityLabel="Fechar ficha"
                >
                  <X size={18} color={isDark ? '#E2ECE6' : '#1E293B'} />
                </TouchableOpacity>

                <View style={styles.personAvatarWrap}>
                  {selectedPerson.photo ? (
                    <Image
                      source={{ uri: selectedPerson.photo }}
                      style={styles.personAvatarImg}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.personAvatarFallback}>
                      <Text style={styles.personAvatarInitials}>
                        {String(selectedPerson.name || 'RA').slice(0, 2).toUpperCase()}
                      </Text>
                    </View>
                  )}
                  <View style={styles.personNumBadge}>
                    <Text style={styles.personNumText}>
                      {selectedPerson.number ? `#${selectedPerson.number}` : 'G39'}
                    </Text>
                  </View>
                </View>

                <Text style={[styles.personName, !isDark && styles.textDark]}>
                  {selectedPerson.name}
                </Text>
                <View style={[styles.personRolePill, !isDark && styles.topValuePillLight]}>
                  <Text style={[styles.personRoleText, !isDark && { color: '#00874E' }]}>
                    {selectedPerson.role || selectedPerson.group || selectedPerson.pos || 'Rio Ave FC'}
                  </Text>
                </View>

                <View style={styles.personStatsGrid}>
                  <View style={[styles.personStatBox, !isDark && styles.statBoxLight]}>
                    <Text style={[styles.personStatVal, !isDark && styles.textDark]}>
                      {selectedPerson.nat || 'Portugal'}
                    </Text>
                    <Text style={[styles.personStatLabel, !isDark && styles.textMutedDark]}>Nacionalidade</Text>
                  </View>
                  <View style={[styles.personStatBox, !isDark && styles.statBoxLight]}>
                    <Text style={[styles.personStatVal, !isDark && styles.textDark]}>
                      {selectedPerson.age || (selectedPerson.pos || 'Plantel')}
                    </Text>
                    <Text style={[styles.personStatLabel, !isDark && styles.textMutedDark]}>
                      {selectedPerson.age ? 'Idade' : 'Setor'}
                    </Text>
                  </View>
                  {topJ && (
                    <View style={[styles.personStatBox, !isDark && styles.statBoxLight]}>
                      <Text style={[styles.personStatVal, !isDark && styles.textDark]}>{topJ.value}</Text>
                      <Text style={[styles.personStatLabel, !isDark && styles.textMutedDark]}>Top Jogos</Text>
                    </View>
                  )}
                  {topG && (
                    <View style={[styles.personStatBox, !isDark && styles.statBoxLight]}>
                      <Text style={[styles.personStatVal, !isDark && styles.textDark]}>{topG.value}</Text>
                      <Text style={[styles.personStatLabel, !isDark && styles.textMutedDark]}>Top Golos</Text>
                    </View>
                  )}
                </View>

                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => {
                    const q = encodeURIComponent(selectedPerson.name || 'Rio Ave FC');
                    const url = `https://www.zerozero.pt/search.php?inputString=${q}`;
                    if (Platform.OS === 'web' && typeof window !== 'undefined') {
                      window.open(url, '_blank', 'noopener,noreferrer');
                    } else {
                      Linking.openURL(url).catch(() => {});
                    }
                  }}
                  style={[styles.zzLinkBtn, { width: '100%', marginTop: 10, marginBottom: 0 }]}
                >
                  <ExternalLink size={15} color="#FFFFFF" />
                  <Text style={styles.zzLinkBtnText}>Ver perfil completo</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })()}
      </View>
    </Modal>
  );
}


export default memo(PlantelModal);
