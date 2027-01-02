import React, { useState, useEffect, useRef, useCallback, memo } from 'react';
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
} from 'react-native';
import {
  X,
  Calendar as CalendarIcon,
  MapPin,
  RefreshCw,
} from 'lucide-react-native';
import { COLORS, DARK_ICON_BOX, LIGHT_ICON_BOX, RETRO_FONTS, RETRO_UI } from '../theme/colors';
import ClubBadge from './ClubBadge';
import SwipeDownSheet from './SwipeDownSheet';
import LiquidGlassSurface from './LiquidGlassSurface';
import SkeletonLoader from './SkeletonLoader';
import StaggerItem from './StaggerItem';
import OfflineNotice from './OfflineNotice';
import { fetchLiveSchedule as fetchLiveUpcomingFromService } from '../services/matchesService';

// Fallback inicial com jogos reais da época 2026/2027
const FALLBACK_UPCOMING = [
  {
    id: 'fix-2',
    date: '2026-09-19T17:00:00Z',
    competition: 'Liga Portugal Betclic',
    round: '7.ª Jornada',
    homeTeam: 'FC Alverca',
    homeLogo: 'https://a.espncdn.com/i/teamlogos/soccer/500/21613.png',
    awayTeam: 'Rio Ave FC',
    awayLogo: 'https://a.espncdn.com/i/teamlogos/soccer/500/3822.png',
    isHome: false,
    venue: 'Complexo Desportivo FC Alverca',
    city: 'Alverca',
  },
  {
    id: 'fix-3',
    date: '2026-10-11T14:30:00Z',
    competition: 'Liga Portugal Betclic',
    round: 'Jornada 8',
    homeTeam: 'Rio Ave FC',
    homeLogo: 'https://a.espncdn.com/i/teamlogos/soccer/500/3822.png',
    awayTeam: 'CD Nacional',
    awayLogo: 'https://a.espncdn.com/i/teamlogos/soccer/500/3828.png',
    isHome: true,
    venue: 'Estádio do Rio Ave FC (Arcos)',
    city: 'Vila do Conde',
  },
  {
    id: 'fix-4',
    date: '2026-10-25T18:00:00Z',
    competition: 'Liga Portugal Betclic',
    round: 'Jornada 9',
    homeTeam: 'Rio Ave FC',
    homeLogo: 'https://a.espncdn.com/i/teamlogos/soccer/500/3822.png',
    awayTeam: 'FC Famalicão',
    awayLogo: 'https://a.espncdn.com/i/teamlogos/soccer/500/18816.png',
    isHome: true,
    venue: 'Estádio do Rio Ave FC (Arcos)',
    city: 'Vila do Conde',
  },
  {
    id: 'fix-5',
    date: '2026-11-01T18:00:00Z',
    competition: 'Liga Portugal Betclic',
    round: 'Jornada 10',
    homeTeam: 'Académico de Viseu',
    homeLogo: null,
    awayTeam: 'Rio Ave FC',
    awayLogo: 'https://a.espncdn.com/i/teamlogos/soccer/500/3822.png',
    isHome: false,
    venue: 'Estádio do Fontelo',
    city: 'Viseu',
  },
];

function TeamLogo({ logoUrl, teamName, isRioAve }) {
  const [hasError, setHasError] = useState(false);

  if (!logoUrl || hasError) {
    return <ClubBadge name={teamName} size="xs" style={styles.badgeMargin} />;
  }

  return (
    <View style={[styles.teamLogoBox, isRioAve && styles.teamLogoBoxRioAve]}>
      <Image
        source={{ uri: logoUrl }}
        style={styles.teamLogoImg}
        resizeMode="contain"
        onError={() => setHasError(true)}
      />
    </View>
  );
}

