import React, { useRef, useState, useEffect, useCallback, useMemo, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  useWindowDimensions,
  Platform,
  StatusBar,
  Image,
  Animated,
  Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Lock, BarChart3, Bus, Ticket } from 'lucide-react-native';
import ClubBadge from './ClubBadge';
import { COLORS, RETRO_FONTS, RETRO_UI } from '../theme/colors';

const RIO_AVE_GREEN = COLORS.primary;
const AUTO_SLIDE_INTERVAL_MS = 5000;

/**
 * Calcula se a venda (bilhete ou deslocação) já abriu:
 * só fica ativa a partir da segunda-feira da semana do jogo (00:00).
 */
function getMatchSalesWindow(item) {
  let matchDate = item?.rawDate ? new Date(item.rawDate) : null;
  if ((!matchDate || Number.isNaN(matchDate.getTime())) && item?.dateShort) {
    const match = String(item.dateShort).match(/(\d{2})\/(\d{2})/);
    if (match) {
      const day = Number(match[1]);
      const month = Number(match[2]) - 1;
      const now = new Date();
      let year = now.getFullYear();
      if (month < now.getMonth() - 3) year += 1;
      matchDate = new Date(year, month, day, 12, 0, 0);
    }
  }

  if (!matchDate || Number.isNaN(matchDate.getTime())) {
    return { isOpen: item?.type === 'next', openShort: '' };
  }

  const dayOfWeek = matchDate.getDay(); // 0=Dom, 1=Seg, ..., 6=Sab
  const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  const openDate = new Date(
    matchDate.getFullYear(),
    matchDate.getMonth(),
    matchDate.getDate() - diffToMonday,
    0,
    0,
    0,
    0
  );

  const dd = String(openDate.getDate()).padStart(2, '0');
  const mm = String(openDate.getMonth() + 1).padStart(2, '0');
  return {
    isOpen: Date.now() >= openDate.getTime(),
    openShort: `${dd}/${mm}`,
  };
}

/**
 * Array de exemplo (3 jogos passados, 1 próximo jogo ativo no centro, 3 jogos futuros)
 */
export const SAMPLE_MATCH_CENTER_DATA = [
  {
    id: 'mc-past-1',
    type: 'past',
    competition: 'LIGA PORTUGAL BETCLIC',
    dateShort: 'SÁB, 08/11',
    time: '18:00',
    score: '0 - 2',
    homeTeam: { name: 'ESTORIL PRAIA', logo: null },
    awayTeam: { name: 'RIO AVE FC', logo: null },
    isHome: false,
  },
  {
    id: 'mc-past-2',
    type: 'past',
    competition: 'LIGA PORTUGAL BETCLIC',
    dateShort: 'SEX, 15/11',
    time: '20:30',
    score: '1 - 4',
    homeTeam: { name: 'SANTA CLARA', logo: null },
    awayTeam: { name: 'RIO AVE FC', logo: null },
    isHome: false,
  },
  {
    id: 'mc-past-3',
    type: 'past',
    competition: 'LIGA PORTUGAL BETCLIC',
    dateShort: 'DOM, 22/11',
    time: '15:30',
    score: '3 - 3',
    homeTeam: { name: 'RIO AVE FC', logo: null },
    awayTeam: { name: 'ESTRELA AMADORA', logo: null },
    isHome: true,
  },
  {
    id: 'mc-next-active',
    type: 'next',
    competition: 'LIGA PORTUGAL BETCLIC',
    dateShort: 'DOM, 29/11',
    rawDate: '2026-11-29T20:30:00',
    time: '20:30',
    score: null,
    homeTeam: { name: 'RIO AVE FC', logo: null },
    awayTeam: { name: 'CD NACIONAL', logo: null },
    isHome: true,
  },
  {
    id: 'mc-future-1',
    type: 'future',
    competition: 'LIGA PORTUGAL BETCLIC',
    dateShort: 'DOM, 06/12',
    rawDate: '2026-12-06T18:00:00',
    time: '18:00',
    score: null,
    homeTeam: { name: 'FC ALVERCA', logo: null },
    awayTeam: { name: 'RIO AVE FC', logo: null },
    isHome: false,
  },
  {
    id: 'mc-future-2',
    type: 'future',
    competition: 'TAÇA DE PORTUGAL',
    dateShort: 'QUI, 17/12',
    rawDate: '2026-12-17T20:15:00',
    time: '20:15',
    score: null,
    homeTeam: { name: 'RIO AVE FC', logo: null },
    awayTeam: { name: 'FC FAMALICÃO', logo: null },
    isHome: true,
  },
  {
    id: 'mc-future-3',
    type: 'future',
    competition: 'LIGA PORTUGAL BETCLIC',
    dateShort: 'SEG, 21/12',
    rawDate: '2026-12-21T15:30:00',
    time: '15:30',
    score: null,
    homeTeam: { name: 'SL BENFICA', logo: null },
    awayTeam: { name: 'RIO AVE FC', logo: null },
    isHome: false,
  },
];

