import React, { useState, useEffect, useRef, useCallback, memo } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  TextInput,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator,
  Animated,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { enterConfig } from '../theme/motion';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  Ruler,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Check,
  MessageCircle,
  Home,
  Package,
  Landmark,
  Banknote,
  AlertTriangle,
  Copy,
} from 'lucide-react-native';
import {
  SIZES_LIST,
  SHIPPING_COST,
  FREE_SHIPPING_THRESHOLD,
  STORE_IBAN,
  formatEuro,
  getVariantInfo,
  isVariantOutOfStock,
  getAvailableStock,
  getStockBadgeState,
} from '../services/storeService';
import { triggerHaptic } from '../utils/haptics';
import { RETRO_FONTS, RETRO_UI } from '../theme/colors';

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

const ProgressAddToCartButton = memo(function ProgressAddToCartButton({
  disabled,
  isOut,
  isCompactPhone,
  onConfirmAdd,
}) {
  const [phase, setPhase] = useState('idle'); // 'idle' | 'loading' | 'done'
  const progressAnim = useRef(new Animated.Value(0)).current;
  const resetTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      progressAnim.stopAnimation();
    };
  }, [progressAnim]);

  const handlePress = useCallback(() => {
    if (disabled || isOut || phase !== 'idle') return;
    triggerHaptic('light');
    setPhase('loading');
    progressAnim.setValue(0);

    Animated.timing(progressAnim, enterConfig(1, 380, false)).start(({ finished }) => {
      if (!finished) return;
      triggerHaptic('success');
      setPhase('done');
      if (onConfirmAdd) onConfirmAdd();

      resetTimerRef.current = setTimeout(() => {
        setPhase('idle');
        progressAnim.setValue(0);
      }, 1100);
    });
  }, [disabled, isOut, phase, progressAnim, onConfirmAdd]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const isLoading = phase === 'loading';
  const isDone = phase === 'done';

  return (
    <TouchableOpacity
      disabled={disabled || isOut || isLoading}
      activeOpacity={0.85}
      onPress={handlePress}
      style={[styles.addBtnWrap, isOut && { opacity: 0.5 }]}
      accessibilityRole="button"
      accessibilityLabel={
        isOut
          ? 'Esgotado'
          : isLoading
            ? 'A adicionar ao carrinho'
            : isDone
              ? 'Adicionado ao carrinho'
              : 'Adicionar ao Carrinho'
      }
    >
      <LinearGradient
        colors={
          isOut
            ? ['#334155', '#1E293B']
            : isDone
              ? ['#00C86B', '#008751']
              : isLoading
                ? ['#0B1F16', '#06281A']
                : ['#00A859', '#00733D']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.addBtnGradient,
          { overflow: 'hidden', position: 'relative' },
          isCompactPhone && { paddingHorizontal: 13, paddingVertical: 12, gap: 6 },
        ]}
      >
        {isLoading && (
          <Animated.View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: progressWidth,
              backgroundColor: '#00B368',
            }}
          />
        )}
        {isDone ? (
          <Check size={isCompactPhone ? 15 : 16} color="#FFFFFF" strokeWidth={2.6} />
        ) : (
          <ShoppingBag size={isCompactPhone ? 15 : 16} color="#FFFFFF" />
        )}
        <Text style={[styles.addBtnText, isCompactPhone && { fontSize: 12.5 }]}>
          {isOut
            ? 'Esgotado'
            : isLoading
              ? 'A adicionar...'
              : isDone
                ? 'Adicionado!'
                : 'Adicionar ao Carrinho'}
        </Text>
      </LinearGradient>
    </TouchableOpacity>
  );
});

const ProgressWhatsAppButton = memo(function ProgressWhatsAppButton({
  submitting,
  onConfirm,
}) {
  const [phase, setPhase] = useState('idle'); // 'idle' | 'loading' | 'done'
  const progressAnim = useRef(new Animated.Value(0)).current;
  const resetTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      progressAnim.stopAnimation();
    };
  }, [progressAnim]);

  const handlePress = useCallback(() => {
    if (submitting || phase !== 'idle') return;
    triggerHaptic('light');
    setPhase('loading');
    progressAnim.setValue(0);

    Animated.timing(progressAnim, enterConfig(1, 380, false)).start(({ finished }) => {
      if (!finished) return;
      triggerHaptic('success');
      setPhase('done');
      if (onConfirm) onConfirm();

      resetTimerRef.current = setTimeout(() => {
        setPhase('idle');
        progressAnim.setValue(0);
      }, 1100);
    });
  }, [submitting, phase, progressAnim, onConfirm]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const isLoading = phase === 'loading' || submitting;
  const isDone = phase === 'done' && !submitting;

  return (
    <TouchableOpacity
      disabled={isLoading}
      activeOpacity={0.85}
      onPress={handlePress}
      style={[
        styles.nextBtn,
        {
          flex: 1,
          overflow: 'hidden',
          position: 'relative',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 7,
          backgroundColor: isLoading ? '#0B1F16' : isDone ? '#00C86B' : styles.nextBtn.backgroundColor,
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel={
        isLoading
          ? 'A preparar encomenda via WhatsApp'
          : isDone
            ? 'Encomenda iniciada no WhatsApp'
            : 'Encomendar via WhatsApp'
      }
    >
      {isLoading && (
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: progressWidth,
            backgroundColor: '#00B368',
          }}
        />
      )}
      {isDone && <Check size={15} color="#FFFFFF" strokeWidth={2.6} />}
      <Text style={styles.nextBtnText}>
        {isLoading
          ? 'A preparar...'
          : isDone
            ? 'Enviado!'
            : 'Encomendar via WhatsApp'}
      </Text>
    </TouchableOpacity>
  );
});

