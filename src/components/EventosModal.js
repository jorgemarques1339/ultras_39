import React, { useEffect, useRef, memo } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Pressable,
  Image,
  Animated,
  StyleSheet,
  Platform,
  Linking,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  X,
  CalendarDays,
  MapPin,
  Plane,
  Users,
  ExternalLink,
  Sparkles,
  ChevronRight,
} from 'lucide-react-native';
import { triggerHaptic } from '../utils/haptics';

const GRUPO39_INSTAGRAM_URL = 'https://www.instagram.com/ultras_grupo39';

export const GROUP_EVENTS = [
  {
    id: 'madeira-maritimo-rioave-12dez',
    day: '12',
    month: 'DEZ',
    tag: 'DESLOCAÇÃO DE GRUPO',
    title: 'Deslocação à Madeira',
    match: 'Marítimo vs Rio Ave FC',
    location: 'Funchal · Ilha da Madeira',
    dateLabel: '12 de Dezembro',
    image: 'https://i.imgur.com/alnjydb.jpeg',
    instagramUrl: GRUPO39_INSTAGRAM_URL,
    description:
      'Evento oficial de grupo do Grupo 39 rumo à Madeira para apoiar o Rio Ave FC frente ao Marítimo. Todos os detalhes, horários e novidades estão anunciados no feed do Instagram do Grupo 39.',
    highlights: [
      'Apoio em bloco no setor visitante',
      'Convívio de grupo na Madeira antes do encontro',
      'Todos os eventos e atualizações anunciados no Instagram do Grupo 39',
    ],
  },
];

