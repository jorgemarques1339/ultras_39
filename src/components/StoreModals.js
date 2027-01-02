import React, { useState, useEffect, memo } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  Ruler,
  AlertTriangle,
} from 'lucide-react-native';
import {
  SIZES_LIST,
  formatEuro,
  getVariantInfo,
  isVariantOutOfStock,
  getStockBadgeState,
} from '../services/storeService';
import { triggerHaptic } from '../utils/haptics';
import { ProgressAddToCartButton } from './store/StoreProgressButtons';
import styles from './store/storeModalsStyles';

export {
  FullscreenImageModal,
  AddedToCartModal,
  WhatsAppConfirmModal,
} from './store/StoreQuickModals';
export { CartCheckoutModal } from './store/CartCheckoutModal';

function StockPill({ state, isDark }) {
  if (!state) return null;
  const toneColors = {
    made: {
      bg: isDark ? 'rgba(234, 179, 8, 0.16)' : 'rgba(217, 119, 6, 0.12)',
      border: isDark ? 'rgba(234, 179, 8, 0.4)' : 'rgba(217, 119, 6, 0.32)',
      text: isDark ? '#FDE047' : '#B45309',
    },
    ok: {
      bg: isDark ? 'rgba(0, 168, 89, 0.16)' : 'rgba(0, 135, 78, 0.12)',
      border: isDark ? 'rgba(0, 168, 89, 0.35)' : 'rgba(0, 135, 78, 0.28)',
      text: isDark ? '#34D399' : '#00874E',
    },
    low: {
      bg: isDark ? 'rgba(234, 179, 8, 0.16)' : 'rgba(217, 119, 6, 0.12)',
      border: isDark ? 'rgba(234, 179, 8, 0.4)' : 'rgba(217, 119, 6, 0.32)',
      text: isDark ? '#FDE047' : '#B45309',
    },
    out: {
      bg: isDark ? 'rgba(239, 68, 68, 0.16)' : 'rgba(220, 38, 38, 0.1)',
      border: isDark ? 'rgba(239, 68, 68, 0.4)' : 'rgba(220, 38, 38, 0.28)',
      text: isDark ? '#FCA5A5' : '#B91C1C',
    },
    loading: {
      bg: isDark ? 'rgba(148, 163, 184, 0.12)' : '#EEF3EF',
      border: isDark ? 'rgba(148, 163, 184, 0.22)' : 'rgba(100, 116, 139, 0.2)',
      text: isDark ? '#94A3B8' : '#64748B',
    },
  };
  const palette = toneColors[state.tone] || toneColors.loading;
  return (
    <View
      style={[
        styles.stockPill,
        { backgroundColor: palette.bg, borderColor: palette.border },
      ]}
    >
      <Text style={[styles.stockPillText, { color: palette.text }]} numberOfLines={1}>
        {state.text}
      </Text>
    </View>
  );
}

