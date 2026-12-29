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
import { RioAveEventsIcon } from './QuickShortcutsIcons';
import { RETRO_FONTS, RETRO_UI } from '../theme/colors';

const GRUPO39_INSTAGRAM_URL = 'https://www.instagram.com/ultras_grupo39';

export const GROUP_EVENTS = [];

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
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 900,
          useNativeDriver: Platform.OS !== 'web',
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
            <View style={[styles.grabberPill, !isDark && styles.grabberPillLight]} />
            <View style={styles.headerTopRow}>
              <View style={styles.headerTitleGroup}>
                <View style={[styles.appleIconPill, !isDark && styles.appleIconPillLight]}>
                  <RioAveEventsIcon size={30} />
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
            contentContainerStyle={[
              styles.bodyContent,
              GROUP_EVENTS.length === 0 && styles.bodyContentEmpty,
            ]}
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
                  <View style={styles.ctaBtn}>
                    <ExternalLink size={16} color="#031008" strokeWidth={2.4} />
                    <Text style={styles.ctaText}>Acompanhar no Instagram</Text>
                    <ChevronRight size={16} color="#031008" strokeWidth={2.5} />
                  </View>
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
    backgroundColor: '#060907',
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
    backgroundColor: '#060907',
    borderBottomWidth: 2,
    borderBottomColor: '#008751',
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
  },
  appleIconPill: {
    width: 40,
    height: 40,
    borderRadius: 0,
    backgroundColor: 'transparent',
    borderWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appleIconPillLight: {
    backgroundColor: 'transparent',
    borderWidth: 0,
  },
  eyebrow: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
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
    color: '#F2EFE6',
    fontSize: 23,
    fontWeight: '400',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    ...Platform.select({
      web: { textShadow: '3px 3px 0 #008751' },
    }),
  },
  largeTitleLight: {
    color: '#0F1F16',
    ...Platform.select({
      web: { textShadow: '2px 2px 0 rgba(0, 135, 81, 0.25)' },
    }),
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  countPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 2,
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.42)',
  },
  countPillLight: {
    backgroundColor: 'rgba(0, 135, 81, 0.08)',
    borderColor: '#008751',
  },
  countPillText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 10.5,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  countPillTextLight: {
    color: '#008751',
  },
  closeGlassBtn: {
    width: 36,
    height: 36,
    borderRadius: 4,
    backgroundColor: '#0B110D',
    borderWidth: 1.5,
    borderColor: 'rgba(242, 239, 230, 0.24)',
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
    ...Platform.select({
      web: { paddingBottom: 'max(38px, calc(env(safe-area-inset-bottom, 0px) + 18px))' },
    }),
    gap: 14,
  },
  bodyContentEmpty: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  eventCard: {
    borderRadius: 4,
    borderWidth: 1.5,
    overflow: 'hidden',
    ...Platform.select({
      web: { boxShadow: '4px 4px 0 #008751' },
    }),
  },
  eventCardDark: {
    backgroundColor: '#0B110D',
    borderColor: 'rgba(0, 230, 118, 0.45)',
  },
  eventCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#008751',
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
    borderRadius: 2,
    backgroundColor: 'rgba(6, 9, 7, 0.88)',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.48)',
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
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 25,
    fontWeight: '400',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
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
    ...RETRO_UI.btnPrimary,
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
    ...RETRO_UI.btnPrimaryText,
    fontSize: 12,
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
    width: '100%',
    maxWidth: 420,
    borderRadius: 4,
    padding: 24,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.42)',
    backgroundColor: '#0B110D',
    alignItems: 'center',
    gap: 12,
    ...Platform.select({
      web: { boxShadow: '4px 4px 0 #008751' },
    }),
  },
  emptyIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 4,
    backgroundColor: 'rgba(0, 135, 81, 0.24)',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.48)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyIconWrapLight: {
    backgroundColor: 'rgba(0, 135, 81, 0.09)',
    borderColor: '#008751',
  },
  emptyTitle: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 20,
    fontWeight: '400',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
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
