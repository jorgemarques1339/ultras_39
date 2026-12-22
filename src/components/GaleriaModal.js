import React, { useState, useMemo, memo } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Pressable,
  ScrollView,
  Image,
  StyleSheet,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  X,
  Images,
  Camera,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Calendar,
} from 'lucide-react-native';
import { triggerHaptic } from '../utils/haptics';
import SwipeDownSheet from './SwipeDownSheet';

/**
 * Lista de fotografias da Galeria Grupo 39.
 * Basta adicionar objetos com: { id, url, title, date, featured }
 */
export const GALLERY_PHOTOS = [
  {
    id: 'g39-foto-1',
    thumbUrl: 'https://i.imgur.com/alnjydbh.jpg',
    url: 'https://i.imgur.com/alnjydb.jpeg',
    date: 'Época 26/27',
    featured: true,
  },
  {
    id: 'g39-foto-2',
    thumbUrl: 'https://i.imgur.com/ftfrN6Sl.jpg',
    url: 'https://i.imgur.com/ftfrN6S.jpeg',
    date: 'Época 26/27',
  },
  {
    id: 'g39-foto-3',
    thumbUrl: 'https://i.imgur.com/NvEcmcHl.jpg',
    url: 'https://i.imgur.com/NvEcmcH.jpeg',
    date: 'Época 26/27',
  },
];

export function prefetchGalleryPhotos() {
  GALLERY_PHOTOS.forEach((p) => {
    const src = p.thumbUrl || p.url;
    if (!src) return;
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.Image) {
      const img = new window.Image();
      img.decoding = 'async';
      img.src = src;
    } else if (Image.prefetch) {
      Image.prefetch(src).catch(() => {});
    }
  });
}

