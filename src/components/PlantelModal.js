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
import { X, Users, Shield, RefreshCw, WifiOff, Trophy, BarChart3, Award, ExternalLink, ChevronLeft, ChevronRight, ArrowUpRight } from 'lucide-react-native';
import Svg, { Path, Rect, Defs, ClipPath, G, Circle } from 'react-native-svg';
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
import {
  RioAveSquadIcon,
  RioAveTrophyIcon,
  RioAveStatsIcon,
  RioAveStaffIcon,
} from './QuickShortcutsIcons';
import { triggerHaptic } from '../utils/haptics';

const STADIUM_IMAGE_URL =
  'https://cdn-img.staticzz.com/img/estadios/201/347201_estadio_do_rio_ave_futebol_clube_arcos_.jpg.jpg';

export function RioAveJerseyIcon({ size = 28 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <Defs>
        <ClipPath id="rioAveJerseyClip">
          <Path d="M18 9 L26 5 C28.5 9, 35.5 9, 38 5 L46 9 L58 19 L51 28 L45 24 L45 57 L19 57 L19 24 L13 28 L6 19 Z" />
        </ClipPath>
      </Defs>
      <G clipPath="url(#rioAveJerseyClip)">
        <Rect x="0" y="0" width="64" height="64" fill="#FFFFFF" />
        <Rect x="20" y="0" width="7" height="64" fill="#008751" />
        <Rect x="37" y="0" width="7" height="64" fill="#008751" />
        <Rect x="4" y="16" width="12" height="14" fill="#008751" />
        <Rect x="48" y="16" width="12" height="14" fill="#008751" />
      </G>
      <Path
        d="M18 9 L26 5 C28.5 9, 35.5 9, 38 5 L46 9 L58 19 L51 28 L45 24 L45 57 L19 57 L19 24 L13 28 L6 19 Z"
        stroke="#008751"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <Path
        d="M25.5 5.5 C28.5 10.5, 35.5 10.5, 38.5 5.5"
        stroke="#008751"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </Svg>
  );
}

const PlayerAvatar = memo(function PlayerAvatar({ name, photo, number, isDark }) {
  const [imgFailed, setImgFailed] = useState(false);

  const initials = (name || 'RA')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  return (
    <View style={styles.avatarContainer}>
      <View style={[styles.avatarCircle, !isDark && styles.avatarCircleLight]}>
        {photo && !imgFailed ? (
          <Image
            source={{ uri: photo }}
            style={styles.avatarImage}
            resizeMode="cover"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <Text style={[styles.avatarInitials, !isDark && styles.avatarInitialsLight]}>
            {initials || 'RA'}
          </Text>
        )}
      </View>
      {number !== null && number !== undefined && (
        <View style={[styles.jerseyMiniBadge, !isDark && styles.jerseyMiniBadgeLight]}>
          <Text style={styles.jerseyMiniText}>{number}</Text>
        </View>
      )}
    </View>
  );
});