export const FullscreenImageModal = memo(function FullscreenImageModal({
  visible,
  product,
  imageIndex = 0,
  onCycleImage,
  onClose,
}) {
  if (!visible || !product) return null;
  const imgs = Array.isArray(product.images) && product.images.length > 0
    ? product.images
    : product.image
    ? [product.image]
    : [];
  const safeIdx = imgs.length > 0 ? ((imageIndex % imgs.length) + imgs.length) % imgs.length : 0;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.fsBackdrop}>
        <View style={styles.fsTopBar}>
          <View style={{ flex: 1 }}>
            <Text style={styles.fsEyebrow}>GRUPO 39 · ECRÃ INTEIRO</Text>
            <Text style={styles.fsTitle} numberOfLines={1}>{product.name}</Text>
          </View>
          <TouchableOpacity onPress={onClose} style={styles.fsCloseBtn} accessibilityLabel="Fechar">
            <X size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.fsStage}>
          {imgs.length > 0 && (
            <Image
              source={{ uri: imgs[safeIdx] }}
              style={styles.fsImage}
              resizeMode="contain"
            />
          )}
          {imgs.length > 1 && (
            <>
              <TouchableOpacity
                onPress={() => onCycleImage(product.id, -1)}
                style={[styles.galleryArrowBtn, styles.galleryArrowLeft]}
              >
                <ChevronLeft size={20} color="#FFFFFF" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => onCycleImage(product.id, 1)}
                style={[styles.galleryArrowBtn, styles.galleryArrowRight]}
              >
                <ChevronRight size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </>
          )}
        </View>

        <View style={styles.fsFooter}>
          <TouchableOpacity onPress={onClose} style={styles.fsBackBtn}>
            <Text style={styles.fsBackBtnText}>← Voltar aos Detalhes</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
});

export const AddedToCartModal = memo(function AddedToCartModal({
  visible,
  itemLabel,
  isDark = true,
  onCheckout,
  onContinue,
}) {
  if (!visible) return null;
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onContinue}>
      <View style={styles.centerBackdrop}>
        <View style={[styles.dialogCard, !isDark && styles.dialogCardLight]}>
          <View style={styles.dialogIconCircle}>
            <ShoppingBag size={26} color="#34D399" />
          </View>
          <Text style={[styles.dialogTitle, !isDark && styles.textDark]}>
            Artigo Adicionado!
          </Text>
          <Text style={styles.dialogHighlight}>{itemLabel}</Text>
          <Text style={[styles.dialogSub, !isDark && styles.textMutedDark]}>
            Queres continuar a ver mais artigos ou proceder ao pagamento?
          </Text>
          <TouchableOpacity onPress={onCheckout} style={styles.dialogPrimaryBtn} activeOpacity={0.85}>
            <Text style={styles.dialogPrimaryBtnText}>Proceder ao Pagamento →</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={onContinue}
            style={[styles.dialogSecondaryBtn, !isDark && styles.dialogSecondaryBtnLight]}
            activeOpacity={0.85}
          >
            <Text style={[styles.dialogSecondaryBtnText, !isDark && styles.textDark]}>
              Continuar a Comprar
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
});

export const WhatsAppConfirmModal = memo(function WhatsAppConfirmModal({
  visible,
  refText,
  messageText,
  showIbanCopy = true,
  isDark = true,
  onOpenWhatsApp,
  onClose,
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!visible) setCopied(false);
  }, [visible]);

  const handleCopyIban = async () => {
    triggerHaptic('success');
    try {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(STORE_IBAN);
        setCopied(true);
        return;
      }
      if (Platform.OS === 'web' && typeof document !== 'undefined') {
        const ta = document.createElement('textarea');
        ta.value = STORE_IBAN;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        setCopied(true);
        return;
      }
    } catch (_) {}
    setCopied(true);
  };

  if (!visible) return null;
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.centerBackdrop}>
        <View style={[styles.dialogCard, !isDark && styles.dialogCardLight]}>
          <View style={styles.dialogIconCircle}>
            <MessageCircle size={26} color="#34D399" />
          </View>
          <Text style={[styles.dialogTitle, !isDark && styles.textDark]}>
            Encomenda Registada!
          </Text>
          {refText ? <Text style={styles.dialogHighlight}>{refText}</Text> : null}
          <Text style={[styles.dialogSub, !isDark && styles.textMutedDark]}>
            {messageText}
          </Text>

          {showIbanCopy && (
            <View style={[styles.ibanCopyBox, !isDark && styles.ibanCopyBoxLight]}>
              <Text style={[styles.ibanCopyLabel, !isDark && styles.textMutedDark]}>
                IBAN PARA TRANSFERÊNCIA
              </Text>
              <Text style={[styles.ibanCopyValue, !isDark && styles.textDark]} selectable>
                {STORE_IBAN}
              </Text>
              <TouchableOpacity
                onPress={handleCopyIban}
                style={[styles.ibanCopyBtn, copied && styles.ibanCopyBtnDone]}
                activeOpacity={0.85}
              >
                {copied ? (
                  <Check size={14} color="#FFFFFF" strokeWidth={2.8} />
                ) : (
                  <Copy size={14} color="#FFFFFF" />
                )}
                <Text style={styles.ibanCopyBtnText}>
                  {copied ? 'IBAN Copiado!' : 'Copiar IBAN'}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity onPress={onOpenWhatsApp} style={styles.dialogPrimaryBtn} activeOpacity={0.85}>
            <Text style={styles.dialogPrimaryBtnText}>Abrir WhatsApp Agora</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={onClose}
            style={[styles.dialogSecondaryBtn, !isDark && styles.dialogSecondaryBtnLight]}
            activeOpacity={0.85}
          >
            <Text style={[styles.dialogSecondaryBtnText, !isDark && styles.textDark]}>
              Fechar
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
});