export const ProductDetailModal = memo(function ProductDetailModal({
  visible,
  product,
  selectedSize,
  imageIndex = 0,
  stockRegistry,
  stockLoaded,
  isDark = true,
  onSelectSize,
  onCycleImage,
  onOpenFullscreen,
  onAddToCart,
  onClose,
}) {
  const { width, height } = useWindowDimensions();
  const isCompactPhone = width < 380;
  const isShortScreen = height < 720;
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  useEffect(() => {
    if (!visible) setShowSizeGuide(false);
  }, [visible, product?.id]);

  if (!visible || !product) return null;

  const imgs = Array.isArray(product.images) && product.images.length > 0
    ? product.images
    : product.image
    ? [product.image]
    : [];
  const safeImgIdx = imgs.length > 0 ? ((imageIndex % imgs.length) + imgs.length) % imgs.length : 0;
  const activeSize = product.hasSizes ? selectedSize : null;
  const isOut = isVariantOutOfStock(product, activeSize, stockRegistry);
  const stockState = product.comingSoon
    ? { text: 'Disponível em breve', tone: 'loading' }
    : getStockBadgeState(product, activeSize, stockRegistry, stockLoaded);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.fullBackdrop, !isDark && styles.fullBackdropLight]}>
        <View style={[styles.fullSheet, isDark ? styles.sheetDark : styles.sheetLight]}>
          {/* Header com Safe Area */}
          <View style={[styles.modalHeader, !isDark && styles.modalHeaderLight]}>
            <Text style={[styles.modalTitle, !isDark && styles.textDark]} numberOfLines={1}>
              {product.name}
            </Text>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.iconCloseBtn, !isDark && styles.iconCloseBtnLight]}
              accessibilityLabel="Fechar detalhes"
            >
              <X size={20} color={isDark ? '#E2ECE6' : '#1E293B'} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.detailScroll}
            contentContainerStyle={styles.detailScrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Galeria do Produto */}
            <TouchableOpacity
              activeOpacity={0.92}
              onPress={onOpenFullscreen}
              style={[
                styles.detailMediaBox,
                isShortScreen && { height: 235 },
                !isDark && styles.detailMediaBoxLight,
              ]}
            >
              {imgs.length > 0 ? (
                <Image
                  source={{ uri: imgs[safeImgIdx] }}
                  style={styles.detailMediaImg}
                  resizeMode="contain"
                />
              ) : null}

              {imgs.length > 1 && (
                <>
                  <TouchableOpacity
                    onPress={(e) => {
                      e.stopPropagation?.();
                      onCycleImage(product.id, -1);
                    }}
                    style={[styles.galleryArrowBtn, styles.galleryArrowLeft]}
                    hitSlop={8}
                  >
                    <ChevronLeft size={18} color="#FFFFFF" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={(e) => {
                      e.stopPropagation?.();
                      onCycleImage(product.id, 1);
                    }}
                    style={[styles.galleryArrowBtn, styles.galleryArrowRight]}
                    hitSlop={8}
                  >
                    <ChevronRight size={18} color="#FFFFFF" />
                  </TouchableOpacity>
                  <View style={styles.galleryDotsRow}>
                    {imgs.map((_, idx) => (
                      <View
                        key={idx}
                        style={[
                          styles.galleryDot,
                          idx === safeImgIdx && styles.galleryDotActive,
                        ]}
                      />
                    ))}
                  </View>
                </>
              )}

              <View style={styles.zoomPill}>
                <ZoomIn size={13} color="#FFFFFF" />
                <Text style={styles.zoomPillText}>Ampliar</Text>
              </View>
            </TouchableOpacity>

            {/* Badge + Descrição */}
            {Boolean(product.badge) && (
              <View style={[styles.badgePill, product.badgeType === 'top' ? styles.badgeTop : styles.badgeExclusive]}>
                <Text
                  style={[
                    styles.badgePillText,
                    { color: product.badgeType === 'top' ? '#34D399' : '#FDE047' },
                  ]}
                >
                  {product.badge}
                </Text>
              </View>
            )}

            {Boolean(product.desc) && (
              <Text style={[styles.detailDesc, !isDark && styles.textMutedDark]}>
                {product.desc}
              </Text>
            )}

            {product.orderAlert ? (
              <View style={[styles.madeToOrderBox, !isDark && styles.madeToOrderBoxLight]}>
                <AlertTriangle size={15} color={isDark ? '#FDE047' : '#B45309'} style={{ marginTop: 2 }} />
                <Text style={[styles.madeToOrderText, !isDark && styles.madeToOrderTextLight]}>
                  {product.orderAlert}
                </Text>
              </View>
            ) : null}

            {/* Seletor de Tamanho + Guia */}
            {product.hasSizes && (
              <View style={styles.sizeSection}>
                <View style={styles.sizeLabelRow}>
                  <Text style={[styles.sectionSubLabel, !isDark && styles.textMutedDark]}>
                    {product.requireSizeSelection ? 'ESCOLHER TAMANHO (OBRIGATÓRIO)' : 'ESCOLHER TAMANHO'}
                  </Text>
                  <TouchableOpacity
                    onPress={() => setShowSizeGuide((v) => !v)}
                    style={[styles.guideToggleBtn, !isDark && styles.guideToggleBtnLight]}
                  >
                    <Ruler size={13} color={isDark ? '#34D399' : '#00874E'} />
                    <Text style={[styles.guideToggleText, !isDark && { color: '#00874E' }]}>
                      {showSizeGuide ? 'Fechar Guia' : 'Guia de Tamanhos'}
                    </Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.sizesRow}>
                  {SIZES_LIST.map((sz) => {
                    const out = isVariantOutOfStock(product, sz, stockRegistry);
                    const isSelected = selectedSize === sz;
                    return (
                      <TouchableOpacity
                        key={sz}
                        disabled={out}
                        onPress={() => {
                          triggerHaptic('light');
                          onSelectSize(product.id, sz);
                        }}
                        style={[
                          styles.sizeBtn,
                          !isDark && styles.sizeBtnLight,
                          isSelected && styles.sizeBtnActive,
                          out && styles.sizeBtnOut,
                        ]}
                      >
                        <Text
                          style={[
                            styles.sizeBtnText,
                            !isDark && styles.sizeBtnTextLight,
                            isSelected && styles.sizeBtnTextActive,
                            out && styles.sizeBtnTextOut,
                          ]}
                        >
                          {sz}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {showSizeGuide && (
                  <View style={[styles.sizeGuideCard, !isDark && styles.sizeGuideCardLight]}>
                    <Text style={[styles.sizeGuideTitle, !isDark && styles.textDark]}>
                      Tabela de Medidas (Corte Unissexo)
                    </Text>
                    {[
                      { sz: 'S', chest: '94-98 cm', height: '1,60 - 1,70 m' },
                      { sz: 'M', chest: '99-104 cm', height: '1,70 - 1,78 m' },
                      { sz: 'L', chest: '105-110 cm', height: '1,78 - 1,85 m' },
                      { sz: 'XL', chest: '111-118 cm', height: '1,85 - 1,92 m' },
                    ].map((row) => (
                      <View key={row.sz} style={[styles.sizeGuideRow, !isDark && styles.sizeGuideRowLight]}>
                        <Text style={[styles.sizeGuideCellBold, !isDark && styles.textDark]}>{row.sz}</Text>
                        <Text style={[styles.sizeGuideCell, !isDark && styles.textMutedDark]}>{row.chest}</Text>
                        <Text style={[styles.sizeGuideCell, !isDark && styles.textMutedDark]}>{row.height}</Text>
                      </View>
                    ))}
                    <Text style={[styles.sizeGuideTip, !isDark && styles.textMutedDark]}>
                      Dica da Bancada: Se preferes o hoodie mais solto para noites frias nos Arcos, escolhe um tamanho acima.
                    </Text>
                  </View>
                )}
              </View>
            )}

            {/* Especificações */}
            <View style={[styles.specsBox, !isDark && styles.specsBoxLight]}>
              <Text style={[styles.sectionSubLabel, !isDark && styles.textMutedDark]}>
                ESPECIFICAÇÕES TÉCNICAS
              </Text>
              {(product.specs || []).map((spec, i) => (
                <View key={i} style={styles.specRow}>
                  <View style={styles.specDot} />
                  <Text style={[styles.specText, !isDark && styles.textMutedDark]}>
                    {spec}
                  </Text>
                </View>
              ))}
            </View>
          </ScrollView>

          {/* Barra inferior fixa com preço + botão comprar */}
          <View
            style={[
              styles.detailFooter,
              isCompactPhone && { paddingHorizontal: 12, gap: 10 },
              !isDark && styles.detailFooterLight,
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text style={[styles.priceLabel, !isDark && styles.textMutedDark]}>
                {product.comingSoon ? 'LANÇAMENTO' : 'PREÇO'}
              </Text>
              <Text style={[styles.detailPriceValue, isCompactPhone && { fontSize: 19 }, !isDark && styles.textDark]}>
                {product.comingSoon ? 'Em breve' : formatEuro(product.price)}
              </Text>
              <StockPill state={stockState} isDark={isDark} />
            </View>

            {!product.comingSoon && (
              <ProgressAddToCartButton
                disabled={isOut}
                isOut={isOut}
                isCompactPhone={isCompactPhone}
                onConfirmAdd={() => onAddToCart(product, activeSize)}
              />
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
});