const MatchSlide = memo(function MatchSlide({
  item,
  cardWidth,
  isDark,
  onPressTickets,
  onPressStats,
}) {
  const isPast = item.type === 'past';
  const isNext = item.type === 'next';
  const names = `${item?.homeTeam?.name || ''} ${item?.awayTeam?.name || ''}`.toLowerCase();
  const isBigThree = names.includes('sporting') || names.includes('porto') || names.includes('benfica');
  const { isOpen: isSalesOpen, openShort } = getMatchSalesWindow(item);

  const pulseAnim = useRef(new Animated.Value(0)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isPast || isBigThree || !isSalesOpen) {
      pulseAnim.setValue(0);
      shimmerAnim.setValue(0);
      return undefined;
    }

    const useNative = Platform.OS !== 'web';
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1100,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: useNative,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 1100,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: useNative,
        }),
      ])
    );

    const shimmerLoop = Animated.loop(
      Animated.sequence([
        Animated.delay(1400),
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 850,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: useNative,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: useNative,
        }),
      ])
    );

    pulseLoop.start();
    shimmerLoop.start();

    return () => {
      pulseLoop.stop();
      shimmerLoop.stop();
    };
  }, [isPast, isBigThree, isSalesOpen, pulseAnim, shimmerAnim]);

  const btnScale = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.05],
  });

  const shimmerTranslateX = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-90, 150],
  });

  const handleActionPress = useCallback(() => {
    if (!isBigThree && !isSalesOpen) return;
    onPressTickets && onPressTickets(item);
  }, [isBigThree, isSalesOpen, item, onPressTickets]);

  return (
    <View style={[styles.slideWrapper, { width: cardWidth }]}>
      {/* Topo (Centro): Etiqueta Próximo Jogo + Dia do Jogo */}
      <View style={styles.topCenter}>
        {isNext && (
          <View style={[styles.nextMatchPill, !isDark && styles.nextMatchPillLight]}>
            <View style={[styles.nextMatchDot, !isDark && styles.nextMatchDotLight]} />
            <Text style={[styles.nextMatchPillText, !isDark && styles.nextMatchPillTextLight]}>
              PRÓXIMO JOGO
            </Text>
          </View>
        )}
        <Text style={[styles.dateText, !isDark && styles.dateTextLight]} numberOfLines={1}>
          {item.dateShort}
        </Text>
      </View>

      {/* Centro + Laterais: Casa | Hora ou Resultado | Fora */}
      <View style={styles.matchRow}>
        {/* Esquerda: Equipa da Casa */}
        <View style={styles.teamCol}>
          <View style={[styles.teamCircle, !isDark && styles.teamCircleLight]}>
            <ClubBadge
              name={item.homeTeam?.name}
              logo={item.homeTeam?.logo}
              size="md"
              showContainer={false}
              isDark={isDark}
            />
          </View>
          <Text style={[styles.teamNameText, !isDark && styles.textDark]} numberOfLines={2}>
            {(item.homeTeam?.name || 'CASA').toUpperCase()}
          </Text>
        </View>

        {/* Centro: Hora (futuro/próximo) ou Resultado (passado) + Botão Bilhetes (Casa) / Deslocação (Fora) */}
        <View style={styles.centerCol}>
          <Text
            style={[
              styles.mainHighlightText,
              !isDark && styles.textDark,
              isNext && (isDark ? styles.mainHighlightNextDark : styles.mainHighlightNextLight),
            ]}
            numberOfLines={1}
          >
            {isPast ? item.score || '0 - 0' : item.time || '20:30'}
          </Text>

          {!isPast ? (
            isBigThree ? (
              <TouchableOpacity
                activeOpacity={0.82}
                onPress={handleActionPress}
                style={[styles.actionBtn, styles.actionBtnLocked, !isDark && styles.actionBtnLockedLight]}
                accessibilityRole="button"
                accessibilityLabel="Venda exclusiva na Loja do Rio Ave FC"
              >
                <Lock size={11} color={isDark ? '#FFB74D' : '#D97706'} />
                <Text style={[styles.actionBtnBigThreeText, !isDark && styles.actionBtnBigThreeTextLight]}>
                  SÓ NA LOJA
                </Text>
              </TouchableOpacity>
            ) : isSalesOpen ? (
              <Animated.View style={{ transform: [{ scale: btnScale }] }}>
                <TouchableOpacity
                  activeOpacity={0.84}
                  onPress={handleActionPress}
                  style={[
                    styles.actionBtn,
                    styles.actionBtnPrimary,
                    styles.actionBtnHighlight,
                    isNext && styles.actionBtnNext,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={
                    item.isHome
                      ? 'Comprar bilhetes para jogo em casa'
                      : 'Informações sobre deslocação'
                  }
                >
                  <Animated.View
                    pointerEvents="none"
                    style={[
                      styles.shimmerBeam,
                      { transform: [{ translateX: shimmerTranslateX }, { skewX: '-20deg' }] },
                    ]}
                  />
                  {item.isHome ? (
                    <Ticket size={12} color="#05120B" strokeWidth={2.5} />
                  ) : (
                    <Bus size={12} color="#05120B" strokeWidth={2.5} />
                  )}
                  <Text style={styles.actionBtnText}>
                    {item.isHome ? 'BILHETES' : 'DESLOCAÇÃO'}
                  </Text>
                </TouchableOpacity>
              </Animated.View>
            ) : (
              <View
                style={[styles.actionBtn, styles.actionBtnLocked, !isDark && styles.actionBtnLockedLight]}
                accessibilityLabel={`Disponível na segunda-feira, ${openShort}`}
              >
                <Lock size={11} color={isDark ? '#8FA89B' : '#556A5E'} />
                <Text style={[styles.actionBtnLockedText, !isDark && styles.actionBtnLockedTextLight]}>
                  {openShort ? `SEG, ${openShort}` : 'EM BREVE'}
                </Text>
              </View>
            )
          ) : item.showStats !== false ? (
            <TouchableOpacity
              activeOpacity={0.84}
              onPress={() => onPressStats && onPressStats(item)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              style={[styles.actionBtn, styles.actionBtnStats, !isDark && styles.actionBtnStatsLight]}
              accessibilityRole="button"
              accessibilityLabel={`Ver estatísticas de ${item.homeTeam?.name} vs ${item.awayTeam?.name}`}
            >
              <BarChart3 size={12} color={isDark ? '#34D399' : '#008751'} />
              <Text
                style={[styles.actionBtnStatsText, !isDark && styles.actionBtnStatsTextLight]}
                numberOfLines={1}
                maxFontSizeMultiplier={1.15}
              >
                ESTATÍSTICAS
              </Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.actionBtnPlaceholder} />
          )}
        </View>

        {/* Direita: Equipa Visitante */}
        <View style={styles.teamCol}>
          <View style={[styles.teamCircle, !isDark && styles.teamCircleLight]}>
            <ClubBadge
              name={item.awayTeam?.name}
              logo={item.awayTeam?.logo}
              size="md"
              showContainer={false}
              isDark={isDark}
            />
          </View>
          <Text style={[styles.teamNameText, !isDark && styles.textDark]} numberOfLines={2}>
            {(item.awayTeam?.name || 'FORA').toUpperCase()}
          </Text>
        </View>
      </View>
    </View>
  );
});