export const CartCheckoutModal = memo(function CartCheckoutModal({
  visible,
  cart,
  products,
  stockRegistry,
  customer,
  delivery,
  payment,
  submitting,
  errorMsg,
  isDark = true,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onChangeCustomer,
  onChangeDelivery,
  onChangePayment,
  onSubmitOrder,
  onClose,
}) {
  const { width } = useWindowDimensions();
  const isCompactPhone = width < 380;
  const [step, setStep] = useState(1);
  const [localErr, setLocalErr] = useState('');

  useEffect(() => {
    if (visible) {
      setStep(1);
      setLocalErr('');
    }
  }, [visible]);

  useEffect(() => {
    if (cart.length === 0 && step !== 1) {
      setStep(1);
    }
  }, [cart.length, step]);

  if (!visible) return null;

  const subtotal = cart.reduce((acc, i) => acc + i.price * i.qty, 0);
  const totalQty = cart.reduce((acc, i) => acc + i.qty, 0);
  const isFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD - 0.001 || subtotal === 0;
  const shipping = delivery === 'ctt' ? (isFreeShipping ? 0 : SHIPPING_COST) : 0;
  const finalTotal = subtotal === 0 ? 0 : subtotal + shipping;

  const validateStep = (s) => {
    setLocalErr('');
    if (s === 1) {
      if (cart.length === 0) {
        setLocalErr('O teu carrinho está vazio.');
        return false;
      }
      return true;
    }
    if (s === 2) {
      if (!customer.name.trim()) {
        setLocalErr('Por favor indica o teu nome.');
        return false;
      }
      const digits = customer.phone.replace(/\D/g, '');
      if (digits.length < 9) {
        setLocalErr('Indica um contacto telefónico válido (mín. 9 dígitos).');
        return false;
      }
      return true;
    }
    if (s === 3 && delivery === 'ctt') {
      if (!customer.address.trim()) {
        setLocalErr('Por favor indica a morada para envio por CTT.');
        return false;
      }
      if (!/^\d{4}-\d{3}$/.test(customer.postal.trim()) || !customer.city.trim()) {
        setLocalErr('Indica um Código Postal válido (ex: 4480-123) e Localidade.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      triggerHaptic('light');
      setStep((s) => Math.min(4, s + 1));
    }
  };

  const handleStepTap = (target) => {
    if (target < step) {
      setLocalErr('');
      setStep(target);
    } else if (target > step) {
      for (let s = step; s < target; s += 1) {
        if (!validateStep(s)) return;
      }
      setStep(target);
    }
  };

  const handleFinish = () => {
    if (!validateStep(1)) return setStep(1);
    if (!validateStep(2)) return setStep(2);
    if (!validateStep(3)) return setStep(3);
    onSubmitOrder({ subtotal, shipping, total: finalTotal });
  };

  const displayError = localErr || errorMsg;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.fullBackdrop, !isDark && styles.fullBackdropLight]}
      >
        <View style={[styles.fullSheet, isDark ? styles.sheetDark : styles.sheetLight]}>
          {/* Header */}
          <View style={[styles.modalHeader, !isDark && styles.modalHeaderLight]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <ShoppingBag size={20} color="#34D399" />
              <Text style={[styles.modalTitle, !isDark && styles.textDark]}>
                O Teu Carrinho ({totalQty})
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.iconCloseBtn, !isDark && styles.iconCloseBtnLight]}
              accessibilityLabel="Fechar carrinho"
            >
              <X size={20} color={isDark ? '#E2ECE6' : '#1E293B'} />
            </TouchableOpacity>
          </View>

          {/* Stepper */}
          {cart.length > 0 && (
            <View style={[styles.stepperRow, isCompactPhone && { paddingHorizontal: 8, gap: 3 }, !isDark && styles.stepperRowLight]}>
              {[
                { id: 1, label: 'Artigos' },
                { id: 2, label: 'Dados' },
                { id: 3, label: 'Entrega' },
                { id: 4, label: 'Pagar' },
              ].map((st) => {
                const isAct = st.id === step;
                const isDone = st.id < step;
                return (
                  <TouchableOpacity
                    key={st.id}
                    onPress={() => handleStepTap(st.id)}
                    style={[
                      styles.stepChip,
                      isAct && styles.stepChipActive,
                      isDone && styles.stepChipDone,
                    ]}
                  >
                    <View style={[styles.stepNum, (isAct || isDone) && styles.stepNumActive]}>
                      {isDone ? (
                        <Check size={11} color="#FFFFFF" strokeWidth={3} />
                      ) : (
                        <Text style={[styles.stepNumText, isAct && { color: '#FFFFFF' }]}>
                          {st.id}
                        </Text>
                      )}
                    </View>
                    <Text
                      style={[
                        styles.stepChipText,
                        isCompactPhone && { fontSize: 10.5 },
                        !isDark && styles.textMutedDark,
                        isAct && { color: isDark ? '#34D399' : '#00874E', fontWeight: '800' },
                      ]}
                      numberOfLines={1}
                    >
                      {st.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {displayError ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>{displayError}</Text>
            </View>
          ) : null}

          <ScrollView
            style={styles.detailScroll}
            contentContainerStyle={styles.detailScrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {cart.length === 0 ? (
              <View style={styles.emptyCartWrap}>
                <ShoppingBag size={42} color={isDark ? '#34D399' : '#00874E'} />
                <Text style={[styles.emptyCartTitle, !isDark && styles.textDark]}>
                  O teu carrinho está vazio
                </Text>
                <Text style={[styles.emptyCartSub, !isDark && styles.textMutedDark]}>
                  Equipa-te com o material oficial do Grupo 39 e apoia o Rio Ave FC!
                </Text>
                <TouchableOpacity onPress={onClose} style={styles.dialogPrimaryBtn}>
                  <Text style={styles.dialogPrimaryBtnText}>Explorar Loja</Text>
                </TouchableOpacity>
              </View>
            ) : step === 1 ? (
              <View style={{ gap: 12 }}>
                {/* Aviso de Portes Grátis CTT */}
                <View style={[styles.shippingPromoBox, !isDark && styles.shippingPromoBoxLight]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Package size={15} color={isDark ? '#34D399' : '#00874E'} />
                    <Text style={[styles.shippingPromoText, !isDark && styles.textDark]}>
                      {isFreeShipping
                        ? 'Portes Grátis CTT desbloqueados!'
                        : `Faltam ${formatEuro(FREE_SHIPPING_THRESHOLD - subtotal)} para Portes Grátis CTT`}
                    </Text>
                  </View>
                  <View style={[styles.shippingBarTrack, !isDark && styles.shippingBarTrackLight]}>
                    <View
                      style={[
                        styles.shippingBarFill,
                        {
                          width: `${Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100))}%`,
                        },
                      ]}
                    />
                  </View>
                </View>

                {cart.map((item) => {
                  const prod = products.find((p) => p.id === item.id);
                  const maxStock = prod ? getAvailableStock(prod, item.size, stockRegistry) : Infinity;
                  const atMax = Number.isFinite(maxStock) && item.qty >= maxStock;
                  return (
                    <View
                      key={item.key}
                      style={[styles.cartItemCard, !isDark && styles.cartItemCardLight]}
                    >
                      {item.image ? (
                        <Image
                          source={{ uri: item.image }}
                          style={[styles.cartItemImg, isCompactPhone && { width: 56, height: 56 }]}
                          resizeMode="cover"
                        />
                      ) : null}
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={[styles.cartItemTitle, !isDark && styles.textDark]} numberOfLines={1}>
                          {item.name}
                        </Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 3 }}>
                          <Text style={styles.cartItemUnitPrice}>{formatEuro(item.price)}</Text>
                          {item.size ? (
                            <View style={[styles.sizeTag, !isDark && styles.sizeTagLight]}>
                              <Text style={[styles.sizeTagText, !isDark && styles.textDark]}>
                                Tam: {item.size}
                              </Text>
                            </View>
                          ) : null}
                        </View>
                        <View style={styles.qtyRow}>
                          <TouchableOpacity
                            onPress={() => onUpdateQty(item.key, -1)}
                            style={[styles.qtyBtn, !isDark && styles.qtyBtnLight]}
                          >
                            <Minus size={14} color={isDark ? '#FFFFFF' : '#111827'} />
                          </TouchableOpacity>
                          <Text style={[styles.qtyVal, !isDark && styles.textDark]}>{item.qty}</Text>
                          <TouchableOpacity
                            disabled={atMax}
                            onPress={() => onUpdateQty(item.key, 1)}
                            style={[styles.qtyBtn, !isDark && styles.qtyBtnLight, atMax && { opacity: 0.35 }]}
                          >
                            <Plus size={14} color={isDark ? '#FFFFFF' : '#111827'} />
                          </TouchableOpacity>
                        </View>
                      </View>
                      <View style={{ alignItems: 'flex-end', justifyContent: 'space-between' }}>
                        <Text style={[styles.cartItemTotal, !isDark && styles.textDark]}>
                          {formatEuro(item.price * item.qty)}
                        </Text>
                        <TouchableOpacity onPress={() => onRemoveItem(item.key)} style={{ padding: 4 }}>
                          <Text style={styles.removeText}>Remover</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })}
                <TouchableOpacity onPress={onClearCart} style={styles.clearCartBtn}>
                  <Trash2 size={14} color="#F87171" />
                  <Text style={styles.clearCartText}>Limpar carrinho</Text>
                </TouchableOpacity>
              </View>
            ) : step === 2 ? (
              <View style={{ gap: 14 }}>
                <Text style={[styles.stepHeading, !isDark && styles.textDark]}>Os Teus Dados</Text>
                <Text style={[styles.stepSub, !isDark && styles.textMutedDark]}>
                  Indica o teu nome e contacto para confirmarmos a encomenda.
                </Text>
                <View style={styles.fieldGroup}>
                  <Text style={[styles.fieldLabel, !isDark && styles.textMutedDark]}>NOME DO ADEPTO *</Text>
                  <TextInput
                    nativeID="store-order-name"
                    autoComplete="name"
                    value={customer.name}
                    onChangeText={(v) => onChangeCustomer('name', v)}
                    placeholder="Ex: Diogo Silva"
                    placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                    style={[styles.textInput, !isDark && styles.textInputLight]}
                  />
                </View>
                <View style={styles.fieldGroup}>
                  <Text style={[styles.fieldLabel, !isDark && styles.textMutedDark]}>TELEMÓVEL / WHATSAPP *</Text>
                  <TextInput
                    nativeID="store-order-phone"
                    autoComplete="tel"
                    value={customer.phone}
                    onChangeText={(v) => onChangeCustomer('phone', v)}
                    placeholder="Ex: 912 345 678"
                    keyboardType="phone-pad"
                    placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                    style={[styles.textInput, !isDark && styles.textInputLight]}
                  />
                </View>
              </View>
            ) : step === 3 ? (
              <View style={{ gap: 14 }}>
                <Text style={[styles.stepHeading, !isDark && styles.textDark]}>Método de Entrega</Text>
                <View style={styles.optionGrid}>
                  <TouchableOpacity
                    onPress={() => onChangeDelivery('sede')}
                    style={[
                      styles.optionCard,
                      !isDark && styles.optionCardLight,
                      delivery === 'sede' && styles.optionCardActive,
                    ]}
                  >
                    <Home size={20} color={delivery === 'sede' ? '#34D399' : '#94A3B8'} />
                    <Text style={[styles.optionTitle, !isDark && styles.textDark]}>Na Sede G39</Text>
                    <Text style={[styles.optionSub, !isDark && styles.textMutedDark]}>
                      Portes Grátis · Vila do Conde
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => onChangeDelivery('ctt')}
                    style={[
                      styles.optionCard,
                      !isDark && styles.optionCardLight,
                      delivery === 'ctt' && styles.optionCardActive,
                    ]}
                  >
                    <Package size={20} color={delivery === 'ctt' ? '#34D399' : '#94A3B8'} />
                    <Text style={[styles.optionTitle, !isDark && styles.textDark]}>Envio por CTT</Text>
                    <Text style={[styles.optionSub, !isDark && styles.textMutedDark]}>
                      {isFreeShipping ? 'Portes Grátis' : `Portes: ${formatEuro(SHIPPING_COST)}`}
                    </Text>
                  </TouchableOpacity>
                </View>

                {delivery === 'ctt' && (
                  <View style={{ gap: 12, marginTop: 4 }}>
                    <View style={styles.fieldGroup}>
                      <Text style={[styles.fieldLabel, !isDark && styles.textMutedDark]}>MORADA COMPLETA *</Text>
                      <TextInput
                        nativeID="store-order-address"
                        autoComplete="street-address"
                        value={customer.address}
                        onChangeText={(v) => onChangeCustomer('address', v)}
                        placeholder="Ex: Av. dos Arcos, nº 39, 2º Dto"
                        placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                        style={[styles.textInput, !isDark && styles.textInputLight]}
                      />
                    </View>
                    <View style={{ flexDirection: 'row', gap: 10 }}>
                      <View style={[styles.fieldGroup, { flex: 1 }]}>
                        <Text style={[styles.fieldLabel, !isDark && styles.textMutedDark]}>CÓDIGO POSTAL *</Text>
                        <TextInput
                          nativeID="store-order-postal"
                          autoComplete="postal-code"
                          value={customer.postal}
                          onChangeText={(v) => {
                            const digits = v.replace(/\D/g, '').slice(0, 7);
                            onChangeCustomer('postal', digits.length > 4 ? `${digits.slice(0, 4)}-${digits.slice(4)}` : digits);
                          }}
                          placeholder="4480-123"
                          keyboardType="number-pad"
                          maxLength={8}
                          placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                          style={[styles.textInput, !isDark && styles.textInputLight]}
                        />
                      </View>
                      <View style={[styles.fieldGroup, { flex: 1.2 }]}>
                        <Text style={[styles.fieldLabel, !isDark && styles.textMutedDark]}>LOCALIDADE *</Text>
                        <TextInput
                          nativeID="store-order-city"
                          autoComplete="address-level2"
                          value={customer.city}
                          onChangeText={(v) => onChangeCustomer('city', v)}
                          placeholder="Vila do Conde"
                          placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                          style={[styles.textInput, !isDark && styles.textInputLight]}
                        />
                      </View>
                    </View>
                  </View>
                )}
              </View>
            ) : (
              <View style={{ gap: 14 }}>
                <Text style={[styles.stepHeading, !isDark && styles.textDark]}>Método de Pagamento</Text>
                <View style={styles.optionGrid}>
                  <TouchableOpacity
                    onPress={() => onChangePayment('iban')}
                    style={[
                      styles.optionCard,
                      !isDark && styles.optionCardLight,
                      payment === 'iban' && styles.optionCardActive,
                    ]}
                  >
                    <Landmark size={20} color={payment === 'iban' ? '#34D399' : '#94A3B8'} />
                    <Text style={[styles.optionTitle, !isDark && styles.textDark]}>IBAN / Transf.</Text>
                    <Text style={[styles.optionSub, !isDark && styles.textMutedDark]}>Comprovativo</Text>
                  </TouchableOpacity>
                  {delivery !== 'ctt' && (
                    <TouchableOpacity
                      onPress={() => onChangePayment('dinheiro')}
                      style={[
                        styles.optionCard,
                        !isDark && styles.optionCardLight,
                        payment === 'dinheiro' && styles.optionCardActive,
                      ]}
                    >
                      <Banknote size={20} color={payment === 'dinheiro' ? '#34D399' : '#94A3B8'} />
                      <Text style={[styles.optionTitle, !isDark && styles.textDark]}>Dinheiro</Text>
                      <Text style={[styles.optionSub, !isDark && styles.textMutedDark]}>No Levantamento</Text>
                    </TouchableOpacity>
                  )}
                </View>

                <View style={[styles.summaryCard, !isDark && styles.summaryCardLight]}>
                  <Text style={[styles.summaryRow, !isDark && styles.textDark]}>
                    <Text style={{ fontWeight: '800' }}>Adepto:</Text> {customer.name} ({customer.phone})
                  </Text>
                  <Text style={[styles.summaryRow, !isDark && styles.textDark]}>
                    <Text style={{ fontWeight: '800' }}>Entrega:</Text>{' '}
                    {delivery === 'sede'
                      ? 'Levantamento na Sede G39'
                      : `CTT · ${customer.address}, ${customer.postal} ${customer.city}`}
                  </Text>
                  <Text style={[styles.summaryRow, !isDark && styles.textDark]}>
                    <Text style={{ fontWeight: '800' }}>Artigos:</Text> {totalQty} artigo{totalQty > 1 ? 's' : ''}
                  </Text>
                </View>
              </View>
            )}
          </ScrollView>

          {/* Footer com Totais + Navegação */}
          {cart.length > 0 && (
            <View style={[styles.checkoutFooter, !isDark && styles.detailFooterLight]}>
              <View style={styles.breakdownBox}>
                <View style={styles.breakdownRow}>
                  <Text style={[styles.breakdownLabel, !isDark && styles.textMutedDark]}>Subtotal</Text>
                  <Text style={[styles.breakdownVal, !isDark && styles.textDark]}>{formatEuro(subtotal)}</Text>
                </View>
                <View style={styles.breakdownRow}>
                  <Text style={[styles.breakdownLabel, !isDark && styles.textMutedDark]}>Portes</Text>
                  <Text style={[styles.breakdownVal, !isDark && styles.textDark]}>
                    {delivery === 'ctt' ? (isFreeShipping ? 'GRÁTIS' : formatEuro(SHIPPING_COST)) : 'GRÁTIS (Sede)'}
                  </Text>
                </View>
                <View style={styles.breakdownRow}>
                  <Text style={[styles.totalLabel, !isDark && styles.textDark]}>Total</Text>
                  <Text style={styles.totalVal}>{formatEuro(finalTotal)}</Text>
                </View>
              </View>

              <View style={{ flexDirection: 'row', gap: 10 }}>
                {step > 1 && (
                  <TouchableOpacity
                    onPress={() => {
                      setLocalErr('');
                      setStep((s) => Math.max(1, s - 1));
                    }}
                    style={[styles.prevBtn, !isDark && styles.prevBtnLight]}
                  >
                    <Text style={[styles.prevBtnText, !isDark && styles.textDark]}>← Voltar</Text>
                  </TouchableOpacity>
                )}

                {step < 4 ? (
                  <TouchableOpacity onPress={handleNext} style={[styles.nextBtn, { flex: 1 }]}>
                    <Text style={styles.nextBtnText}>
                      {step === 1
                        ? 'Continuar para Dados →'
                        : step === 2
                        ? 'Continuar para Entrega →'
                        : 'Continuar para Pagamento →'}
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <ProgressWhatsAppButton
                    submitting={submitting}
                    onConfirm={handleFinish}
                  />
                )}
              </View>
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
});

const styles = StyleSheet.create({
  fullBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.78)',
  },
  fullBackdropLight: {
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  fullSheet: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  sheetDark: {
    backgroundColor: '#060907',
  },
  sheetLight: {
    backgroundColor: '#F5F9F6',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: Platform.OS === 'ios' ? 54 : 20,
    paddingBottom: 14,
    backgroundColor: '#060907',
    borderBottomWidth: 2,
    borderBottomColor: '#008751',
    ...Platform.select({
      web: {
        paddingTop: 'max(20px, calc(env(safe-area-inset-top, 0px) + 12px))',
      },
    }),
  },
  modalHeaderLight: {
    backgroundColor: '#FFFFFF',
    borderBottomColor: '#008751',
  },
  modalTitle: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 20,
    fontWeight: '400',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    flex: 1,
    marginRight: 10,
  },
  textDark: {
    color: '#0F1F16',
  },
  textMutedDark: {
    color: '#475569',
  },
  iconCloseBtn: {
    width: 38,
    height: 38,
    borderRadius: 4,
    backgroundColor: '#0B110D',
    borderWidth: 1.5,
    borderColor: 'rgba(242, 239, 230, 0.24)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCloseBtnLight: {
    backgroundColor: 'rgba(15, 23, 42, 0.06)',
  },
  detailScroll: {
    flex: 1,
  },
  detailScrollContent: {
    padding: 18,
    paddingBottom: 28,
    gap: 14,
  },
  detailMediaBox: {
    width: '100%',
    height: 315,
    borderRadius: 4,
    backgroundColor: '#0B110D',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.35)',
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailMediaBoxLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(0, 135, 78, 0.14)',
  },
  detailMediaImg: {
    width: '100%',
    height: '100%',
  },
  galleryArrowBtn: {
    position: 'absolute',
    top: '50%',
    marginTop: -18,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0, 0, 0, 0.58)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  galleryArrowLeft: {
    left: 10,
  },
  galleryArrowRight: {
    right: 10,
  },
  galleryDotsRow: {
    position: 'absolute',
    bottom: 10,
    left: 12,
    flexDirection: 'row',
    gap: 5,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  galleryDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
  },
  galleryDotActive: {
    width: 14,
    backgroundColor: '#34D399',
  },
  zoomPill: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  zoomPillText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '700',
  },
  badgePill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  badgeExclusive: {
    backgroundColor: 'rgba(234, 179, 8, 0.18)',
    borderColor: 'rgba(234, 179, 8, 0.45)',
  },
  badgeTop: {
    backgroundColor: 'rgba(0, 168, 89, 0.18)',
    borderColor: 'rgba(0, 168, 89, 0.45)',
  },
  badgePillText: {
    fontSize: 10.5,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  detailDesc: {
    color: '#B2C5BA',
    fontSize: 14,
    lineHeight: 21,
  },
  madeToOrderBox: {
    flexDirection: 'row',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(234, 179, 8, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(234, 179, 8, 0.35)',
  },
  madeToOrderBoxLight: {
    backgroundColor: 'rgba(217, 119, 6, 0.09)',
    borderColor: 'rgba(217, 119, 6, 0.28)',
  },
  madeToOrderText: {
    flex: 1,
    color: '#FDE047',
    fontSize: 12.5,
    fontWeight: '700',
    lineHeight: 18,
  },
  madeToOrderTextLight: {
    color: '#92400E',
  },
  sizeSection: {
    gap: 10,
  },
  sizeLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  sectionSubLabel: {
    color: '#7E9689',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  guideToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(0, 168, 89, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(0, 168, 89, 0.3)',
  },
  guideToggleBtnLight: {
    backgroundColor: 'rgba(0, 135, 78, 0.08)',
    borderColor: 'rgba(0, 135, 78, 0.22)',
  },
  guideToggleText: {
    color: '#34D399',
    fontSize: 11.5,
    fontWeight: '700',
  },
  sizesRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  sizeBtn: {
    minWidth: 48,
    height: 42,
    paddingHorizontal: 12,
    borderRadius: 2,
    backgroundColor: '#0B110D',
    borderWidth: 1.5,
    borderColor: 'rgba(242, 239, 230, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sizeBtnLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(0, 135, 81, 0.28)',
  },
  sizeBtnActive: {
    backgroundColor: '#00E676',
    borderColor: '#031008',
  },
  sizeBtnOut: {
    opacity: 0.35,
  },
  sizeBtnText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#B8C8BF',
    fontSize: 13,
    fontWeight: '800',
  },
  sizeBtnTextLight: {
    color: '#334155',
  },
  sizeBtnTextActive: {
    color: '#031008',
    fontWeight: '900',
  },
  sizeBtnTextOut: {
    textDecorationLine: 'line-through',
  },
  sizeGuideCard: {
    padding: 14,
    borderRadius: 14,
    backgroundColor: '#121E17',
    borderWidth: 1,
    borderColor: 'rgba(0, 168, 89, 0.25)',
    gap: 8,
  },
  sizeGuideCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(0, 135, 78, 0.18)',
  },
  sizeGuideTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  sizeGuideRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.06)',
  },
  sizeGuideRowLight: {
    borderBottomColor: '#E2E8E5',
  },
  sizeGuideCellBold: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 12.5,
    width: 36,
  },
  sizeGuideCell: {
    color: '#9FB3A7',
    fontSize: 12.5,
  },
  sizeGuideTip: {
    color: '#9FB3A7',
    fontSize: 11.5,
    lineHeight: 16,
    marginTop: 2,
  },
  specsBox: {
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#121E17',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    gap: 8,
  },
  specsBoxLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(0, 135, 78, 0.14)',
  },
  specRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  specDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
  },
  specText: {
    color: '#CBD5E1',
    fontSize: 13,
    flex: 1,
  },
  detailFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 28 : 16,
    borderTopWidth: 2,
    borderTopColor: '#008751',
    backgroundColor: '#060907',
    ...Platform.select({
      web: {
        paddingBottom: 'max(16px, calc(env(safe-area-inset-bottom, 0px) + 12px))',
      },
    }),
  },
  detailFooterLight: {
    backgroundColor: '#FFFFFF',
    borderTopColor: '#008751',
  },
  priceLabel: {
    fontFamily: RETRO_FONTS.mono,
    color: '#B8C8BF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  detailPriceValue: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 24,
    fontWeight: '400',
    letterSpacing: 0.6,
  },
  stockPill: {
    alignSelf: 'flex-start',
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 2,
    borderWidth: 1,
  },
  stockPillText: {
    fontFamily: RETRO_FONTS.mono,
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  addBtnWrap: {
    ...RETRO_UI.btnPrimary,
    overflow: 'hidden',
  },
  addBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  addBtnText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  fsBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 8, 6, 0.97)',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 54 : 24,
    paddingBottom: Platform.OS === 'ios' ? 30 : 24,
    ...Platform.select({
      web: {
        paddingTop: 'max(24px, calc(env(safe-area-inset-top, 0px) + 12px))',
        paddingBottom: 'max(24px, calc(env(safe-area-inset-bottom, 0px) + 12px))',
      },
    }),
  },
  fsTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  fsEyebrow: {
    color: '#34D399',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  fsTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  fsCloseBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fsStage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  fsImage: {
    width: '100%',
    height: '100%',
  },
  fsFooter: {
    alignItems: 'center',
  },
  fsBackBtn: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  fsBackBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },
  centerBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.78)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  dialogCard: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 24,
    padding: 24,
    backgroundColor: '#121E17',
    borderWidth: 1,
    borderColor: 'rgba(0, 168, 89, 0.35)',
    alignItems: 'center',
    gap: 10,
  },
  dialogCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(0, 135, 78, 0.2)',
  },
  dialogIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: 'rgba(0, 168, 89, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(0, 168, 89, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  dialogTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
    textAlign: 'center',
  },
  dialogHighlight: {
    color: '#34D399',
    fontSize: 13.5,
    fontWeight: '800',
    textAlign: 'center',
  },
  dialogSub: {
    color: '#9FB3A7',
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginBottom: 6,
  },
  dialogPrimaryBtn: {
    width: '100%',
    backgroundColor: '#00A859',
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  dialogPrimaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  dialogSecondaryBtn: {
    width: '100%',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    alignItems: 'center',
  },
  dialogSecondaryBtnLight: {
    backgroundColor: '#EEF3EF',
  },
  dialogSecondaryBtnText: {
    color: '#E2ECE6',
    fontSize: 13.5,
    fontWeight: '700',
  },
  stepperRow: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 6,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
  },
  stepperRowLight: {
    backgroundColor: '#FFFFFF',
    borderBottomColor: '#E2E8E5',
  },
  stepChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 6,
    paddingHorizontal: 6,
    borderRadius: 10,
  },
  stepChipActive: {
    backgroundColor: 'rgba(0, 168, 89, 0.14)',
  },
  stepChipDone: {
    opacity: 0.9,
  },
  stepNum: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: 'rgba(148, 163, 184, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumActive: {
    backgroundColor: '#00A859',
  },
  stepNumText: {
    color: '#94A3B8',
    fontSize: 10.5,
    fontWeight: '800',
  },
  stepChipText: {
    color: '#94A3B8',
    fontSize: 11.5,
    fontWeight: '700',
  },
  errorBanner: {
    marginHorizontal: 18,
    marginTop: 10,
    padding: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(239, 68, 68, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
  },
  errorBannerText: {
    color: '#FCA5A5',
    fontSize: 12.5,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptyCartWrap: {
    paddingVertical: 48,
    alignItems: 'center',
    gap: 12,
  },
  emptyCartTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  emptyCartSub: {
    color: '#9FB3A7',
    fontSize: 13.5,
    textAlign: 'center',
    maxWidth: 280,
    marginBottom: 8,
  },
  cartItemCard: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    borderRadius: 4,
    backgroundColor: '#0B110D',
    borderWidth: 1.5,
    borderColor: 'rgba(242, 239, 230, 0.16)',
    ...Platform.select({
      web: { boxShadow: '3px 3px 0 rgba(0, 135, 81, 0.4)' },
    }),
  },
  cartItemCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(0, 135, 81, 0.28)',
  },
  cartItemImg: {
    width: 68,
    height: 68,
    borderRadius: 3,
    backgroundColor: '#060907',
  },
  cartItemTitle: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 16,
    fontWeight: '400',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  cartItemUnitPrice: {
    color: '#34D399',
    fontSize: 12.5,
    fontWeight: '700',
  },
  sizeTag: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  sizeTagLight: {
    backgroundColor: '#EEF3EF',
  },
  sizeTagText: {
    color: '#E2ECE6',
    fontSize: 11,
    fontWeight: '700',
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
  },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnLight: {
    backgroundColor: '#EEF3EF',
  },
  qtyVal: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    minWidth: 18,
    textAlign: 'center',
  },
  cartItemTotal: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
  removeText: {
    color: '#F87171',
    fontSize: 11.5,
    fontWeight: '700',
  },
  clearCartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
  },
  clearCartText: {
    color: '#F87171',
    fontSize: 13,
    fontWeight: '700',
  },
  stepHeading: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  stepSub: {
    color: '#9FB3A7',
    fontSize: 13,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    color: '#7E9689',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  textInput: {
    backgroundColor: '#121E17',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#FFFFFF',
    fontSize: 14.5,
  },
  textInputLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(15, 23, 42, 0.16)',
    color: '#0F1F16',
  },
  optionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  optionCard: {
    flex: 1,
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#121E17',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    gap: 4,
  },
  optionCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(15, 23, 42, 0.12)',
  },
  optionCardActive: {
    borderColor: '#00A859',
    backgroundColor: 'rgba(0, 168, 89, 0.1)',
  },
  optionTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    marginTop: 4,
  },
  optionSub: {
    color: '#9FB3A7',
    fontSize: 11.5,
    fontWeight: '600',
  },
  summaryCard: {
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#121E17',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    gap: 6,
  },
  summaryCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(0, 135, 78, 0.14)',
  },
  summaryRow: {
    color: '#CBD5E1',
    fontSize: 13,
  },
  checkoutFooter: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 28 : 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
    backgroundColor: '#0F1611',
    gap: 12,
    ...Platform.select({
      web: {
        paddingBottom: 'max(16px, calc(env(safe-area-inset-bottom, 0px) + 12px))',
      },
    }),
  },
  breakdownBox: {
    gap: 4,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  breakdownLabel: {
    color: '#9FB3A7',
    fontSize: 12.5,
  },
  breakdownVal: {
    color: '#E2ECE6',
    fontSize: 12.5,
    fontWeight: '700',
  },
  totalLabel: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  totalVal: {
    color: '#34D399',
    fontSize: 18,
    fontWeight: '900',
  },
  prevBtn: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  prevBtnLight: {
    backgroundColor: '#EEF3EF',
  },
  prevBtnText: {
    color: '#E2ECE6',
    fontSize: 13.5,
    fontWeight: '700',
  },
  nextBtn: {
    ...RETRO_UI.btnPrimary,
    paddingHorizontal: 16,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextBtnText: {
    ...RETRO_UI.btnPrimaryText,
    fontSize: 12,
  },
  shippingPromoBox: {
    padding: 11,
    borderRadius: 14,
    backgroundColor: 'rgba(0, 168, 89, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0, 168, 89, 0.28)',
    gap: 7,
  },
  shippingPromoBoxLight: {
    backgroundColor: '#EFFAF3',
    borderColor: 'rgba(0, 135, 78, 0.2)',
  },
  shippingPromoText: {
    color: '#E2ECE6',
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
  },
  shippingBarTrack: {
    height: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    overflow: 'hidden',
  },
  shippingBarTrackLight: {
    backgroundColor: 'rgba(0, 135, 78, 0.14)',
  },
  shippingBarFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#10B981',
  },
  ibanCopyBox: {
    width: '100%',
    padding: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.28)',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  ibanCopyBoxLight: {
    backgroundColor: '#F3F7F4',
    borderColor: 'rgba(0, 135, 78, 0.22)',
  },
  ibanCopyLabel: {
    color: '#9FB3A7',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  ibanCopyValue: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '900',
    letterSpacing: 0.4,
    textAlign: 'center',
  },
  ibanCopyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    ...RETRO_UI.btnPrimary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginTop: 2,
  },
  ibanCopyBtnDone: {
    backgroundColor: '#008751',
  },
  ibanCopyBtnText: {
    ...RETRO_UI.btnPrimaryText,
    fontSize: 11,
  },
});