function EventosModal({ visible, onClose, isDark = true }) {
  const scrollY = useRef(new Animated.Value(0)).current;
  const entranceAnim = useRef(new Animated.Value(0)).current;
  const ctaScale = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!visible) return undefined;
    entranceAnim.setValue(0);
    Animated.spring(entranceAnim, {
      toValue: 1,
      tension: 62,
      friction: 9,
      useNativeDriver: true,
    }).start();

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.35,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    );
    pulseLoop.start();
    return () => pulseLoop.stop();
  }, [visible, entranceAnim, pulseAnim]);

  if (!visible) return null;

  const handleOpenInstagram = (ev) => {
    triggerHaptic('medium');
    const url = ev?.instagramUrl || GRUPO39_INSTAGRAM_URL;
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      Linking.openURL(url).catch(() => {});
    }
  };

  const handlePressInCta = () => {
    Animated.spring(ctaScale, {
      toValue: 0.965,
      tension: 120,
      friction: 8,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOutCta = () => {
    Animated.spring(ctaScale, {
      toValue: 1,
      tension: 120,
      friction: 8,
      useNativeDriver: true,
    }).start();
  };

  const cardTranslateY = entranceAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [28, 0],
  });

  const cardScale = entranceAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.95, 1],
  });

  const heroImageScale = scrollY.interpolate({
    inputRange: [-80, 0, 160],
    outputRange: [1.14, 1, 1.06],
    extrapolate: 'clamp',
  });

  const heroImageTranslateY = scrollY.interpolate({
    inputRange: [-80, 0, 160],
    outputRange: [-14, 0, 22],
    extrapolate: 'clamp',
  });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={[styles.backdrop, !isDark && styles.backdropLight]}>
        <LinearGradient
          colors={
            isDark
              ? ['rgba(14, 24, 18, 0.98)', 'rgba(8, 13, 10, 0.99)']
              : ['#F4F8F5', '#FFFFFF']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.sheet,
            isDark ? styles.sheetDark : styles.sheetLight,
          ]}
        >
          {/* Cabeçalho Apple Liquid Glass (iOS 27) */}
          <View style={[styles.glassHeader, !isDark && styles.glassHeaderLight]}>
            <View style={styles.headerTopRow}>
              <View style={styles.headerTitleGroup}>
                <View style={[styles.appleIconPill, !isDark && styles.appleIconPillLight]}>
                  <CalendarDays size={18} color={isDark ? '#34D399' : '#00874E'} strokeWidth={2.2} />
                </View>
                <View>
                  <Text style={[styles.eyebrow, !isDark && styles.eyebrowLight]}>
                    GRUPO 39 · AGENDA OFICIAL
                  </Text>
                  <Text style={[styles.largeTitle, !isDark && styles.largeTitleLight]}>
                    Eventos
                  </Text>
                </View>
              </View>

              <View style={styles.headerRight}>
                <View style={[styles.countPill, !isDark && styles.countPillLight]}>
                  <Text style={[styles.countPillText, !isDark && styles.countPillTextLight]}>
                    {GROUP_EVENTS.length} {GROUP_EVENTS.length === 1 ? 'evento' : 'eventos'}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => {
                    triggerHaptic('light');
                    onClose();
                  }}
                  style={[styles.closeGlassBtn, !isDark && styles.closeGlassBtnLight]}
                  accessibilityLabel="Fechar Eventos"
                >
                  <X size={18} color={isDark ? '#E2ECE6' : '#1E293B'} strokeWidth={2.4} />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <Animated.ScrollView
            style={styles.bodyScroll}
            contentContainerStyle={styles.bodyContent}
            showsVerticalScrollIndicator={false}
            scrollEventThrottle={16}
            onScroll={Animated.event(
              [{ nativeEvent: { contentOffset: { y: scrollY } } }],
              { useNativeDriver: true }
            )}
          >
            {GROUP_EVENTS.map((ev) => (
              <Animated.View
                key={ev.id}
                style={{
                  opacity: entranceAnim,
                  transform: [{ translateY: cardTranslateY }, { scale: cardScale }],
                }}
              >
                <LinearGradient
                  colors={
                    isDark
                      ? ['rgba(20, 38, 27, 0.95)', 'rgba(11, 20, 14, 0.98)']
                      : ['#FFFFFF', '#F2F9F5']
                  }
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[
                    styles.eventCard,
                    isDark ? styles.eventCardDark : styles.eventCardLight,
                  ]}
                >
                  {/* Imagem Hero Editorial estilo Apple Today com Parallax */}
                  <View style={styles.heroMediaWrap}>
                    <Animated.Image
                      source={{ uri: ev.image }}
                      style={[
                        styles.heroMediaImage,
                        {
                          transform: [
                            { scale: heroImageScale },
                            { translateY: heroImageTranslateY },
                          ],
                        },
                      ]}
                      resizeMode="cover"
                    />
                    <LinearGradient
                      colors={['rgba(6, 12, 9, 0.18)', 'rgba(6, 12, 9, 0.88)']}
                      style={styles.heroMediaOverlay}
                    >
                      <View style={styles.heroOverlayTop}>
                        <View style={styles.glassTagPill}>
                          <Animated.View style={[styles.liveDot, { opacity: pulseAnim }]} />
                          <Sparkles size={11} color="#6EE7B7" />
                          <Text style={styles.glassTagText}>{ev.tag}</Text>
                        </View>

                        <View style={styles.appleDateWidget}>
                          <Text style={styles.appleDateMonth}>{ev.month}</Text>
                          <Text style={styles.appleDateDay}>{ev.day}</Text>
                        </View>
                      </View>

                      <View style={styles.heroOverlayBottom}>
                        <Text style={styles.heroEyebrow}>DESTINO MADEIRA</Text>
                        <Text style={styles.heroTitle}>{ev.title}</Text>
                      </View>
                    </LinearGradient>
                  </View>

                  <View style={styles.cardBody}>
                    {/* Cartão de Encontro estilo Apple Sports */}
                    <View style={[styles.matchBanner, !isDark && styles.matchBannerLight]}>
                      <View style={styles.matchTextCol}>
                        <Text style={[styles.matchLabel, !isDark && styles.matchLabelLight]}>
                          ENCONTRO OFICIAL
                        </Text>
                        <Text style={[styles.matchTeams, !isDark && styles.textDark]}>
                          {ev.match}
                        </Text>
                      </View>
                      <View style={[styles.matchIconBadge, !isDark && styles.matchIconBadgeLight]}>
                        <Plane size={16} color={isDark ? '#34D399' : '#00874E'} />
                      </View>
                    </View>

                    {/* Grade Bento de Detalhes */}
                    <View style={styles.bentoMetaRow}>
                      <View style={[styles.metaTile, !isDark && styles.metaTileLight]}>
                        <CalendarDays size={15} color={isDark ? '#34D399' : '#00874E'} />
                        <Text style={[styles.metaTileLabel, !isDark && styles.metaTileLabelLight]}>
                          DATA
                        </Text>
                        <Text style={[styles.metaTileValue, !isDark && styles.textDark]}>
                          {ev.dateLabel}
                        </Text>
                      </View>

                      <View style={[styles.metaTile, !isDark && styles.metaTileLight]}>
                        <MapPin size={15} color={isDark ? '#34D399' : '#00874E'} />
                        <Text style={[styles.metaTileLabel, !isDark && styles.metaTileLabelLight]}>
                          DESTINO
                        </Text>
                        <Text style={[styles.metaTileValue, !isDark && styles.textDark]}>
                          {ev.location}
                        </Text>
                      </View>
                    </View>

                    <Text style={[styles.eventDesc, !isDark && styles.eventDescLight]}>
                      {ev.description}
                    </Text>

                    {/* Botão CTA estilo Apple com Spring Press */}
                    <Animated.View style={{ transform: [{ scale: ctaScale }] }}>
                      <Pressable
                        onPress={() => handleOpenInstagram(ev)}
                        onPressIn={handlePressInCta}
                        onPressOut={handlePressOutCta}
                        style={styles.ctaTouchable}
                      >
                        <LinearGradient
                          colors={['#00A859', '#00874E']}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                          style={styles.ctaBtn}
                        >
                          <ExternalLink size={17} color="#FFFFFF" strokeWidth={2.3} />
                          <Text style={styles.ctaText}>Saber Mais no Instagram</Text>
                          <ChevronRight size={16} color="#FFFFFF" strokeWidth={2.4} />
                        </LinearGradient>
                      </Pressable>
                    </Animated.View>
                  </View>
                </LinearGradient>
              </Animated.View>
            ))}

            <View style={styles.footerNote}>
              <Users size={14} color={isDark ? '#7E9689' : '#64748B'} />
              <Text style={[styles.footerNoteText, !isDark && styles.footerNoteTextLight]}>
                Todos os eventos do Grupo 39 são anunciados no nosso feed do Instagram.
              </Text>
            </View>
          </Animated.ScrollView>
        </LinearGradient>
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
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    borderWidth: 0,
    overflow: 'hidden',
  },
  sheetDark: {
    borderColor: 'transparent',
  },
  sheetLight: {
    borderColor: 'transparent',
  },
  glassHeader: {
    paddingTop: Platform.OS === 'ios' ? 54 : 20,
    paddingBottom: 16,
    paddingHorizontal: 18,
    backgroundColor: 'rgba(16, 28, 21, 0.85)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  glassHeaderLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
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
  countPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  countPillLight: {
    backgroundColor: 'rgba(15, 31, 22, 0.05)',
    borderColor: 'rgba(15, 31, 22, 0.1)',
  },
  countPillText: {
    color: '#D1FAE5',
    fontSize: 11,
    fontWeight: '700',
  },
  countPillTextLight: {
    color: '#334155',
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
  bodyScroll: {
    flex: 1,
  },
  bodyContent: {
    padding: 16,
    paddingBottom: 38,
    gap: 14,
  },
  eventCard: {
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
      },
      android: {
        elevation: 6,
      },
      web: {
        boxShadow: '0 14px 34px rgba(0, 0, 0, 0.32)',
      },
    }),
  },
  eventCardDark: {
    borderColor: 'rgba(0, 168, 89, 0.34)',
  },
  eventCardLight: {
    borderColor: 'rgba(0, 135, 78, 0.18)',
  },
  heroMediaWrap: {
    width: '100%',
    height: 215,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#0A120D',
  },
  heroMediaImage: {
    width: '100%',
    height: '100%',
  },
  heroMediaOverlay: {
    ...StyleSheet.absoluteFillObject,
    padding: 16,
    justifyContent: 'space-between',
  },
  heroOverlayTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  glassTagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(10, 18, 13, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#34D399',
  },
  glassTagText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  appleDateWidget: {
    minWidth: 52,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    alignItems: 'center',
    paddingBottom: 5,
  },
  appleDateMonth: {
    width: '100%',
    textAlign: 'center',
    backgroundColor: '#00A859',
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.9,
    paddingVertical: 3,
    paddingHorizontal: 8,
  },
  appleDateDay: {
    color: '#0F1F16',
    fontSize: 19,
    fontWeight: '900',
    lineHeight: 22,
    marginTop: 2,
  },
  heroOverlayBottom: {
    gap: 3,
  },
  heroEyebrow: {
    color: '#6EE7B7',
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '900',
    letterSpacing: -0.4,
  },
  cardBody: {
    padding: 18,
    gap: 14,
  },
  textDark: {
    color: '#0F1F16',
  },
  matchBanner: {
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  matchBannerLight: {
    backgroundColor: '#F1F7F4',
    borderColor: 'rgba(0, 135, 78, 0.16)',
  },
  matchTextCol: {
    flex: 1,
    gap: 2,
  },
  matchLabel: {
    color: '#6EE7B7',
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 1,
  },
  matchLabelLight: {
    color: '#00874E',
  },
  matchTeams: {
    color: '#FFFFFF',
    fontSize: 16.5,
    fontWeight: '800',
  },
  matchIconBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 168, 89, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(0, 168, 89, 0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  matchIconBadgeLight: {
    backgroundColor: 'rgba(0, 135, 78, 0.1)',
    borderColor: 'rgba(0, 135, 78, 0.2)',
  },
  bentoMetaRow: {
    flexDirection: 'row',
    gap: 10,
  },
  metaTile: {
    flex: 1,
    borderRadius: 16,
    padding: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    gap: 4,
  },
  metaTileLight: {
    backgroundColor: '#F7FBF9',
    borderColor: 'rgba(0, 135, 78, 0.14)',
  },
  metaTileLabel: {
    color: '#7E9689',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.7,
    marginTop: 2,
  },
  metaTileLabelLight: {
    color: '#64748B',
  },
  metaTileValue: {
    color: '#F1F5F9',
    fontSize: 13,
    fontWeight: '800',
  },
  eventDesc: {
    color: '#C3D3CA',
    fontSize: 13.5,
    lineHeight: 20,
    fontWeight: '500',
  },
  eventDescLight: {
    color: '#334155',
  },
  highlightsBox: {
    borderRadius: 16,
    padding: 13,
    backgroundColor: 'rgba(0, 168, 89, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(0, 168, 89, 0.2)',
    gap: 8,
  },
  highlightsBoxLight: {
    backgroundColor: 'rgba(0, 135, 78, 0.06)',
    borderColor: 'rgba(0, 135, 78, 0.14)',
  },
  highlightsTitle: {
    color: '#6EE7B7',
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 2,
  },
  highlightsTitleLight: {
    color: '#00874E',
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  highlightDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#00A859',
  },
  highlightText: {
    flex: 1,
    color: '#E2ECE6',
    fontSize: 12.5,
    fontWeight: '600',
  },
  highlightTextLight: {
    color: '#1E293B',
  },
  ctaTouchable: {
    width: '100%',
    borderRadius: 15,
    overflow: 'hidden',
    marginTop: 2,
  },
  ctaBtn: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  footerNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  footerNoteText: {
    color: '#7E9689',
    fontSize: 11.5,
    fontWeight: '600',
    textAlign: 'center',
  },
  footerNoteTextLight: {
    color: '#64748B',
  },
});

export default memo(EventosModal);