function MatchCenterCarousel({
  matches = SAMPLE_MATCH_CENTER_DATA,
  onPressTickets,
  onPressStats,
  isDark = true,
  isActive = true,
  containerWidth,
}) {
  const { width: windowWidth } = useWindowDimensions();
  const isTablet = windowWidth >= 650;
  const maxAppWidth = isTablet ? (windowWidth >= 1024 ? 760 : 660) : windowWidth;
  const [measuredWidth, setMeasuredWidth] = useState(0);
  const cardWidth = containerWidth || measuredWidth || maxAppWidth;

  const listData = useMemo(
    () => (matches && matches.length > 0 ? matches : SAMPLE_MATCH_CENTER_DATA),
    [matches]
  );

  const defaultIndex = useMemo(() => {
    const nextIdx = listData.findIndex((m) => m.type === 'next');
    if (nextIdx !== -1) return nextIdx;
    return Math.max(0, Math.floor(listData.length / 2));
  }, [listData]);

  const [activeIndex, setActiveIndex] = useState(defaultIndex);
  const [isPaused, setIsPaused] = useState(false);

  const flatListRef = useRef(null);
  const activeIndexRef = useRef(activeIndex);
  activeIndexRef.current = activeIndex;
  const hasScrolledInitialRef = useRef(false);
  const userInteractedRef = useRef(false);
  const lastNextIdRef = useRef(null);
  const isProgrammaticScrollRef = useRef(false);
  const programmaticTimerRef = useRef(null);

  const scrollToSlide = useCallback(
    (index, animated = true) => {
      if (!flatListRef.current || cardWidth <= 0) return;
      const clamped = Math.max(0, Math.min(index, listData.length - 1));
      if (programmaticTimerRef.current) {
        clearTimeout(programmaticTimerRef.current);
      }
      isProgrammaticScrollRef.current = animated;
      setActiveIndex(clamped);
      try {
        flatListRef.current.scrollToOffset({
          offset: clamped * cardWidth,
          animated,
        });
      } catch (_) {
        isProgrammaticScrollRef.current = false;
      }
      if (animated) {
        programmaticTimerRef.current = setTimeout(() => {
          isProgrammaticScrollRef.current = false;
        }, 480);
      }
    },
    [cardWidth, listData.length]
  );

  useEffect(() => {
    return () => {
      if (programmaticTimerRef.current) {
        clearTimeout(programmaticTimerRef.current);
      }
    };
  }, []);

  const handleContainerLayout = useCallback(
    (e) => {
      const w = Math.round(e.nativeEvent.layout.width);
      if (w > 0 && w !== measuredWidth) {
        setMeasuredWidth(w);
        if (flatListRef.current) {
          const targetIdx = hasScrolledInitialRef.current
            ? activeIndexRef.current
            : defaultIndex;
          requestAnimationFrame(() => {
            try {
              flatListRef.current?.scrollToOffset({
                offset: targetIdx * w,
                animated: false,
              });
              hasScrolledInitialRef.current = true;
            } catch (_) {}
          });
        }
      }
    },
    [defaultIndex, measuredWidth]
  );

  // Garantir foco inicial no Próximo Jogo ao abrir e quando os dados reais carregam pela primeira vez
  const nextSlideId = listData[defaultIndex]?.id || null;
  useEffect(() => {
    if (cardWidth <= 0 || listData.length === 0) return undefined;
    const nextChanged = nextSlideId && lastNextIdRef.current !== nextSlideId;
    if (!hasScrolledInitialRef.current || (nextChanged && !userInteractedRef.current)) {
      lastNextIdRef.current = nextSlideId;
      const timer = setTimeout(() => {
        scrollToSlide(defaultIndex, false);
        hasScrolledInitialRef.current = true;
      }, 30);
      return () => clearTimeout(timer);
    }
    if (activeIndexRef.current >= listData.length) {
      scrollToSlide(defaultIndex, false);
    }
  }, [cardWidth, defaultIndex, listData.length, nextSlideId, scrollToSlide]);

  // Deslize automático de 5 em 5 segundos: começa no próximo jogo, vai até ao último e volta ao 1.º slide (2.º último jogo)
  useEffect(() => {
    if (!isActive || isPaused || listData.length <= 1) return;

    const timer = setTimeout(() => {
      const current = activeIndexRef.current;
      const nextIndex = current + 1 >= listData.length ? 0 : current + 1;
      scrollToSlide(nextIndex, true);
    }, AUTO_SLIDE_INTERVAL_MS);

    return () => clearTimeout(timer);
  }, [activeIndex, isActive, isPaused, listData.length, scrollToSlide]);

  const getItemLayout = useCallback(
    (_, index) => ({
      length: cardWidth,
      offset: cardWidth * index,
      index,
    }),
    [cardWidth]
  );

  const handleScroll = useCallback(
    (event) => {
      if (isProgrammaticScrollRef.current || cardWidth <= 0) return;
      const offsetX = event.nativeEvent.contentOffset.x;
      const idx = Math.round(offsetX / cardWidth);
      if (idx >= 0 && idx < listData.length && idx !== activeIndexRef.current) {
        userInteractedRef.current = true;
        setActiveIndex(idx);
      }
    },
    [cardWidth, listData.length]
  );

  const handleMomentumScrollEnd = useCallback(
    (event) => {
      isProgrammaticScrollRef.current = false;
      setIsPaused(false);
      if (cardWidth <= 0) return;
      const offsetX = event.nativeEvent.contentOffset.x;
      const idx = Math.round(offsetX / cardWidth);
      if (idx >= 0 && idx < listData.length) {
        setActiveIndex(idx);
      }
    },
    [cardWidth, listData.length]
  );

  const handleDotPress = useCallback(
    (index) => {
      userInteractedRef.current = true;
      scrollToSlide(index, true);
    },
    [scrollToSlide]
  );

  const renderSlide = useCallback(
    ({ item }) => (
      <MatchSlide
        item={item}
        cardWidth={cardWidth}
        isDark={isDark}
        onPressTickets={onPressTickets}
        onPressStats={onPressStats}
      />
    ),
    [cardWidth, isDark, onPressTickets, onPressStats]
  );

  const keyExtractor = useCallback((item) => item.id, []);

  const handleScrollToIndexFailed = useCallback(
    (info) => {
      setTimeout(() => {
        scrollToSlide(info.index, false);
      }, 50);
    },
    [scrollToSlide]
  );

  const activeItem = listData[activeIndex] || listData[defaultIndex];
  const isActiveNext = activeItem?.type === 'next';
  const isActivePast = activeItem?.type === 'past';

  const carouselColors = isDark
    ? ['rgba(16, 185, 129, 0.12)', 'rgba(9, 13, 11, 0.4)', 'transparent']
    : ['rgba(16, 185, 129, 0.14)', 'rgba(245, 249, 246, 0.65)', 'transparent'];

  return (
    <LinearGradient
      colors={carouselColors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      onLayout={handleContainerLayout}
      onMouseEnter={Platform.OS === 'web' ? () => setIsPaused(true) : undefined}
      onMouseLeave={Platform.OS === 'web' ? () => setIsPaused(false) : undefined}
      style={[styles.carouselContainer, !isDark && styles.carouselContainerLight]}
    >
      <FlatList
        ref={flatListRef}
        data={listData}
        keyExtractor={keyExtractor}
        renderItem={renderSlide}
        horizontal
        pagingEnabled
        disableIntervalMomentum
        snapToInterval={cardWidth}
        snapToAlignment="start"
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        initialScrollIndex={defaultIndex}
        getItemLayout={getItemLayout}
        onScrollToIndexFailed={handleScrollToIndexFailed}
        onScroll={handleScroll}
        scrollEventThrottle={32}
        onScrollBeginDrag={() => setIsPaused(true)}
        onScrollEndDrag={() => setIsPaused(false)}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        bounces={false}
        overScrollMode="never"
        removeClippedSubviews={false}
        initialNumToRender={listData.length}
        maxToRenderPerBatch={listData.length}
        windowSize={7}
      />

      {/* Base do Componente: Indicadores de Paginação (Dots) */}
      <View style={styles.dotsContainer}>
        {listData.map((m, idx) => {
          const isActiveDot = idx === activeIndex;
          const isNextAnchor = m.type === 'next';
          return (
            <TouchableOpacity
              key={`dot-${m.id}`}
              onPress={() => handleDotPress(idx)}
              hitSlop={{ top: 8, bottom: 8, left: 5, right: 5 }}
              style={[
                styles.dot,
                !isDark && styles.dotLight,
                isNextAnchor && !isActiveDot && styles.dotNextHint,
                isActiveDot && styles.dotActive,
                isActiveDot && !isDark && styles.dotActiveLight,
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Ir para jogo ${idx + 1}`}
            />
          );
        })}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  carouselContainer: {
    width: '100%',
    borderRadius: 0,
    borderWidth: 0,
    overflow: 'hidden',
    position: 'relative',
    paddingTop: 12,
    paddingBottom: 14,
  },
  carouselContainerLight: {
    borderColor: 'transparent',
  },
  integratedHeaderRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 12,
    position: 'relative',
  },
  integratedBellRight: {
    position: 'absolute',
    right: 0,
  },
  integratedLogoCircle: {
    width: 42,
    height: 42,
    borderRadius: 0,
    backgroundColor: 'transparent',
    borderWidth: 0,
    padding: 0,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  integratedLogoCircleLight: {
    backgroundColor: 'transparent',
    borderWidth: 0,
  },
  integratedLogoImg: {
    width: '100%',
    height: '100%',
  },
  integratedBrandName: {
    fontFamily: RETRO_FONTS.display,
    fontSize: 22,
    fontWeight: '400',
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: '#F2EFE6',
    ...Platform.select({
      web: {
        textShadow: '3px 3px 0 #008751',
      },
    }),
  },
  integratedBrandNameLight: {
    color: '#0E1712',
    ...Platform.select({
      web: {
        textShadow: '2px 2px 0 rgba(0, 135, 81, 0.25)',
      },
    }),
  },
  integratedGreenText: {
    color: '#00E676',
  },
  integratedGreenTextLight: {
    color: '#008751',
  },
  slideWrapper: {
    paddingHorizontal: 16,
    height: 172,
    justifyContent: 'space-between',
  },
  topCenter: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 56,
    marginBottom: 4,
  },
  nextMatchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.48)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 2,
    marginBottom: 6,
  },
  nextMatchPillLight: {
    backgroundColor: 'rgba(0, 135, 81, 0.1)',
    borderColor: '#008751',
  },
  nextMatchDot: {
    width: 6,
    height: 6,
    borderRadius: 1,
    backgroundColor: '#00E676',
  },
  nextMatchDotLight: {
    backgroundColor: RIO_AVE_GREEN,
  },
  nextMatchPillText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 1.3,
  },
  nextMatchPillTextLight: {
    color: RIO_AVE_GREEN,
  },
  dateText: {
    fontFamily: RETRO_FONTS.display,
    color: '#FFFFFF',
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginTop: 0,
    textAlign: 'center',
  },
  dateTextLight: {
    color: '#0E1712',
  },
  matchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 112,
    gap: 8,
  },
  teamCol: {
    flex: 1,
    height: 108,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 4,
    gap: 8,
  },
  teamCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(18, 28, 23, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  teamCircleLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    borderColor: 'rgba(16, 185, 129, 0.25)',
  },
  teamNameText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#E2ECE6',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    textAlign: 'center',
    lineHeight: 14,
    minHeight: 28,
  },
  centerCol: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 114,
    height: 108,
    gap: 10,
  },
  mainHighlightText: {
    fontFamily: RETRO_FONTS.display,
    color: '#FFFFFF',
    fontSize: 38,
    lineHeight: 40,
    fontWeight: '800',
    letterSpacing: 1.2,
    textAlign: 'center',
  },
  actionBtnPlaceholder: {
    height: 33,
  },
  mainHighlightNextDark: {
    color: '#FFFFFF',
  },
  mainHighlightNextLight: {
    color: '#0E1712',
  },
  actionBtn: {
    minHeight: 36,
    paddingHorizontal: 14,
    paddingVertical: 7.5,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnPrimary: {
    backgroundColor: '#10B981',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  actionBtnHighlight: {
    flexDirection: 'row',
    gap: 6,
    overflow: 'hidden',
    position: 'relative',
    ...Platform.select({
      web: {
        boxShadow: '0 0 18px rgba(16, 185, 129, 0.55), 0 4px 12px rgba(0, 0, 0, 0.35)',
      },
      default: {
        shadowColor: '#10B981',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.6,
        shadowRadius: 10,
        elevation: 6,
      },
    }),
  },
  shimmerBeam: {
    position: 'absolute',
    top: -10,
    bottom: -10,
    left: 0,
    width: 34,
    backgroundColor: 'rgba(255, 255, 255, 0.36)',
  },
  actionBtnNext: {
    backgroundColor: '#10B981',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
  },
  actionBtnSecondary: {
    backgroundColor: 'rgba(18, 28, 23, 0.75)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  actionBtnStats: {
    backgroundColor: 'rgba(18, 28, 23, 0.75)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    flexDirection: 'row',
    gap: 5,
    paddingHorizontal: 14,
  },
  actionBtnStatsLight: {
    backgroundColor: '#E6F5EC',
    borderColor: '#008751',
  },
  actionBtnStatsText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#10B981',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  actionBtnStatsTextLight: {
    color: '#008751',
  },
  actionBtnText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#05120B',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  actionBtnTextSecondary: {
    color: '#F2EFE6',
  },
  actionBtnLocked: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  actionBtnLockedLight: {
    backgroundColor: 'rgba(0, 135, 81, 0.07)',
    borderColor: 'rgba(0, 135, 81, 0.22)',
  },
  actionBtnLockedText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#9CAFA4',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  actionBtnLockedTextLight: {
    color: '#556A5E',
  },
  actionBtnBigThreeText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#D4AF37',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  actionBtnBigThreeTextLight: {
    color: '#B45309',
  },
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 14,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  dotLight: {
    backgroundColor: 'rgba(0, 135, 81, 0.2)',
  },
  dotNextHint: {
    backgroundColor: 'rgba(16, 185, 129, 0.45)',
  },
  dotActive: {
    width: 22,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
  },
  dotActiveLight: {
    backgroundColor: '#10B981',
  },
  textDark: {
    color: '#0E1712',
  },
  actionBtnSecondaryLight: {
    backgroundColor: 'rgba(0, 135, 81, 0.1)',
    borderColor: 'rgba(0, 135, 81, 0.25)',
  },
  actionBtnTextSecondaryLight: {
    color: RIO_AVE_GREEN,
  },
});

export default memo(MatchCenterCarousel);
