import React, { useEffect, useRef, memo } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Pressable,
  ScrollView,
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
import SwipeDownSheet from './SwipeDownSheet';
import ClubBadge from './ClubBadge';

const GRUPO39_INSTAGRAM_URL = 'https://www.instagram.com/ultras_grupo39';

export const GROUP_EVENTS = [
  {
    id: 'rio-ave-benfica-21-12',
    title: 'Rio Ave FC vs SL Benfica',
    match: 'Concentração 1h15 antes (17:15)',
    homeTeam: 'Rio Ave FC',
    awayTeam: 'SL Benfica',
    image: 'https://cdn-img.staticzz.com/img/estadios/201/347201_estadio_do_rio_ave_futebol_clube_arcos_.jpg.jpg',
    month: 'DEZ',
    day: '21',
    dateLabel: '21 Dez · 18:45',
    location: 'Contentor da Claque',
    shortLocation: 'Contentor G39',
    eyebrow: 'CONCENTRAÇÃO · CONTENTOR G39',
    tag: 'EVENTO DE JOGO',
    description:
      'Ponto de encontro no contentor da claque 1 hora e 15 minutos antes do jogo (17:15). Marca presença com as nossas cores para entrar juntos na bancada!',
  },
];

export function prefetchEventImages() {
  GROUP_EVENTS.forEach((ev) => {
    if (!ev.image) return;
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.Image) {
      const img = new window.Image();
      img.decoding = 'async';
      img.src = ev.image;
    } else if (Image.prefetch) {
      Image.prefetch(ev.image).catch(() => {});
    }
  });
}