function formatDatePt(dateString) {
  if (!dateString) return 'A definir';
  try {
    const d = new Date(dateString);
    const diasSemana = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
    const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const diaSem = diasSemana[d.getDay()];
    const dia = d.getDate();
    const mes = meses[d.getMonth()];
    const ano = d.getFullYear();
    const horas = String(d.getHours()).padStart(2, '0');
    const min = String(d.getMinutes()).padStart(2, '0');
    return {
      full: `${diaSem}, ${dia} ${mes} ${ano}`,
      time: `${horas}:${min}`,
      short: `${dia} ${mes}`,
    };
  } catch (e) {
    return { full: dateString, time: '', short: dateString };
  }
}

function JogosModal({
  visible,
  onClose,
  isDark = true,
}) {
  const [upcomingMatches, setUpcomingMatches] = useState(FALLBACK_UPCOMING);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const isFetchingRef = useRef(false);

  // Rotação do ícone de atualização
  const spinAnim = useRef(new Animated.Value(0)).current;
  const spinLoopRef = useRef(null);

  const startSpin = useCallback(() => {
    if (spinLoopRef.current) spinLoopRef.current.stop();
    spinAnim.setValue(0);
    spinLoopRef.current = Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: Platform.OS !== 'web',
      })
    );
    spinLoopRef.current.start();
  }, [spinAnim]);

  const stopSpin = useCallback(() => {
    if (spinLoopRef.current) {
      spinLoopRef.current.stop();
      spinLoopRef.current = null;
    }
    spinAnim.stopAnimation();
    spinAnim.setValue(0);
  }, [spinAnim]);

  useEffect(() => () => stopSpin(), [stopSpin]);

  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  // Função para buscar próximos jogos usando o serviço partilhado (com cache de 60s)
  const fetchLiveSchedule = useCallback(async (isManual = false) => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;
    setIsLoading(true);
    if (isManual) startSpin();

    try {
      const matches = await fetchLiveUpcomingFromService(isManual);
      if (Array.isArray(matches) && matches.length > 0) {
        setLastUpdated(new Date());
        setUpcomingMatches(
          matches.map((m) => ({
            id: m.id,
            date: m.rawDate || m.date,
            competition: m.competition || 'Liga Portugal Betclic',
            round: m.round,
            homeTeam: m.homeTeam?.name || 'Rio Ave FC',
            homeLogo: m.homeTeam?.logo || null,
            awayTeam: m.awayTeam?.name || 'Adversário',
            awayLogo: m.awayTeam?.logo || null,
            isHome: m.isHome,
            venue: m.venue,
            city: m.city,
          }))
        );
      }
      setFetchError(false);
    } catch (err) {
      console.warn('Erro ao atualizar jogos em direto:', err);
      setFetchError(true);
    } finally {
      isFetchingRef.current = false;
      setIsLoading(false);
      stopSpin();
    }
  }, [startSpin, stopSpin]);

  useEffect(() => {
    if (visible) {
      fetchLiveSchedule(false);
      const intervalId = setInterval(() => {
        fetchLiveSchedule(false);
      }, 60000);

      return () => clearInterval(intervalId);
    }
  }, [visible, fetchLiveSchedule]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={[styles.overlay, !isDark && styles.overlayLight]}>
        <SwipeDownSheet
          onDismiss={onClose}
          isDark={isDark}
          showHandle={false}
          style={[styles.container, !isDark && styles.containerLight]}
        >
          {/* Brilho radial verde subtil no topo (igual a Magazine / Eventos) */}
          <View
            style={[styles.topRadialGlow, !isDark && styles.topRadialGlowLight]}
            pointerEvents="none"
          />

          {/* Cabeçalho Glass + Tipografia Retro-Ultra (igual a Magazine / Eventos) */}
          <View style={[styles.header, !isDark && styles.headerLight]}>
            <View style={styles.grabberWrap}>
              <View style={[styles.grabberPill, !isDark && styles.grabberPillLight]} />
            </View>
            <View style={styles.headerTopRow}>
              <View style={styles.headerLeft}>
                <LiquidGlassSurface
                  isDark={isDark}
                  variant="button"
                  borderRadius={12}
                  tintColor={isDark ? 'rgba(0, 135, 81, 0.24)' : 'rgba(0, 135, 81, 0.14)'}
                  style={styles.headerIconBox}
                >
                  <CalendarIcon size={18} color={isDark ? '#00E676' : '#008751'} strokeWidth={2.2} />
                </LiquidGlassSurface>
                <View style={styles.headerTextCol}>
                  <Text style={[styles.headerEyebrow, !isDark && styles.headerEyebrowLight]}>
                    LIGA PORTUGAL BETCLIC · 2026/2027
                  </Text>
                  <Text style={[styles.headerTitle, !isDark && styles.textDark]}>
                    Próximos Jogos
                  </Text>
                </View>
              </View>

              <View style={styles.headerRightActions}>
                <View style={[styles.countPill, !isDark && styles.countPillLight]}>
                  <Text style={[styles.countPillText, !isDark && styles.countPillTextLight]}>
                    {upcomingMatches.length} jogos
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => fetchLiveSchedule(true)}
                  activeOpacity={0.7}
                  disabled={isLoading}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  accessibilityRole="button"
                  accessibilityLabel="Atualizar calendário oficial"
                >
                  <LiquidGlassSurface
                    isDark={isDark}
                    variant="button"
                    borderRadius={10}
                    isInteractive
                    style={styles.refreshBtn}
                  >
                    <Animated.View style={[styles.spinIconWrap, { transform: [{ rotate: spin }] }]}>
                      <RefreshCw size={15} color={isDark ? '#00E676' : '#008751'} />
                    </Animated.View>
                  </LiquidGlassSurface>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={onClose}
                  activeOpacity={0.7}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  accessibilityRole="button"
                  accessibilityLabel="Fechar Jogos"
                >
                  <LiquidGlassSurface
                    isDark={isDark}
                    variant="button"
                    borderRadius={10}
                    isInteractive
                    style={styles.closeBtn}
                  >
                    <X size={17} color={isDark ? '#F2EFE6' : '#0E1712'} strokeWidth={2.2} />
                  </LiquidGlassSurface>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Aviso Offline se houver erro de rede */}
          {fetchError && (
            <OfflineNotice
              message="A exibir calendário guardado em cache."
              onRetry={() => fetchLiveSchedule(true)}
              isDark={isDark}
            />
          )}

          {/* Conteúdo Principal com Scroll */}
          <ScrollView
            style={styles.scrollBody}
            contentContainerStyle={styles.scrollBodyContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            removeClippedSubviews={Platform.OS !== 'web'}
            bounces
            overScrollMode="always"
          >
            {/* LISTA DE PRÓXIMOS JOGOS */}
            {isLoading && upcomingMatches.length === 0 ? (
              <SkeletonLoader isDark={isDark} variant="list" count={4} />
            ) : (
            <View>
                {upcomingMatches.map((m, idx) => {
                  const dateInfo = formatDatePt(m.date);

                  return (
                    <StaggerItem key={m.id} index={idx} step={50}>
                    <LiquidGlassSurface
                      isDark={isDark}
                      variant="card"
                      borderRadius={18}
                      tintColor={
                        m.isHome
                          ? isDark
                            ? 'rgba(0, 135, 81, 0.14)'
                            : 'rgba(0, 135, 81, 0.06)'
                          : undefined
                      }
                      style={[
                        styles.matchCard,
                        m.isHome && styles.matchCardHome,
                        !isDark && m.isHome && styles.matchCardHomeLight,
                      ]}
                    >
                      {/* Topo do Card */}
                      <View style={styles.cardHeaderRow}>
                        <Text style={[styles.cardCompTitle, !isDark && styles.textMutedDark]}>
                          {m.competition} · {m.round}
                        </Text>
                        <View
                          style={[
                            styles.homeAwayBadge,
                            m.isHome ? styles.homeBadge : styles.awayBadge,
                          ]}
                        >
                          <Text
                            style={[
                              styles.homeAwayBadgeText,
                              m.isHome ? styles.homeBadgeText : styles.awayBadgeText,
                            ]}
                          >
                            {m.isHome ? 'CASA (ARCOS)' : 'DESLOCAÇÃO (FORA)'}
                          </Text>
                        </View>
                      </View>

                      {/* Confronto Central */}
                      <View style={styles.matchTeamsRow}>
                        {/* Equipa Casa */}
                        <View style={styles.teamColumn}>
                          <TeamLogo
                            logoUrl={m.homeLogo}
                            teamName={m.homeTeam}
                            isRioAve={m.isHome}
                          />
                          <Text
                            style={[
                              styles.teamNameLabel,
                              !isDark && styles.textDark,
                              m.isHome && styles.teamNameRioAve,
                            ]}
                            numberOfLines={1}
                          >
                            {m.homeTeam}
                          </Text>
                        </View>

                        {/* Indicador VS */}
                        <View style={styles.vsContainer}>
                          <View style={[styles.vsBadge, !isDark && styles.vsBadgeLight]}>
                            <Text style={styles.vsBadgeText}>VS</Text>
                          </View>
                          {dateInfo.time ? (
                            <Text style={[styles.vsTimeText, !isDark && styles.textMutedDark]}>
                              {dateInfo.time}
                            </Text>
                          ) : null}
                        </View>

                        {/* Equipa Fora */}
                        <View style={styles.teamColumn}>
                          <TeamLogo
                            logoUrl={m.awayLogo}
                            teamName={m.awayTeam}
                            isRioAve={!m.isHome}
                          />
                          <Text
                            style={[
                              styles.teamNameLabel,
                              !isDark && styles.textDark,
                              !m.isHome && styles.teamNameRioAve,
                            ]}
                            numberOfLines={1}
                          >
                            {m.awayTeam}
                          </Text>
                        </View>
                      </View>

                      {/* Informações de Local e Data */}
                      <View style={[styles.matchMetaRow, !isDark && styles.matchMetaRowLight]}>
                        <View style={styles.metaItem}>
                          <CalendarIcon size={13} color={isDark ? COLORS.primaryLight : '#00874E'} />
                          <Text style={[styles.metaText, !isDark && styles.textDark]}>
                            {dateInfo.full}
                          </Text>
                        </View>

                        <View style={styles.metaItem}>
                          <MapPin size={13} color={isDark ? COLORS.textMuted : '#7A8E83'} />
                          <Text
                            style={[styles.metaText, !isDark && styles.textMutedDark]}
                            numberOfLines={1}
                          >
                            {m.venue}
                          </Text>
                        </View>
                      </View>
                    </LiquidGlassSurface>
                    </StaggerItem>
                  );
                })}
              </View>
            )}

            {lastUpdated && (
              <Text
                style={{
                  textAlign: 'center',
                  fontSize: 11,
                  color: isDark ? 'rgba(242, 239, 230, 0.5)' : 'rgba(15, 23, 42, 0.5)',
                  marginTop: 12,
                }}
              >
                Atualizado às{' '}
                {lastUpdated.toLocaleTimeString('pt-PT', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            )}

            <View style={{ height: 28 }} />
          </ScrollView>
        </SwipeDownSheet>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(6, 10, 8, 0.85)',
  },
  overlayLight: {
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  container: {
    flex: 1,
    height: '100%',
    width: '100%',
    backgroundColor: '#090D0B',
    overflow: 'hidden',
    position: 'relative',
  },
  containerLight: {
    backgroundColor: '#F4F9F6',
  },
  topRadialGlow: {
    position: 'absolute',
    top: -40,
    left: 0,
    right: 0,
    height: 260,
    zIndex: 0,
    ...Platform.select({
      web: {
        backgroundImage: 'radial-gradient(ellipse at top, rgba(16, 185, 129, 0.14), transparent 65%)',
      },
      default: {
        backgroundColor: 'rgba(16, 185, 129, 0.05)',
      },
    }),
  },
  topRadialGlowLight: {
    ...Platform.select({
      web: {
        backgroundImage: 'radial-gradient(ellipse at top, rgba(16, 185, 129, 0.14), transparent 65%)',
      },
      default: {
        backgroundColor: 'rgba(16, 185, 129, 0.06)',
      },
    }),
  },
  grabberWrap: {
    alignItems: 'center',
    marginBottom: 10,
  },
  grabberPill: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  grabberPillLight: {
    backgroundColor: 'rgba(15, 31, 22, 0.16)',
  },
  header: {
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
    borderBottomColor: 'rgba(242, 239, 230, 0.12)',
    zIndex: 2,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  headerTextCol: {
    flexShrink: 1,
    minWidth: 0,
  },
  headerEyebrow: {
    fontFamily: RETRO_FONTS.mono,
    color: '#10B981',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    marginBottom: 1,
  },
  headerEyebrowLight: {
    color: '#008751',
  },
  countPill: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
  },
  countPillLight: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderColor: 'rgba(16, 185, 129, 0.32)',
  },
  countPillText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#10B981',
    fontSize: 9.5,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  countPillTextLight: {
    color: '#008751',
  },
  headerLight: {
    backgroundColor: '#FFFFFF',
    borderBottomColor: '#008751',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerIconBox: {
    width: 38,
    height: 38,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    ...DARK_ICON_BOX,
  },
  headerIconBoxLight: {
    ...LIGHT_ICON_BOX,
  },
  headerTitle: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 19,
    fontWeight: '400',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    ...Platform.select({
      web: { textShadow: '2px 2px 0 #008751' },
    }),
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.45)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 2,
  },
  liveBadgeLight: {
    backgroundColor: 'rgba(0, 135, 78, 0.1)',
    borderColor: 'rgba(0, 135, 78, 0.3)',
  },
  liveDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: COLORS.primaryLight,
  },
  liveBadgeText: {
    color: COLORS.primaryLight,
    fontSize: 8.5,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  subTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  headerSubtitle: {
    color: COLORS.primaryLight,
    fontSize: 11,
    fontWeight: '700',
  },
  headerSubtitleLight: {
    color: '#00874E',
  },
  dotSeparator: {
    color: COLORS.textMuted,
    fontSize: 10,
  },
  lastUpdatedText: {
    color: COLORS.textMuted,
    fontSize: 10.5,
    fontWeight: '500',
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  spinIconWrap: {
    width: 14,
    height: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  refreshBtn: {
    width: 32,
    height: 32,
    borderRadius: 4,
    backgroundColor: '#0B110D',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  refreshBtnLight: {
    backgroundColor: '#EDF5F0',
    borderColor: '#008751',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 4,
    backgroundColor: '#0B110D',
    borderWidth: 1.5,
    borderColor: 'rgba(242, 239, 230, 0.24)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnLight: {
    backgroundColor: '#F0F4F2',
    borderColor: 'rgba(0, 0, 0, 0.08)',
  },
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 8,
    backgroundColor: '#111A14',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.06)',
  },
  tabBarLight: {
    backgroundColor: '#F4F7F5',
    borderBottomColor: 'rgba(0, 135, 78, 0.1)',
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 2,
    backgroundColor: '#0B110D',
    borderWidth: 1.5,
    borderColor: 'rgba(242, 239, 230, 0.18)',
  },
  tabBtnLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(0, 135, 81, 0.25)',
  },
  tabBtnActive: {
    backgroundColor: '#00E676',
    borderColor: '#031008',
    ...Platform.select({
      web: { boxShadow: '3px 3px 0 #008751' },
    }),
  },
  tabBtnActiveLight: {
    backgroundColor: '#008751',
    borderColor: '#031008',
  },
  tabText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#B8C8BF',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  tabTextLight: {
    color: '#556A5E',
  },
  tabTextActive: {
    color: '#031008',
    fontWeight: '900',
  },
  tabTextActiveLight: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
  scrollBody: {
    paddingHorizontal: 14,
    paddingTop: 12,
  },
  scrollBodyContent: {
    paddingBottom: 16,
  },
  matchCard: {
    backgroundColor: '#0B110D',
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: 'rgba(242, 239, 230, 0.16)',
    padding: 14,
    marginBottom: 12,
    ...Platform.select({
      web: { boxShadow: '4px 4px 0 rgba(0, 135, 81, 0.4)' },
    }),
  },
  matchCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(0, 135, 78, 0.15)',
    ...Platform.select({
      web: {
        boxShadow: '0 2px 10px rgba(0, 0, 0, 0.04)',
      },
    }),
  },
  matchCardHome: {
    borderColor: 'rgba(0, 179, 104, 0.35)',
  },
  matchCardHomeLight: {
    borderColor: 'rgba(0, 135, 78, 0.25)',
  },
  matchCardWin: {
    borderColor: 'rgba(0, 200, 83, 0.35)',
  },
  matchCardWinLight: {
    borderColor: 'rgba(0, 200, 83, 0.25)',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  cardCompTitle: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  homeAwayBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
  },
  homeBadge: {
    backgroundColor: 'rgba(0, 179, 104, 0.2)',
  },
  homeBadgeText: {
    color: COLORS.primaryLight,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  awayBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  awayBadgeText: {
    color: COLORS.textSecondary,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  matchTeamsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  teamColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  teamLogoBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#101713',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    overflow: 'hidden',
  },
  teamLogoBoxRioAve: {
    backgroundColor: 'rgba(0, 179, 104, 0.2)',
    borderColor: '#00B368',
  },
  teamLogoImg: {
    width: 34,
    height: 34,
  },
  badgeMargin: {
    marginBottom: 2,
  },
  teamNameLabel: {
    fontFamily: RETRO_FONTS.mono,
    color: '#F2EFE6',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    textAlign: 'center',
    maxWidth: 100,
  },
  teamNameRioAve: {
    color: COLORS.primaryLight,
    fontWeight: '900',
  },
  vsContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 60,
  },
  vsBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  vsBadgeLight: {
    backgroundColor: '#EDF5F0',
  },
  vsBadgeText: {
    color: COLORS.primaryLight,
    fontSize: 11,
    fontWeight: '900',
  },
  vsTimeText: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '700',
    marginTop: 4,
  },
  scoreContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 70,
  },
  scorePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#060907',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 2,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.42)',
  },
  scoreText: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 20,
    fontWeight: '400',
    letterSpacing: 0.8,
  },
  scoreDivider: {
    color: COLORS.textMuted,
    fontSize: 14,
    fontWeight: '700',
  },
  ftLabel: {
    color: COLORS.textMuted,
    fontSize: 9.5,
    fontWeight: '700',
    marginTop: 4,
  },
  matchMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: '#0F1712',
    borderRadius: 10,
    marginBottom: 10,
  },
  matchMetaRowLight: {
    backgroundColor: '#F7FAF8',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flex: 1,
  },
  metaText: {
    color: COLORS.textSecondary,
    fontSize: 10.5,
    fontWeight: '600',
  },
  cardActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    ...RETRO_UI.btnPrimary,
    paddingVertical: 9,
  },
  cardActionBtnAway: {
    ...RETRO_UI.btnGhost,
    borderColor: 'rgba(0, 230, 118, 0.48)',
  },
  cardActionBtnText: {
    ...RETRO_UI.btnPrimaryText,
    fontSize: 11,
  },
  outcomeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
  },
  outcomeWin: {
    backgroundColor: '#00874E',
  },
  outcomeLoss: {
    backgroundColor: '#C62828',
  },
  outcomeDraw: {
    backgroundColor: '#E65100',
  },
  outcomeText: {
    color: '#FFF',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  textDark: {
    color: '#0E1712',
  },
  textMutedDark: {
    color: '#556A5E',
  },
});

export default memo(JogosModal);