function GaleriaModal({ visible, onClose, isDark = true }) {
  const { width } = useWindowDimensions();
  const isCompact = width < 380;
  const [viewerIndex, setViewerIndex] = useState(null);

  const featuredPhoto = useMemo(() => {
    if (GALLERY_PHOTOS.length === 0) return null;
    return GALLERY_PHOTOS.find((p) => p.featured) || GALLERY_PHOTOS[0];
  }, []);

  const gridPhotos = useMemo(() => {
    if (!featuredPhoto) return [];
    return GALLERY_PHOTOS.filter((p) => p.id !== featuredPhoto.id);
  }, [featuredPhoto]);

  const activePhoto =
    viewerIndex !== null && GALLERY_PHOTOS[viewerIndex]
      ? GALLERY_PHOTOS[viewerIndex]
      : null;

  const openPhotoAt = (photoId) => {
    const idx = GALLERY_PHOTOS.findIndex((p) => p.id === photoId);
    if (idx >= 0) {
      triggerHaptic('light');
      setViewerIndex(idx);
    }
  };

  const stepViewer = (delta) => {
    if (GALLERY_PHOTOS.length <= 1 || viewerIndex === null) return;
    triggerHaptic('light');
    setViewerIndex((prev) => (prev + delta + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length);
  };

  if (!visible) return null;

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
          {/* Cabeçalho Estilo Apple Liquid Glass (iOS 27) */}
          <View style={[styles.glassHeader, !isDark && styles.glassHeaderLight]}>
            <View style={[styles.grabberPill, !isDark && styles.grabberPillLight]} />
            <View style={styles.headerTopRow}>
              <View style={styles.headerTitleGroup}>
                <View style={[styles.appleIconPill, !isDark && styles.appleIconPillLight]}>
                  <Images size={17} color={isDark ? '#34D399' : '#00874E'} strokeWidth={2.2} />
                </View>
                <View>
                  <Text style={[styles.eyebrow, !isDark && styles.eyebrowLight]}>
                    GRUPO 39 · FOTOS
                  </Text>
                  <Text style={[styles.largeTitle, !isDark && styles.largeTitleLight]}>
                    Galeria
                  </Text>
                </View>
              </View>

              <View style={styles.headerRight}>
                <View style={[styles.countPill, !isDark && styles.countPillLight]}>
                  <Text style={[styles.countPillText, !isDark && styles.countPillTextLight]}>
                    {GALLERY_PHOTOS.length} {GALLERY_PHOTOS.length === 1 ? 'foto' : 'fotos'}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => {
                    triggerHaptic('light');
                    onClose();
                  }}
                  style={[styles.closeGlassBtn, !isDark && styles.closeGlassBtnLight]}
                  accessibilityLabel="Fechar Galeria"
                >
                  <X size={18} color={isDark ? '#E2ECE6' : '#1E293B'} strokeWidth={2.4} />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Corpo da Galeria */}
          <ScrollView
            style={styles.bodyScroll}
            contentContainerStyle={styles.bodyContent}
            showsVerticalScrollIndicator={false}
          >
            {GALLERY_PHOTOS.length === 0 ? (
              /* Estado vazio elegante estilo Apple Photos enquanto não há links */
              <View style={[styles.emptyCard, !isDark && styles.emptyCardLight]}>
                <LinearGradient
                  colors={
                    isDark
                      ? ['rgba(0, 168, 89, 0.16)', 'rgba(0, 168, 89, 0.04)']
                      : ['rgba(0, 135, 78, 0.1)', 'rgba(0, 135, 78, 0.02)']
                  }
                  style={[styles.emptyGlassOrb, !isDark && styles.emptyGlassOrbLight]}
                >
                  <Camera size={32} color={isDark ? '#34D399' : '#00874E'} strokeWidth={1.9} />
                </LinearGradient>

                <View style={[styles.iosBadge, !isDark && styles.iosBadgeLight]}>
                  <Sparkles size={11} color={isDark ? '#6EE7B7' : '#00874E'} />
                  <Text style={[styles.iosBadgeText, !isDark && styles.iosBadgeTextLight]}>
                    ARQUIVO VISUAL G39
                  </Text>
                </View>

                <Text style={[styles.emptyTitle, !isDark && styles.emptyTitleLight]}>
                  Galeria pronta para receber fotos
                </Text>
                <Text style={[styles.emptySubtitle, !isDark && styles.emptySubtitleLight]}>
                  Assim que adicionares os links das fotografias, a galeria será apresentada num mural moderno em destaque e visualização em ecrã inteiro.
                </Text>

                {/* Pré-visualização estrutural da grelha Apple Photos */}
                <View style={styles.previewBentoWrap}>
                  <View style={[styles.previewHeroTile, !isDark && styles.previewTileLight]} />
                  <View style={styles.previewSubRow}>
                    <View style={[styles.previewSquareTile, !isDark && styles.previewTileLight]} />
                    <View style={[styles.previewSquareTile, !isDark && styles.previewTileLight]} />
                  </View>
                </View>
              </View>
            ) : (
              /* Mural Apple Photos quando existem fotos */
              <View style={styles.bentoContainer}>
                {featuredPhoto && (
                  <Pressable
                    onPress={() => openPhotoAt(featuredPhoto.id)}
                    style={({ pressed }) => [
                      styles.heroCard,
                      !isDark && styles.heroCardLight,
                      pressed && styles.cardPressed,
                    ]}
                  >
                    <Image
                      source={{ uri: featuredPhoto.thumbUrl || featuredPhoto.url }}
                      style={styles.heroImage}
                      resizeMode="cover"
                    />
                    {(featuredPhoto.title || featuredPhoto.date) && (
                      <View style={styles.heroScrim}>
                        {Boolean(featuredPhoto.date) && (
                          <View style={styles.datePill}>
                            <Calendar size={10} color="#D1FAE5" />
                            <Text style={styles.datePillText}>{featuredPhoto.date}</Text>
                          </View>
                        )}
                        {Boolean(featuredPhoto.title) && (
                          <Text style={styles.heroCaption} numberOfLines={2}>
                            {featuredPhoto.title}
                          </Text>
                        )}
                      </View>
                    )}
                  </Pressable>
                )}

                {gridPhotos.length > 0 && (
                  <View style={styles.bentoGrid}>
                    {gridPhotos.map((photo) => (
                      <Pressable
                        key={photo.id}
                        onPress={() => openPhotoAt(photo.id)}
                        style={({ pressed }) => [
                          styles.gridTile,
                          isCompact && styles.gridTileCompact,
                          !isDark && styles.gridTileLight,
                          pressed && styles.cardPressed,
                        ]}
                      >
                        <Image
                          source={{ uri: photo.thumbUrl || photo.url }}
                          style={styles.gridImage}
                          resizeMode="cover"
                        />
                        {(photo.title || photo.date) && (
                          <View style={styles.gridScrim}>
                            {Boolean(photo.title) && (
                              <Text style={styles.gridTitle} numberOfLines={1}>
                                {photo.title}
                              </Text>
                            )}
                            {Boolean(photo.date) && (
                              <Text style={styles.gridDate} numberOfLines={1}>
                                {photo.date}
                              </Text>
                            )}
                          </View>
                        )}
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>
            )}
          </ScrollView>
        </SwipeDownSheet>

        {/* Visualizador Ecrã Inteiro estilo Apple Photos */}
        {Boolean(activePhoto) && (
          <Modal
            visible={Boolean(activePhoto)}
            transparent
            animationType="fade"
            onRequestClose={() => setViewerIndex(null)}
          >
            <View style={styles.lightboxBackdrop}>
              <View style={styles.lightboxTopBar}>
                <View style={styles.lightboxCounterPill}>
                  <Text style={styles.lightboxCounterText}>
                    {viewerIndex + 1} / {GALLERY_PHOTOS.length}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => setViewerIndex(null)}
                  style={styles.lightboxCloseBtn}
                  accessibilityLabel="Fechar fotografia"
                >
                  <X size={20} color="#FFFFFF" />
                </TouchableOpacity>
              </View>

              <View style={styles.lightboxStage}>
                <Image
                  source={{ uri: activePhoto.url }}
                  style={styles.lightboxImage}
                  resizeMode="contain"
                />
                {GALLERY_PHOTOS.length > 1 && (
                  <>
                    <TouchableOpacity
                      onPress={() => stepViewer(-1)}
                      style={[styles.lightboxNavBtn, styles.lightboxNavLeft]}
                      accessibilityLabel="Fotografia anterior"
                    >
                      <ChevronLeft size={22} color="#FFFFFF" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => stepViewer(1)}
                      style={[styles.lightboxNavBtn, styles.lightboxNavRight]}
                      accessibilityLabel="Fotografia seguinte"
                    >
                      <ChevronRight size={22} color="#FFFFFF" />
                    </TouchableOpacity>
                  </>
                )}
              </View>

              {(activePhoto.title || activePhoto.date) && (
                <View style={styles.lightboxBottomGlass}>
                  {Boolean(activePhoto.title) && (
                    <Text style={styles.lightboxTitle} numberOfLines={2}>
                      {activePhoto.title}
                    </Text>
                  )}
                  {Boolean(activePhoto.date) && (
                    <Text style={styles.lightboxDate}>{activePhoto.date}</Text>
                  )}
                </View>
              )}
            </View>
          </Modal>
        )}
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
    backgroundColor: '#0A120D',
    borderColor: 'transparent',
  },
  sheetLight: {
    backgroundColor: '#F5F9F6',
    borderColor: 'transparent',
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
  },
  emptyCard: {
    borderRadius: 24,
    padding: 22,
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  emptyCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(0, 135, 78, 0.14)',
  },
  emptyGlassOrb: {
    width: 72,
    height: 72,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(0, 168, 89, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyGlassOrbLight: {
    borderColor: 'rgba(0, 135, 78, 0.2)',
  },
  iosBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(0, 168, 89, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(0, 168, 89, 0.28)',
    marginBottom: 10,
  },
  iosBadgeLight: {
    backgroundColor: 'rgba(0, 135, 78, 0.08)',
    borderColor: 'rgba(0, 135, 78, 0.2)',
  },
  iosBadgeText: {
    color: '#6EE7B7',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  iosBadgeTextLight: {
    color: '#00874E',
  },
  emptyTitle: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptyTitleLight: {
    color: '#0F1F16',
  },
  emptySubtitle: {
    color: '#9FB3A7',
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginBottom: 20,
    maxWidth: 320,
  },
  emptySubtitleLight: {
    color: '#475569',
  },
  previewBentoWrap: {
    width: '100%',
    gap: 10,
  },
  previewHeroTile: {
    width: '100%',
    height: 112,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  previewTileLight: {
    backgroundColor: '#F1F7F4',
    borderColor: 'rgba(0, 135, 78, 0.12)',
  },
  previewSubRow: {
    flexDirection: 'row',
    gap: 10,
  },
  previewSquareTile: {
    flex: 1,
    height: 82,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  bentoContainer: {
    gap: 12,
  },
  heroCard: {
    width: '100%',
    aspectRatio: 16 / 10,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: '#0A120D',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  heroCardLight: {
    borderColor: 'rgba(0, 135, 78, 0.18)',
  },
  cardPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.985 }],
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroScrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 12,
    backgroundColor: 'rgba(6, 12, 9, 0.62)',
    gap: 5,
  },
  datePill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  datePillText: {
    color: '#D1FAE5',
    fontSize: 10,
    fontWeight: '700',
  },
  heroCaption: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  bentoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  gridTile: {
    width: '48.4%',
    aspectRatio: 4 / 5,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#0A120D',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  gridTileCompact: {
    width: '48%',
  },
  gridTileLight: {
    borderColor: 'rgba(0, 135, 78, 0.16)',
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  gridScrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 9,
    backgroundColor: 'rgba(6, 12, 9, 0.64)',
  },
  gridTitle: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  gridDate: {
    color: '#CBD5E1',
    fontSize: 10,
    fontWeight: '600',
    marginTop: 1,
  },
  lightboxBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 8, 6, 0.96)',
    justifyContent: 'space-between',
    paddingVertical: Platform.OS === 'ios' ? 48 : 24,
    paddingHorizontal: 16,
    ...Platform.select({
      web: {
        paddingTop: 'max(24px, calc(env(safe-area-inset-top, 0px) + 12px))',
        paddingBottom: 'max(24px, calc(env(safe-area-inset-bottom, 0px) + 12px))',
      },
    }),
  },
  lightboxTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lightboxCounterPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  lightboxCounterText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  lightboxCloseBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lightboxStage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  lightboxImage: {
    width: '100%',
    height: '100%',
  },
  lightboxNavBtn: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lightboxNavLeft: {
    left: 6,
  },
  lightboxNavRight: {
    right: 6,
  },
  lightboxBottomGlass: {
    padding: 14,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  lightboxTitle: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '800',
  },
  lightboxDate: {
    color: '#94A3B8',
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 2,
  },
});

export default memo(GaleriaModal);
