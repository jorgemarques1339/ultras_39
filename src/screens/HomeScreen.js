import React, { useState, useEffect, useRef, useCallback, useMemo, memo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Pressable,
  Platform,
  AppState,
  Animated,
  Image,
  Linking,
  RefreshControl,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  MapPin,
  Clock,
  Navigation,
  ChevronRight,
  CalendarDays,
  Drum,
  Trophy,
  Lock,
  ShieldCheck,
} from 'lucide-react-native';
import { COLORS, RETRO_FONTS, RETRO_UI } from '../theme/colors';
import { triggerHaptic } from '../utils/haptics';
import { useAlerts } from '../context/AlertsContext';
import { NEXT_MATCH, MATCHDAY_DATA, PAST_RESULTS } from '../data/mockData';
import {
  getNextMatchData,
  fetchLiveSchedule,
  fetchLiveResults,
  fetchLigaStandings,
  fetchMatchStats,
} from '../services/matchesService';
import { fetchRioAveZeroZeroData } from '../services/zerozeroService';
import ClubBadge from '../components/ClubBadge';
import JogosModal from '../components/JogosModal';
import MatchStatsModal from '../components/MatchStatsModal';
import DeslocacaoModal from '../components/DeslocacaoModal';
import PlantelModal from '../components/PlantelModal';
import MagazineModal from '../components/MagazineModal';
import EventosModal, { prefetchEventImages } from '../components/EventosModal';
import ImportantAlertsBanner from '../components/ImportantAlertsBanner';
import MemberPromptCard from '../components/MemberPromptCard';
import TabelaModal from '../components/TabelaModal';
import TicketsSuspendedModal from '../components/TicketsSuspendedModal';
import HomeTicketModal from '../components/HomeTicketModal';
import BecomeMemberModal from '../components/BecomeMemberModal';
import NfcCheckInModal from '../components/NfcCheckInModal';
import ConquistasModal from '../components/ConquistasModal';
import HomeFeedSections from '../components/HomeFeedSections';
import LiquidGlassSurface from '../components/LiquidGlassSurface';
import StaggerItem from '../components/StaggerItem';
import ElasticScrollView from '../components/ElasticScrollView';
import { GlassChantsIcon, GlassEventsIcon } from '../components/QuickShortcutsIcons';
import MatchCenterCarousel, { SAMPLE_MATCH_CENTER_DATA } from '../components/MatchCenterCarousel';
import styles from './home/homeScreenStyles';