function EventosModal({ visible, onClose, isDark = true }) {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!visible) return undefined;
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
  }, [visible, pulseAnim]);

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

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={[styles.backdrop, !isDark && styles.backdropLight]}>
        <SwipeDownSheet
          onDismiss={onClose}
          isDark={isDark}
          showHandle={false}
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

          <ScrollView
            style={styles.bodyScroll}
            contentContainerStyle={styles.bodyContent}
            showsVerticalScrollIndicator={false}
          >
            {GROUP_EVENTS.length === 0 ? (
              <View
                style={[
                  styles.emptyCard,
                  isDark ? styles.eventCardDark : styles.eventCardLight,
                ]}
              >
                <View style={[styles.emptyIconWrap, !isDark && styles.emptyIconWrapLight]}>
                  <CalendarDays size={30} color={isDark ? '#34D399' : '#00874E'} strokeWidth={2} />
                </View>
                <Text style={[styles.emptyTitle, !isDark && styles.textDark]}>
                  Sem eventos de momento
                </Text>
                <Text style={[styles.emptySubtitle, !isDark && styles.eventDescLight]}>
                  De momento não existe nenhum evento ou deslocação agendada. Assim que houver novidades do Grupo 39, vão aparecer aqui!
                </Text>
                <Pressable
                  onPress={() => handleOpenInstagram(null)}
                  style={({ pressed }) => [
                    styles.ctaTouchable,
                    { width: '100%', marginTop: 6 },
                    pressed && styles.ctaPressed,
                  ]}
                >
                  <LinearGradient
                    colors={['#00A859', '#00874E']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.ctaBtn}
                  >
                    <ExternalLink size={17} color="#FFFFFF" strokeWidth={2.3} />
                    <Text style={styles.ctaText}>Acompanhar no Instagram</Text>
                    <ChevronRight size={16} color="#FFFFFF" strokeWidth={2.4} />
                  </LinearGradient>
                </Pressable>
              </View>
            ) : GROUP_EVENTS.map((ev) => (
              <View
                key={ev.id}
                style={[
                  styles.eventCard,
                  isDark ? styles.eventCardDark : styles.eventCardLight,
                ]}
              >
                {/* Imagem Hero Editorial estilo Apple Today */}
                {ev.image ? (
                  <View style={styles.heroMediaWrap}>
                    <Image
                      source={typeof ev.image === 'string' ? { uri: ev.image } : ev.image}
                      style={styles.heroMediaImage}
                      resizeMode="cover"
                    />
                    <LinearGradient
                      colors={['rgba(5, 12, 8, 0.45)', 'rgba(5, 12, 8, 0.62)', 'rgba(5, 10, 7, 0.94)']}
                      style={StyleSheet.absoluteFill}
                    />
                    <View style={styles.heroMediaOverlay}>
                      <View style={styles.heroOverlayTop}>
                        <View style={styles.glassTagPill}>
                          <Animated.View style={[styles.liveDot, { opacity: pulseAnim }]} />
                          <Sparkles size={11} color="#6EE7B7" />
                          <Text style={styles.glassTagText}>{ev.tag || 'EVENTO G39'}</Text>
                        </View>

                        <View style={styles.appleDateWidget}>
                          <Text style={styles.appleDateMonth}>{ev.month}</Text>
                          <Text style={styles.appleDateDay}>{ev.day}</Text>
                        </View>
                      </View>

                      {ev.homeTeam && ev.awayTeam && (
                        <View style={styles.heroMatchupRow}>
                          <ClubBadge name={ev.homeTeam} size="lg" />
                          <View style={styles.heroVsPill}>
                            <Text style={styles.heroVsText}>VS</Text>
                          </View>
                          <ClubBadge name={ev.awayTeam} size="lg" />
                        </View>
                      )}

                      <View style={styles.heroOverlayBottom}>
                        <Text style={styles.heroEyebrow}>
                          {ev.eyebrow || ev.location || 'EVENTO OFICIAL'}
                        </Text>
                        <Text style={styles.heroTitle}>{ev.title}</Text>
                      </View>
                    </View>
                  </View>
                ) : null}

                <View style={styles.cardBody}>
                  {!ev.image ? (
                    <View style={[styles.matchBanner, !isDark && styles.matchBannerLight]}>
                      <View style={styles.matchTextCol}>
                        <Text style={[styles.matchLabel, !isDark && styles.matchLabelLight]}>
                          {ev.tag || 'EVENTO OFICIAL'}
                        </Text>
                        <Text style={[styles.matchTeams, !isDark && styles.textDark]}>
                          {ev.title}
                        </Text>
                      </View>
                    </View>
                  ) : null}

                  {/* Cartão de Encontro estilo Apple Sports */}
                  {ev.match ? (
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
                  ) : null}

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

                  {/* Botão CTA Instagram */}
                  <Pressable
                    onPress={() => handleOpenInstagram(ev)}
                    style={({ pressed }) => [
                      styles.ctaTouchable,
                      pressed && styles.ctaPressed,
                    ]}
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
                </View>
              </View>
            ))}

            <View style={styles.footerNote}>
              <Users size={14} color={isDark ? '#7E9689' : '#64748B'} />
              <Text style={[styles.footerNoteText, !isDark && styles.footerNoteTextLight]}>
                Todos os eventos do Grupo 39 são anunciados no nosso feed do Instagram.
              </Text>
            </View>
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
    borderWidth: 1.2,
    overflow: 'hidden',
  },
  eventCardDark: {
    backgroundColor: '#111E16',
    borderColor: 'rgba(0, 168, 89, 0.34)',
  },
  eventCardLight: {
    backgroundColor: '#FFFFFF',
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
    backgroundColor: 'rgba(6, 12, 9, 0.34)',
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
    backgroundColor: 'rgba(10, 18, 13, 0.78)',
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
  heroMatchupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
    marginVertical: 4,
  },
  heroVsPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(0, 168, 89, 0.25)',
    borderWidth: 1,
    borderColor: 'rgba(110, 231, 183, 0.45)',
  },
  heroVsText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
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
  ctaTouchable: {
    width: '100%',
    borderRadius: 15,
    overflow: 'hidden',
    marginTop: 2,
  },
  ctaPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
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
  emptyCard: {
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },
  emptyIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: 'rgba(0, 168, 89, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(0, 168, 89, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyIconWrapLight: {
    backgroundColor: 'rgba(0, 135, 78, 0.09)',
    borderColor: 'rgba(0, 135, 78, 0.22)',
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
  },
  emptySubtitle: {
    color: '#9FB3A7',
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
  },
});

export default memo(EventosModal);