const POS_FILTERS = [
  { id: 'all', label: 'Todos' },
  { id: 'Guarda-Redes', label: 'GR' },
  { id: 'Defesas', label: 'DEF' },
  { id: 'Médios', label: 'MED' },
  { id: 'Avançados', label: 'AVA' },
];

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
            <View style={styles.offlineNotice}>
              <WifiOff size={13} color="#FFB74D" />
              <Text style={styles.offlineNoticeText}>
                A exibir plantel guardado em cache.
              </Text>
              <TouchableOpacity onPress={() => loadRoster(true)} activeOpacity={0.7}>
                <Text style={styles.offlineRetryText}>Tentar de novo</Text>
              </TouchableOpacity>
            </View>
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
    backgroundColor: '#060907',
    borderWidth: 0,
    overflow: 'hidden',
  },
  cardLight: {
    backgroundColor: '#F5F9F6',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: Platform.OS === 'ios' ? 54 : 20,
    ...Platform.select({
      web: {
        paddingTop: 'max(20px, calc(env(safe-area-inset-top, 0px) + 12px))',
      },
    }),
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  headerLight: {
    borderBottomColor: 'rgba(0, 135, 81, 0.12)',
  },
  filterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.06)',
  },
  filterBarLight: {
    borderBottomColor: 'rgba(0, 135, 81, 0.10)',
  },
  filterPill: {
    flex: 1,
    minHeight: 36,
    paddingVertical: 7,
    borderRadius: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000000',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.38)',
  },
  filterPillLight: {
    backgroundColor: '#F3F8F5',
    borderColor: 'rgba(0, 135, 81, 0.28)',
  },
  filterPillActive: {
    backgroundColor: '#00E676',
    borderColor: '#031008',
    ...Platform.select({
      web: { boxShadow: '3px 3px 0 #00C853' },
    }),
  },
  filterPillText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#B8C8BF',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  filterPillTextLight: {
    color: '#4A5D53',
  },
  filterPillTextActive: {
    color: '#031008',
    fontWeight: '900',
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
    borderRadius: 4,
    backgroundColor: 'rgba(0, 135, 81, 0.24)',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.48)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIconBoxLight: {
    backgroundColor: '#EBF7F0',
    borderColor: '#008751',
  },
  title: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 19,
    fontWeight: '400',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  subtitle: {
    fontFamily: RETRO_FONTS.mono,
    color: '#B8C8BF',
    fontSize: 10.5,
    marginTop: 1,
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
    borderRadius: 4,
    backgroundColor: '#000000',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  refreshBtnLight: {
    backgroundColor: '#EDF5F0',
    borderColor: '#008751',
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 4,
    backgroundColor: '#0B110D',
    borderWidth: 1.5,
    borderColor: 'rgba(242, 239, 230, 0.24)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnLight: {
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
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
  body: {
    flexGrow: 1,
  },
  bodyContent: {
    padding: 16,
    paddingBottom: Platform.OS === 'ios' ? 38 : 28,
    ...Platform.select({
      web: {
        paddingBottom: 'max(28px, calc(env(safe-area-inset-bottom, 0px) + 20px))',
      },
    }),
    gap: 16,
  },
  bodyContentCompact: {
    paddingHorizontal: 12,
    gap: 14,
  },
  groupBlock: {
    gap: 8,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  groupTitle: {
    fontFamily: RETRO_FONTS.display,
    color: '#00E676',
    fontSize: 16,
    fontWeight: '400',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  groupTitleLight: {
    color: '#008751',
  },
  playersList: {
    gap: 8,
  },
  playersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },
  playerGridCard: {
    width: '48.5%',
    alignItems: 'center',
    backgroundColor: '#0B110D',
    borderWidth: 1.5,
    borderColor: 'rgba(242, 239, 230, 0.16)',
    borderRadius: 4,
    paddingTop: 14,
    paddingBottom: 12,
    paddingHorizontal: 10,
    gap: 8,
    position: 'relative',
    ...Platform.select({
      web: { boxShadow: '3px 3px 0 rgba(0, 135, 81, 0.42)' },
    }),
  },
  playerGridCardFull: {
    width: '100%',
  },
  headCoachCard: {
    backgroundColor: '#0B110D',
    borderWidth: 2,
    borderColor: '#00E676',
    paddingTop: 18,
    paddingBottom: 15,
    marginBottom: 2,
    ...Platform.select({
      web: {
        boxShadow: '4px 4px 0 #008751',
      },
      default: {
        shadowColor: '#008751',
        shadowOffset: { width: 3, height: 3 },
        shadowOpacity: 0.85,
        shadowRadius: 0,
        elevation: 5,
      },
    }),
  },
  headCoachCardLight: {
    backgroundColor: '#F2FBF6',
    borderColor: 'rgba(0, 135, 81, 0.36)',
  },
  headCoachBadge: {
    backgroundColor: 'rgba(0, 230, 118, 0.22)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.45)',
    paddingHorizontal: 8,
  },
  headCoachBadgeLight: {
    backgroundColor: '#DFF4E8',
    borderColor: 'rgba(0, 135, 81, 0.3)',
  },
  headCoachBadgeText: {
    color: '#00E676',
    letterSpacing: 0.4,
  },
  headCoachName: {
    fontSize: 18,
    fontWeight: '900',
  },
  headCoachRole: {
    fontFamily: RETRO_FONTS.mono,
    fontSize: 11,
    fontWeight: '700',
    color: '#00E676',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  playerGridCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(0, 135, 81, 0.28)',
  },
  gridPosBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.42)',
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
  },
  gridPlayerInfo: {
    width: '100%',
    alignItems: 'center',
    gap: 2,
  },
  gridPlayerName: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 15,
    fontWeight: '400',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  gridPlayerNat: {
    fontFamily: RETRO_FONTS.mono,
    color: '#B8C8BF',
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B110D',
    borderWidth: 1.5,
    borderColor: 'rgba(242, 239, 230, 0.16)',
    borderRadius: 4,
    paddingVertical: 9,
    paddingHorizontal: 11,
    gap: 12,
    ...Platform.select({
      web: { boxShadow: '3px 3px 0 rgba(0, 135, 81, 0.42)' },
    }),
  },
  playerRowLight: {
    backgroundColor: '#F6FAF7',
    borderColor: 'rgba(0, 135, 81, 0.14)',
  },
  avatarContainer: {
    position: 'relative',
    width: 44,
    height: 44,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 135, 81, 0.2)',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarCircleLight: {
    backgroundColor: '#E3F3EA',
    borderColor: 'rgba(0, 135, 81, 0.35)',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    ...Platform.select({
      web: {
        objectPosition: 'top center',
      },
    }),
  },
  avatarInitials: {
    color: '#00E676',
    fontSize: 13.5,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  avatarInitialsLight: {
    color: '#008751',
  },
  jerseyMiniBadge: {
    position: 'absolute',
    right: -3,
    bottom: -2,
    minWidth: 19,
    height: 19,
    borderRadius: 2,
    paddingHorizontal: 4,
    backgroundColor: '#00E676',
    borderWidth: 1.5,
    borderColor: '#031008',
    alignItems: 'center',
    justifyContent: 'center',
  },
  jerseyMiniBadgeLight: {
    backgroundColor: '#008751',
    borderColor: '#FFFFFF',
  },
  jerseyMiniText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#031008',
    fontSize: 9.5,
    fontWeight: '900',
  },
  playerInfo: {
    flex: 1,
  },
  playerName: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 15.5,
    fontWeight: '400',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  playerNat: {
    fontFamily: RETRO_FONTS.mono,
    color: '#B8C8BF',
    fontSize: 10,
    marginTop: 1,
  },
  posPill: {
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.35)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 2,
  },
  posPillLight: {
    backgroundColor: '#E7EFEA',
    borderColor: 'rgba(0, 135, 81, 0.25)',
  },
  posText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  posTextLight: {
    color: '#3D5448',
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
  footerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  footerInfoText: {
    color: '#8FA89B',
    fontSize: 11.5,
    fontWeight: '600',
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
  mainTabsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
    backgroundColor: 'rgba(0, 0, 0, 0.14)',
  },
  mainTabsRowLight: {
    backgroundColor: '#FFFFFF',
    borderBottomColor: 'rgba(0, 135, 81, 0.12)',
  },
  mainTabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 2,
    backgroundColor: '#0B110D',
    borderWidth: 1.5,
    borderColor: 'rgba(242, 239, 230, 0.2)',
  },
  mainTabBtnLight: {
    backgroundColor: '#EFF5F1',
    borderColor: 'rgba(0, 135, 81, 0.28)',
  },
  mainTabBtnActive: {
    ...RETRO_UI.btnPrimary,
  },
  mainTabText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#B8C8BF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  mainTabTextLight: {
    color: '#475569',
  },
  mainTabTextActive: {
    color: '#031008',
    fontWeight: '900',
  },
  topValuePill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 2,
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.42)',
  },
  topValuePillLight: {
    backgroundColor: '#E8F7F0',
    borderColor: 'rgba(0, 135, 78, 0.25)',
  },
  topValueText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },
  statBox: {
    width: '23%',
    minWidth: 70,
    paddingVertical: 11,
    paddingHorizontal: 6,
    borderRadius: 4,
    backgroundColor: '#0B110D',
    borderWidth: 1.5,
    borderColor: 'rgba(242, 239, 230, 0.16)',
    alignItems: 'center',
    gap: 2,
    ...Platform.select({
      web: { boxShadow: '3px 3px 0 rgba(0, 135, 81, 0.4)' },
    }),
  },
  statBoxWide: {
    width: '48.5%',
  },
  statBoxLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(0, 135, 81, 0.28)',
  },
  statBoxVal: {
    fontFamily: RETRO_FONTS.display,
    color: '#00E676',
    fontSize: 19,
    fontWeight: '400',
    letterSpacing: 0.6,
  },
  statBoxLabel: {
    fontFamily: RETRO_FONTS.mono,
    color: '#B8C8BF',
    fontSize: 9.5,
    fontWeight: '700',
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  dgRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 4,
    backgroundColor: '#0B110D',
    borderWidth: 1.5,
    borderColor: 'rgba(242, 239, 230, 0.16)',
  },
  dgLabel: {
    fontFamily: RETRO_FONTS.mono,
    color: '#B8C8BF',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    flexShrink: 0,
  },
  dgVal: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 15,
    fontWeight: '400',
    letterSpacing: 0.6,
    flexShrink: 1,
    textAlign: 'right',
  },
  kpiHeroRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  kpiHeroCard: {
    flex: 1,
    backgroundColor: '#0B110D',
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.42)',
    paddingVertical: 14,
    paddingHorizontal: 14,
    alignItems: 'center',
    gap: 3,
    ...Platform.select({
      web: { boxShadow: '4px 4px 0 #008751' },
    }),
  },
  kpiHeroCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#008751',
  },
  kpiHeroLabel: {
    fontFamily: RETRO_FONTS.mono,
    color: '#B8C8BF',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  kpiHeroValue: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 30,
    fontWeight: '400',
    letterSpacing: 1,
  },
  kpiHeroValueAccent: {
    fontFamily: RETRO_FONTS.display,
    color: '#00E676',
    fontSize: 30,
    fontWeight: '400',
    letterSpacing: 1,
  },
  kpiHeroValueAccentLight: {
    color: '#008751',
  },
  ligaUnifiedCard: {
    backgroundColor: '#0B110D',
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: 'rgba(242, 239, 230, 0.16)',
    padding: 14,
    gap: 10,
    ...Platform.select({
      web: { boxShadow: '4px 4px 0 rgba(0, 135, 81, 0.4)' },
    }),
  },
  ligaUnifiedCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(0, 135, 81, 0.28)',
  },
  wdlHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  wdlLegendText: {
    fontFamily: RETRO_FONTS.mono,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  wdlBarTrack: {
    height: 8,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    flexDirection: 'row',
    overflow: 'hidden',
    gap: 2,
  },
  wdlBarTrackLight: {
    backgroundColor: '#E5EFE9',
  },
  wdlSeg: {
    height: '100%',
    borderRadius: 1,
  },
  ligaDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    marginVertical: 2,
  },
  ligaDividerLight: {
    backgroundColor: 'rgba(15, 31, 22, 0.07)',
  },
  ligaBottomStrip: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ligaBottomCol: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  ligaBottomVal: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 19,
    fontWeight: '400',
    letterSpacing: 0.6,
  },
  ligaBottomLabel: {
    fontFamily: RETRO_FONTS.mono,
    color: '#B8C8BF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  ligaVertSep: {
    width: 1,
    height: 26,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  ligaVertSepLight: {
    backgroundColor: 'rgba(15, 31, 22, 0.08)',
  },
  clubGroupedCard: {
    backgroundColor: '#000000',
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.55)',
    overflow: 'hidden',
    ...Platform.select({
      web: { boxShadow: '4px 4px 0 #00C853' },
    }),
  },
  clubGroupedCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(15, 31, 22, 0.08)',
  },
  clubGroupedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 13,
    paddingHorizontal: 15,
  },
  clubRowBorderDark: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.06)',
  },
  clubRowBorderLight: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(15, 31, 22, 0.06)',
  },
  zzLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...RETRO_UI.btnPrimary,
    paddingVertical: 13,
    marginTop: 6,
    marginBottom: 12,
  },
  zzLinkBtnText: {
    ...RETRO_UI.btnPrimaryText,
    fontSize: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 4,
    backgroundColor: '#000000',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuList: {
    gap: 12,
    paddingTop: 6,
  },
  menuCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 18,
    backgroundColor: '#121E17',
    borderWidth: 1,
    borderColor: 'rgba(0, 168, 89, 0.25)',
  },
  menuCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(0, 135, 81, 0.16)',
  },
  menuIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuTitle: {
    color: '#FFFFFF',
    fontSize: 16.5,
    fontWeight: '800',
  },
  menuSub: {
    color: '#8FA89B',
    fontSize: 12,
    marginTop: 2,
    lineHeight: 16,
  },
  bentoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
    paddingTop: 6,
  },
  bentoCardWrap: {
    width: '48.2%',
    borderRadius: 4,
    overflow: 'visible',
  },
  bentoCard: {
    padding: 13,
    borderRadius: 4,
    backgroundColor: '#000000',
    borderWidth: 2,
    borderColor: '#4D6156',
    minHeight: 114,
    justifyContent: 'space-between',
    gap: 8,
    ...Platform.select({
      web: {
        boxShadow: '4px 4px 0 #008751',
      },
      default: {
        shadowColor: '#008751',
        shadowOffset: { width: 3, height: 3 },
        shadowOpacity: 0.9,
        shadowRadius: 0,
        elevation: 6,
      },
    }),
  },
  bentoCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#BCC7C0',
    borderWidth: 2,
    ...Platform.select({
      web: { boxShadow: '4px 4px 0 #008751' },
      default: { shadowColor: '#008751' },
    }),
  },
  bentoTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bentoIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 4,
    backgroundColor: 'transparent',
    borderWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bentoIconWrapLight: {
    backgroundColor: 'transparent',
    borderWidth: 0,
  },
  bentoCountPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 2,
    borderWidth: 1,
  },
  bentoCountText: {
    fontFamily: RETRO_FONTS.mono,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  bentoBody: {
    gap: 4,
  },
  bentoTitle: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 18,
    fontWeight: '400',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  bentoTitleCompact: {
    fontSize: 15.5,
    lineHeight: 18,
  },
  bentoSub: {
    color: '#9FB3A7',
    fontSize: 11.5,
    lineHeight: 16,
  },
  bentoFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  bentoOpenText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  stadiumOuterCard: {
    marginTop: 26,
    backgroundColor: '#000000',
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#4D6156',
    padding: 12,
    gap: 10,
    ...Platform.select({
      web: {
        boxShadow: '4px 4px 0 #008751',
      },
      default: {
        shadowColor: '#008751',
        shadowOffset: { width: 3, height: 3 },
        shadowOpacity: 0.9,
        shadowRadius: 0,
        elevation: 6,
      },
    }),
  },
  stadiumOuterCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#BCC7C0',
    borderWidth: 2,
    ...Platform.select({
      web: { boxShadow: '4px 4px 0 #008751' },
      default: { shadowColor: '#008751' },
    }),
  },
  stadiumOuterCardCompact: {
    marginTop: 16,
  },
  stadiumTopHeader: {
    gap: 5,
  },
  stadiumTopAccent: {
    width: 44,
    height: 3.5,
    borderRadius: 1,
    backgroundColor: '#00E676',
  },
  stadiumSectionLabel: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 16,
    fontWeight: '400',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  stadiumImageWrap: {
    height: 185,
    borderRadius: 2,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    backgroundColor: '#060907',
  },
  stadiumOverlayContent: {
    padding: 14,
    gap: 6,
  },
  stadiumTitle: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 19,
    fontWeight: '400',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    lineHeight: 22,
  },
  stadiumLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  ptFlag: {
    borderRadius: 2,
    overflow: 'hidden',
  },
  stadiumLocationText: {
    color: '#E2ECE6',
    fontSize: 12.5,
    fontWeight: '700',
  },
  stadiumMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.14)',
  },
  stadiumMetaCol: {
    flex: 1,
    gap: 1,
  },
  stadiumMetaLabel: {
    fontFamily: RETRO_FONTS.mono,
    color: '#B8C8BF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  stadiumMetaValue: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 15,
    fontWeight: '400',
    letterSpacing: 0.5,
  },
  personOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.78)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    zIndex: 50,
  },
  personCard: {
    width: '100%',
    maxWidth: 380,
    maxHeight: '88%',
    borderRadius: 4,
    padding: 22,
    backgroundColor: '#060907',
    borderWidth: 2,
    borderColor: 'rgba(0, 230, 118, 0.5)',
    alignItems: 'center',
    gap: 10,
    position: 'relative',
    ...Platform.select({
      web: { boxShadow: '6px 6px 0 #008751' },
    }),
  },
  personCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#008751',
  },
  personCloseBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 34,
    height: 34,
    borderRadius: 4,
    backgroundColor: '#0B110D',
    borderWidth: 1.5,
    borderColor: 'rgba(242, 239, 230, 0.24)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  personAvatarWrap: {
    position: 'relative',
    marginTop: 6,
  },
  personAvatarImg: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#0A120D',
    borderWidth: 2.5,
    borderColor: '#34D399',
  },
  personAvatarFallback: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#14261B',
    borderWidth: 2.5,
    borderColor: '#34D399',
    alignItems: 'center',
    justifyContent: 'center',
  },
  personAvatarInitials: {
    color: '#34D399',
    fontSize: 28,
    fontWeight: '900',
  },
  personNumBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    backgroundColor: '#008751',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#101B14',
  },
  personNumText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '900',
  },
  personName: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 23,
    fontWeight: '400',
    letterSpacing: 1,
    textTransform: 'uppercase',
    textAlign: 'center',
    marginTop: 4,
  },
  personRolePill: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.42)',
  },
  personRoleText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  personStatsGrid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 8,
    marginTop: 6,
  },
  personStatBox: {
    width: '48.5%',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 14,
    backgroundColor: '#16241B',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    gap: 2,
  },
  personStatVal: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    textAlign: 'center',
  },
  personStatLabel: {
    color: '#8FA89B',
    fontSize: 10.5,
    fontWeight: '600',
  },
});

export default memo(PlantelModal);