function HomeScreen({
  user,
  onScroll,
  onOpenChants,
  onOpenWalletPass,
  onOpenProfile,
  onRecordPresence,
  onPayQuota,
  isDark = true,
  isActive = true,
  isLoggedIn = false,
  onOpenAuth,
}) {
  const { width, height } = useWindowDimensions();
  const isTablet = width >= 650;
  const isSmallScreen = height < 740;
  const isCompactWidth = width < 380;

  // Suspensão temporária da marcação de deslocações pela app (alterar para false para reativar DeslocacaoModal)
  const DESLOCACAO_PURCHASE_SUSPENDED = true;

  // Modo Dia de Jogo: desativado por agora (só será ativo faltando 1 hora para o jogo)
  const isMatchdayActive = false;
  const [jogosModalVisible, setJogosModalVisible] = useState(false);
  const [nfcModalVisible, setNfcModalVisible] = useState(false);
  const [conquistasModalVisible, setConquistasModalVisible] = useState(false);
  const [statsModalMatch, setStatsModalMatch] = useState(null);
  const [deslocacaoModalVisible, setDeslocacaoModalVisible] = useState(false);
  const [ticketsNoticeVisible, setTicketsNoticeVisible] = useState(false);
  const [ticketsNoticeMode, setTicketsNoticeMode] = useState('deslocacao');
  const [homeTicketModalVisible, setHomeTicketModalVisible] = useState(false);
  const [selectedHomeMatch, setSelectedHomeMatch] = useState(null);
  const [becomeMemberModalVisible, setBecomeMemberModalVisible] = useState(false);

  const isBigThreeMatch = useCallback((matchItem) => {
    const names = `${matchItem?.homeTeam?.name || ''} ${matchItem?.awayTeam?.name || ''}`.toLowerCase();
    return names.includes('sporting') || names.includes('porto') || names.includes('benfica');
  }, []);
  const [plantelModalVisible, setPlantelModalVisible] = useState(false);
  const [tabelaModalVisible, setTabelaModalVisible] = useState(false);
  const [galeriaModalVisible, setGaleriaModalVisible] = useState(false);
  const [eventosModalVisible, setEventosModalVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      prefetchEventImages();
    }, 1200);
    return () => clearTimeout(timer);
  }, []);
  const [votedPlayerId, setVotedPlayerId] = useState(null);
  const [motmList, setMotmList] = useState(MATCHDAY_DATA.motmCandidates);
  const [nextMatch, setNextMatch] = useState(NEXT_MATCH);
  const [liveUpcoming, setLiveUpcoming] = useState([]);
  const [liveResults, setLiveResults] = useState(PAST_RESULTS);
  const [refreshing, setRefreshing] = useState(false);
  const { refreshAlerts } = useAlerts();
  const mainScrollRef = useRef(null);
  const hasPrefetchedRef = useRef(false);
  const syncMatchesRef = useRef(null);
  const isActiveRef = useRef(isActive);
  isActiveRef.current = isActive;

  // Carregar dados oficiais do próximo jogo, resultados e pré-carregar Plantel/Tabela em tempo real
  useEffect(() => {
    let isMounted = true;
    let lastSyncTrigger = 0;

    const syncMatches = async (force = false, bypassThrottle = false) => {
      const now = Date.now();
      if (!bypassThrottle && now - lastSyncTrigger < 3000) return;
      lastSyncTrigger = now;

      await Promise.all([
        getNextMatchData(force)
          .then((liveMatch) => {
            if (isMounted && liveMatch) {
              setNextMatch(liveMatch);
            }
          })
          .catch((err) => console.warn('Erro ao atualizar próximo jogo:', err)),

        fetchLiveSchedule(force)
          .then((upcoming) => {
            if (isMounted && Array.isArray(upcoming) && upcoming.length > 0) {
              setLiveUpcoming(upcoming);
            }
          })
          .catch(() => {}),

        fetchLiveResults(force)
          .then((results) => {
            if (isMounted && Array.isArray(results) && results.length > 0) {
              setLiveResults(results);
              // Pré-carregar automaticamente as estatísticas dos últimos 2 jogos terminados
              results.slice(0, 2).forEach((r) => {
                if (r?.id) {
                  fetchMatchStats(r.id, {
                    homeName: r.home,
                    awayName: r.away,
                    force: false,
                  }).catch(() => {});
                }
              });
            }
          })
          .catch(() => {}),

        fetchRioAveZeroZeroData(force).catch(() => {}),
      ]);
    };

    syncMatchesRef.current = syncMatches;
    syncMatches(true);
    const prefetchTimer = !hasPrefetchedRef.current
      ? setTimeout(() => {
          if (!isMounted) return;
          hasPrefetchedRef.current = true;
          fetchLigaStandings(false).catch(() => {});
        }, 1500)
      : null;
    const interval = setInterval(() => {
      if (isActiveRef.current) syncMatches(true);
    }, 60000);

    const appStateSub = AppState.addEventListener('change', (state) => {
      if (state === 'active') syncMatches(true);
    });

    const handleVisibilityOrFocus = () => {
      if (typeof document === 'undefined' || !document.hidden) {
        syncMatches(true);
      }
    };

    if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityOrFocus);
      window.addEventListener('focus', handleVisibilityOrFocus);
      window.addEventListener('pageshow', handleVisibilityOrFocus);
    }

    return () => {
      isMounted = false;
      if (prefetchTimer) clearTimeout(prefetchTimer);
      clearInterval(interval);
      appStateSub?.remove?.();
      if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
        window.removeEventListener('focus', handleVisibilityOrFocus);
        window.removeEventListener('pageshow', handleVisibilityOrFocus);
      }
    };
  }, []);

  const handleRefresh = useCallback(async () => {
    if (refreshing) return;
    triggerHaptic('light');
    setRefreshing(true);
    try {
      await Promise.all([
        syncMatchesRef.current ? syncMatchesRef.current(true, true) : Promise.resolve(),
        refreshAlerts(),
      ]);
    } finally {
      setRefreshing(false);
    }
  }, [refreshAlerts, refreshing]);

  const handleVoteMotm = useCallback((playerId) => {
    setVotedPlayerId((current) => {
      if (current === playerId) return current;
      triggerHaptic('success');
      setMotmList((prev) =>
        prev.map((p) => {
          if (p.id === playerId) {
            return { ...p, votes: p.votes + 1, pct: Math.min(100, p.pct + 3) };
          }
          return p;
        })
      );
      return playerId;
    });
  }, []);

  const matchCenterSlides = useMemo(() => {
    const formatShortPt = (rawDate, fallback = '') => {
      if (!rawDate) return fallback || 'A DEFINIR';
      const d = new Date(rawDate);
      if (Number.isNaN(d.getTime())) return fallback || 'A DEFINIR';
      const dias = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
      const dd = String(d.getDate()).padStart(2, '0');
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      return `${dias[d.getDay()]}, ${dd}/${mm}`;
    };

    if (!liveUpcoming || liveUpcoming.length === 0) {
      return SAMPLE_MATCH_CENTER_DATA;
    }

    const lastMatch = (liveResults || [])
      .slice(0, 1)
      .map((r, idx) => ({
        id: r.id || `mc-past-${idx}`,
        type: 'past',
        showStats: true,
        competition: (r.competition?.split('·')[0] || 'LIGA PORTUGAL BETCLIC').trim().toUpperCase(),
        dateShort: formatShortPt(r.rawDate, (r.date || '').toUpperCase()),
        time: '',
        score: `${r.scoreHome ?? 0} - ${r.scoreAway ?? 0}`,
        homeTeam: { name: r.home, logo: r.homeLogo || null },
        awayTeam: { name: r.away, logo: r.awayLogo || null },
        isHome: String(r.home || '').toLowerCase().includes('rio ave'),
      }));

    const nextAndFuture = liveUpcoming.slice(0, 2).map((m, idx) => ({
      id: m.id || `mc-up-${idx}`,
      type: idx === 0 ? 'next' : 'future',
      competition: (m.competition || 'LIGA PORTUGAL BETCLIC').toUpperCase(),
      dateShort: formatShortPt(m.rawDate || m.date, m.dateFormatted),
      rawDate: m.rawDate || m.date || null,
      time: m.time || '20:30',
      score: null,
      homeTeam: m.homeTeam,
      awayTeam: m.awayTeam,
      isHome: m.isHome,
    }));

    return [...lastMatch, ...nextAndFuture];
  }, [liveResults, liveUpcoming]);

  return (
    <View style={[styles.container, !isDark && styles.containerLight]}>
      {/* Brilho radial verde muito subtil no topo */}
      <View
        style={[styles.topRadialGlow, !isDark && styles.topRadialGlowLight]}
        pointerEvents="none"
      />

      {/* FUNDO LIMPO COM A TONALIDADE ATIVA (#0E1412 NO TEMA ESCURO) */}
      <View style={styles.backgroundContainer} pointerEvents="none">
        <View style={[styles.backgroundOverlay, !isDark && styles.backgroundOverlayLight]} />
      </View>

      <ElasticScrollView
        ref={mainScrollRef}
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          isSmallScreen && styles.scrollContentSmall,
          !isLoggedIn && { flexGrow: 1 },
          {
            paddingBottom: isTablet ? 115 : (isSmallScreen ? 100 : 112),
          },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#34D399"
            colors={['#00A859', '#34D399']}
            progressBackgroundColor={isDark ? '#121E17' : '#FFFFFF'}
          />
        }
        showsVerticalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        removeClippedSubviews={Platform.OS === 'android'}
        bounces
        overScrollMode="always"
      >
        {/* CABEÇALHO SUPERIOR: MATCH CENTER CAROUSEL (1.º elemento no topo) */}
        <StaggerItem index={0} step={55}>
        <View style={styles.matchCenterBleed}>
          <MatchCenterCarousel
            matches={matchCenterSlides}
            onPressTickets={(m) => {
              if (isBigThreeMatch(m)) {
                setTicketsNoticeMode('big3');
                setTicketsNoticeVisible(true);
                return;
              }
              if (m?.isHome) {
                setSelectedHomeMatch(m);
                setHomeTicketModalVisible(true);
                return;
              }
              if (DESLOCACAO_PURCHASE_SUSPENDED) {
                setTicketsNoticeMode('deslocacao');
                setTicketsNoticeVisible(true);
                return;
              }
              setDeslocacaoModalVisible(true);
            }}
            onPressStats={(m) => setStatsModalMatch(m)}
            isDark={isDark}
            isActive={isActive}
          />
        </View>
        </StaggerItem>

        {/* ATALHO COMPACTO PARA O CALENDÁRIO COMPLETO (LOGO ABAIXO DO MATCH CENTER) */}
        <StaggerItem index={1} step={55}>
        <View style={styles.calendarPillWrap}>
          <TouchableOpacity
            activeOpacity={0.82}
            onPress={() => {
              triggerHaptic('light');
              setJogosModalVisible(true);
            }}
            style={styles.calendarPillTouch}
            accessibilityRole="button"
            accessibilityLabel="Proximos jogos"
          >
            <LiquidGlassSurface
              isDark={isDark}
              variant="pill"
              isInteractive
              style={styles.calendarPillBtn}
            >
              <CalendarDays
                size={14}
                color={isDark ? '#00E676' : '#008751'}
                strokeWidth={2.2}
              />
              <Text
                style={[
                  styles.calendarPillText,
                  !isDark && styles.calendarPillTextLight,
                ]}
                allowFontScaling={false}
              >
                Proximos jogos
              </Text>
              <ChevronRight
                size={14}
                color={isDark ? '#00E676' : '#008751'}
                strokeWidth={2.4}
              />
            </LiquidGlassSurface>
          </TouchableOpacity>
        </View>
        </StaggerItem>

        {/* BANNER DE ALERTAS IMPORTANTES (VISÍVEL COM OU SEM LOGIN) */}
        <StaggerItem index={2} step={55}>
        <ImportantAlertsBanner
          isDark={isDark}
          isSmallScreen={isSmallScreen}
          isActive={isActive}
          onOpenEventos={() => setEventosModalVisible(true)}
        />
        </StaggerItem>

        {/* CONVITE PARA SÓCIOS (SEM LOGIN · ACIMA DE CÂNTICOS & EVENTOS) */}
        {!isLoggedIn && onOpenAuth && (
          <StaggerItem index={3} step={55}>
          <View style={{ paddingTop: 2, paddingBottom: 2 }}>
            <MemberPromptCard
              isDark={isDark}
              isSmallScreen={isSmallScreen}
              isCompactWidth={isCompactWidth}
              noTopMargin
              onLoginPress={() => onOpenAuth({ initialTab: 'login' })}
              onBecomeMemberPress={() => setBecomeMemberModalVisible(true)}
            />
          </View>
          </StaggerItem>
        )}

        {/* ACESSO LIVRE SEM LOGIN: CÂNTICOS & EVENTOS EM LIQUID GLASS */}
        {!isLoggedIn && (
          <StaggerItem index={4} step={55}>
          <View style={styles.publicShortcutsRow}>
            {onOpenChants && (
              <TouchableOpacity
                activeOpacity={0.84}
                onPress={() => {
                  triggerHaptic('light');
                  onOpenChants();
                }}
                style={styles.publicShortcutTouch}
                accessibilityRole="button"
                accessibilityLabel="Abrir Cânticos da Bancada Grupo 39"
              >
                <LiquidGlassSurface
                  isDark={isDark}
                  variant="card"
                  borderRadius={14}
                  style={styles.publicShortcutCard}
                >
                  <GlassChantsIcon size={26} isDark={isDark} />
                  <View style={styles.publicShortcutTextCol}>
                    <Text
                      style={[styles.publicShortcutTitle, !isDark && styles.textDark]}
                      numberOfLines={1}
                      maxFontSizeMultiplier={1.1}
                    >
                      Cânticos
                    </Text>
                    <Text
                      style={[styles.publicShortcutSub, !isDark && styles.textMutedDark]}
                      numberOfLines={1}
                      maxFontSizeMultiplier={1.08}
                    >
                      Bancada
                    </Text>
                  </View>
                </LiquidGlassSurface>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              activeOpacity={0.84}
              onPress={() => {
                triggerHaptic('light');
                setEventosModalVisible(true);
              }}
              style={styles.publicShortcutTouch}
              accessibilityRole="button"
              accessibilityLabel="Abrir Eventos Grupo 39"
            >
              <LiquidGlassSurface
                isDark={isDark}
                variant="card"
                borderRadius={14}
                style={styles.publicShortcutCard}
              >
                <GlassEventsIcon size={26} isDark={isDark} />
                <View style={styles.publicShortcutTextCol}>
                  <Text
                    style={[styles.publicShortcutTitle, !isDark && styles.textDark]}
                    numberOfLines={1}
                    maxFontSizeMultiplier={1.1}
                  >
                    Eventos
                  </Text>
                  <Text
                    style={[styles.publicShortcutSub, !isDark && styles.textMutedDark]}
                    numberOfLines={1}
                    maxFontSizeMultiplier={1.08}
                  >
                    Agenda G39
                  </Text>
                </View>
              </LiquidGlassSurface>
            </TouchableOpacity>
          </View>
          </StaggerItem>
        )}

        {/* FEED DA PÁGINA DE INÍCIO (COM LOGIN: ESTADO DO SÓCIO, EVENTOS, MINI-TABELA, MAGAZINE) */}
        {isLoggedIn && (
          <HomeFeedSections
            user={user}
            isDark={isDark}
            isLoggedIn={isLoggedIn}
            onOpenNfcCheckIn={() => setNfcModalVisible(true)}
            onOpenAchievements={() => setConquistasModalVisible(true)}
            onOpenProfile={onOpenProfile}
            onPayQuota={onPayQuota}
          />
        )}

      {/* 2. MODO DIA DE JOGO (ATIVO APENAS FALTANDO 1 HORA PARA O JOGO) */}
      {isMatchdayActive && (
        <View style={styles.matchdayCard}>
          <View style={styles.matchdayHeaderRow}>
            <View style={styles.matchdayLiveBadge}>
              <View style={styles.greenLivePulse} />
              <Text style={styles.matchdayLiveBadgeText}>MODO DIA DE JOGO</Text>
            </View>
            <Text style={styles.matchdayStatusText}>{MATCHDAY_DATA.status}</Text>
          </View>

          {/* Marcador em Direto */}
          <View style={styles.liveScoreboardRow}>
            <View style={styles.scoreTeamCol}>
              <Text style={styles.scoreTeamName}>RIO AVE</Text>
            </View>
            <View style={styles.scoreDigitsBox}>
              <Text style={styles.scoreDigitGreen}>{MATCHDAY_DATA.homeScore}</Text>
              <Text style={styles.scoreSeparator}>-</Text>
              <Text style={styles.scoreDigit}>{MATCHDAY_DATA.awayScore}</Text>
            </View>
            <View style={styles.scoreTeamColRight}>
              <Text style={styles.scoreTeamName}>E. AMADORA</Text>
            </View>
          </View>

          {/* Evento Recente */}
          <View style={styles.liveEventNotice}>
            <Text style={styles.liveEventText}>{MATCHDAY_DATA.events[0].text}</Text>
          </View>

          {/* Ponto de Encontro da Bancada Poente */}
          <View style={styles.meetingPointBox}>
            <View style={styles.meetingPointHeader}>
              <MapPin size={13} color={COLORS.gold} />
              <Text style={styles.meetingPointTitle}>{MATCHDAY_DATA.meetingPoint.title}</Text>
            </View>
            <Text style={styles.meetingPointDesc}>{MATCHDAY_DATA.meetingPoint.instructions}</Text>
          </View>

          {/* Votação: Guerreiro da Bancada */}
          <View style={styles.motmSection}>
            <View style={styles.motmHeader}>
              <Trophy size={14} color={COLORS.gold} />
              <Text style={styles.motmTitle}>Eleger "Guerreiro da Bancada"</Text>
            </View>

            <View style={styles.motmGrid}>
              {motmList.map((player) => {
                const hasVoted = votedPlayerId === player.id;
                return (
                  <TouchableOpacity
                    key={player.id}
                    style={[styles.motmCandidateCard, hasVoted && styles.motmCandidateCardActive]}
                    onPress={() => handleVoteMotm(player.id)}
                    activeOpacity={0.8}
                  >
                    <View style={styles.motmTopLine}>
                      <Text style={styles.motmPlayerNumber}>#{player.number}</Text>
                      <Text style={[styles.motmPlayerName, hasVoted && styles.motmPlayerNameActive]}>
                        {player.name}
                      </Text>
                    </View>
                    <View style={styles.motmBarContainer}>
                      <View style={[styles.motmBarFill, { width: `${player.pct}%` }]} />
                    </View>
                    <View style={styles.motmBottomLine}>
                      <Text style={styles.motmVotesCount}>{player.votes} votos</Text>
                      <Text style={styles.motmPctText}>{player.pct}%</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>
      )}

      </ElasticScrollView>

      {/* Modais montados sob demanda para melhor desempenho em smartphones */}
      {jogosModalVisible && (
        <JogosModal
          visible={jogosModalVisible}
          onClose={() => setJogosModalVisible(false)}
          isDark={isDark}
        />
      )}

      {conquistasModalVisible && (
        <ConquistasModal
          visible={conquistasModalVisible}
          onClose={() => setConquistasModalVisible(false)}
          isDark={isDark}
        />
      )}

      {nfcModalVisible && (
        <NfcCheckInModal
          visible={nfcModalVisible}
          onClose={() => setNfcModalVisible(false)}
          onCheckInSuccess={() => {
            if (onRecordPresence) {
              const now = new Date();
              onRecordPresence({
                id: `pres-${now.getTime()}`,
                title: 'Check-In NFC · Bancada Poente',
                venue: 'Estádio do Rio Ave FC',
                date: now.toISOString(),
              });
            }
          }}
          user={user}
          isDark={isDark}
        />
      )}

      {statsModalMatch && (
        <MatchStatsModal
          visible={Boolean(statsModalMatch)}
          match={statsModalMatch}
          onClose={() => setStatsModalMatch(null)}
          isDark={isDark}
        />
      )}

      {deslocacaoModalVisible && (
        <DeslocacaoModal
          visible={deslocacaoModalVisible}
          onClose={() => setDeslocacaoModalVisible(false)}
          nextMatch={nextMatch}
          user={user}
          isDark={isDark}
          isLoggedIn={isLoggedIn}
        />
      )}

      {plantelModalVisible && (
        <PlantelModal
          visible={plantelModalVisible}
          onClose={() => setPlantelModalVisible(false)}
          isDark={isDark}
        />
      )}

      {tabelaModalVisible && (
        <TabelaModal
          visible={tabelaModalVisible}
          onClose={() => setTabelaModalVisible(false)}
          isDark={isDark}
        />
      )}

      {galeriaModalVisible && (
        <MagazineModal
          visible={galeriaModalVisible}
          onClose={() => setGaleriaModalVisible(false)}
          isDark={isDark}
        />
      )}

      {eventosModalVisible && (
        <EventosModal
          visible={eventosModalVisible}
          onClose={() => setEventosModalVisible(false)}
          isDark={isDark}
        />
      )}

      {ticketsNoticeVisible && (
        <TicketsSuspendedModal
          visible={ticketsNoticeVisible}
          onClose={() => setTicketsNoticeVisible(false)}
          isDark={isDark}
          mode={ticketsNoticeMode}
        />
      )}

      {homeTicketModalVisible && (
        <HomeTicketModal
          visible={homeTicketModalVisible}
          onClose={() => setHomeTicketModalVisible(false)}
          match={selectedHomeMatch}
          user={user}
          isDark={isDark}
        />
      )}

      {becomeMemberModalVisible && (
        <BecomeMemberModal
          visible={becomeMemberModalVisible}
          onClose={() => setBecomeMemberModalVisible(false)}
          isDark={isDark}
        />
      )}

    </View>
  );
}


export default memo(HomeScreen);
