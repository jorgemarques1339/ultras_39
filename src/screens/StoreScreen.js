import React, { useState, useEffect, useCallback, useMemo, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Pressable,
  Image,
  RefreshControl,
  Platform,
  Linking,
  useWindowDimensions,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Rect, Circle } from 'react-native-svg';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ShoppingBag,
  MapPin,
  AlertTriangle,
} from 'lucide-react-native';
import {
  INITIAL_PRODUCTS,
  COVER_SLIDES,
  SIZES_LIST,
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_COST,
  STORE_WHATSAPP_PHONE,
  formatEuro,
  getVariantInfo,
  isVariantOutOfStock,
  getAvailableStock,
  getStockBadgeState,
  syncStoreStock,
  createPendingOrder,
  buildWhatsAppOrderMessage,
} from '../services/storeService';
import {
  ProductDetailModal,
  FullscreenImageModal,
  AddedToCartModal,
  WhatsAppConfirmModal,
  CartCheckoutModal,
} from '../components/StoreModals';
import { triggerHaptic } from '../utils/haptics';

const CART_STORAGE_KEY = '@grupo39_store_cart';
const CUSTOMER_STORAGE_KEY = '@grupo39_store_customer';

function getProductSortRank(product, stockRegistry) {
  if (product.comingSoon) return 2;
  if (product.madeToOrder) return 0;
  const hasStock = product.hasSizes
    ? SIZES_LIST.some((sz) => !isVariantOutOfStock(product, sz, stockRegistry))
    : !isVariantOutOfStock(product, null, stockRegistry);
  return hasStock ? 0 : 1;
}

function StoreScreen({ isDark = true, isActive = false }) {
  const { width, height } = useWindowDimensions();
  const isTablet = width >= 650;
  const isSmallScreen = height < 740;
  const isCompactPhone = width < 390;
  const isNarrowPhone = width < 350;
  const numCols = isTablet ? 3 : isNarrowPhone ? 1 : 2;
  const heroHeight = isTablet ? 400 : isSmallScreen ? 245 : isCompactPhone ? 285 : 330;

  const [stockRegistry, setStockRegistry] = useState({});
  const [productOverrides, setProductOverrides] = useState({});
  const [stockLoaded, setStockLoaded] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [coverIndex, setCoverIndex] = useState(0);
  const [productImageIndex, setProductImageIndex] = useState({});
  const [selectedSizes, setSelectedSizes] = useState(() => {
    const init = {};
    INITIAL_PRODUCTS.forEach((p) => {
      if (p.hasSizes && !p.requireSizeSelection) init[p.id] = 'L';
    });
    return init;
  });

  const [cart, setCart] = useState([]);
  const [cartHydrated, setCartHydrated] = useState(false);
  const [delivery, setDelivery] = useState('sede');
  const [payment, setPayment] = useState('iban');
  const [customer, setCustomer] = useState({
    name: '',
    phone: '',
    address: '',
    postal: '',
    city: '',
  });

  const [detailProductId, setDetailProductId] = useState(null);
  const [fullscreenVisible, setFullscreenVisible] = useState(false);
  const [addedModalLabel, setAddedModalLabel] = useState('');
  const [addedModalVisible, setAddedModalVisible] = useState(false);
  const [cartVisible, setCartVisible] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [waConfirm, setWaConfirm] = useState({
    visible: false,
    url: '',
    refText: '',
    msgText: '',
  });
  const [toastMsg, setToastMsg] = useState('');

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return undefined;
    const t = setTimeout(() => setToastMsg(''), 3000);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const products = useMemo(() => {
    return INITIAL_PRODUCTS.map((p) => ({
      ...p,
      ...(productOverrides[p.id] || {}),
    }));
  }, [productOverrides]);

  const orderedProducts = useMemo(() => {
    return [...products].sort(
      (a, b) => getProductSortRank(a, stockRegistry) - getProductSortRank(b, stockRegistry)
    );
  }, [products, stockRegistry]);

  // Hidratar carrinho e dados do cliente guardados
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [rawCart, rawCust] = await Promise.all([
          AsyncStorage.getItem(CART_STORAGE_KEY),
          AsyncStorage.getItem(CUSTOMER_STORAGE_KEY),
        ]);
        if (!active) return;
        if (rawCart) {
          const parsed = JSON.parse(rawCart);
          if (Array.isArray(parsed)) setCart(parsed);
        }
        if (rawCust) {
          const parsedCust = JSON.parse(rawCust);
          if (parsedCust && typeof parsedCust === 'object') {
            setCustomer((prev) => ({ ...prev, ...parsedCust }));
          }
        }
      } catch (_) {
      } finally {
        if (active) setCartHydrated(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!cartHydrated) return;
    AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart)).catch(() => {});
  }, [cart, cartHydrated]);

  const runStockSync = useCallback(async () => {
    try {
      const { stockRegistry: nextReg, productOverrides: nextOv } = await syncStoreStock(INITIAL_PRODUCTS);
      setStockRegistry(nextReg);
      setProductOverrides(nextOv);
      setStockLoaded(true);

      const mergedProducts = INITIAL_PRODUCTS.map((p) => ({
        ...p,
        ...(nextOv[p.id] || {}),
      }));

      setSelectedSizes((prev) => {
        const next = { ...prev };
        mergedProducts.forEach((p) => {
          if (p.hasSizes && !p.madeToOrder && !p.requireSizeSelection) {
            const cur = next[p.id] || 'L';
            if (isVariantOutOfStock(p, cur, nextReg)) {
              const firstAvail = SIZES_LIST.find((sz) => !isVariantOutOfStock(p, sz, nextReg));
              if (firstAvail) next[p.id] = firstAvail;
            }
          }
        });
        return next;
      });

      setCart((prevCart) => {
        let changed = false;
        const nextCart = prevCart.reduce((acc, item) => {
          const prod = mergedProducts.find((p) => p.id === item.id);
          if (prod && !prod.comingSoon && prod.price > 0 && item.price !== prod.price) {
            item = { ...item, price: prod.price };
            changed = true;
          }
          const info = prod ? getVariantInfo(prod, item.size, nextReg) : null;
          if (info && !prod?.madeToOrder) {
            const avail = info.ativo ? Math.max(0, Number(info.stock_atual) || 0) : 0;
            if (avail <= 0) {
              changed = true;
              return acc;
            }
            if (item.qty > avail) {
              item = { ...item, qty: avail, varianteId: info.id };
              changed = true;
            } else if (item.varianteId !== info.id) {
              item = { ...item, varianteId: info.id };
            }
          }
          acc.push(item);
          return acc;
        }, []);
        if (changed) {
          showToast('Quantidades do carrinho ajustadas ao stock atual.');
        }
        return changed ? nextCart : prevCart;
      });
    } catch (_) {
      setStockLoaded(true);
    }
  }, [showToast]);

  useEffect(() => {
    if (isActive) {
      runStockSync();
    }
  }, [isActive, runStockSync]);

  // Slideshow Lookbook Hero
  useEffect(() => {
    if (!isActive || COVER_SLIDES.length <= 1) return undefined;
    const timer = setInterval(() => {
      setCoverIndex((prev) => (prev + 1) % COVER_SLIDES.length);
    }, 3800);
    return () => clearInterval(timer);
  }, [isActive]);

  const handleRefresh = useCallback(async () => {
    if (refreshing) return;
    triggerHaptic('light');
    setRefreshing(true);
    try {
      await runStockSync();
    } finally {
      setRefreshing(false);
    }
  }, [refreshing, runStockSync]);

  const handleCycleProductImage = useCallback((productId, delta) => {
    const prod = INITIAL_PRODUCTS.find((p) => p.id === productId);
    const len = prod?.images?.length || 1;
    if (len <= 1) return;
    triggerHaptic('light');
    setProductImageIndex((prev) => {
      const cur = prev[productId] || 0;
      return { ...prev, [productId]: (cur + delta + len) % len };
    });
  }, []);

  const handleSelectSize = useCallback(
    (productId, size) => {
      const prod = products.find((p) => p.id === productId);
      if (prod && isVariantOutOfStock(prod, size, stockRegistry)) return;
      triggerHaptic('light');
      setSelectedSizes((prev) => ({ ...prev, [productId]: size }));
    },
    [products, stockRegistry]
  );

  const handleAddToCart = useCallback(
    (product, explicitSize = null) => {
      if (!product) return;
      if (product.comingSoon) {
        showToast('Este artigo estará disponível em breve!');
        return;
      }

      const size = product.hasSizes
        ? explicitSize || selectedSizes[product.id] || (product.requireSizeSelection ? null : 'L')
        : null;

      if (product.hasSizes && !size) {
        triggerHaptic('warning');
        showToast(`Escolhe primeiro o tamanho obrigatório de ${product.name}!`);
        return;
      }

      const info = getVariantInfo(product, size, stockRegistry);
      const availStock = getAvailableStock(product, size, stockRegistry);
      if (availStock <= 0) {
        showToast('Esta variante encontra-se esgotada.');
        return;
      }

      const cartKey = product.hasSizes ? `${product.id}_${size}` : product.id;
      const existing = cart.find((i) => i.key === cartKey);
      const curQty = existing ? existing.qty : 0;

      if (curQty + 1 > availStock) {
        showToast(`Stock máximo atingido (${availStock} disponível).`);
        return;
      }

      triggerHaptic('success');
      setCart((prev) => {
        if (existing) {
          return prev.map((i) =>
            i.key === cartKey
              ? { ...i, qty: i.qty + 1, varianteId: info?.id || i.varianteId }
              : i
          );
        }
        return [
          ...prev,
          {
            key: cartKey,
            id: product.id,
            varianteId: info?.id || null,
            name: product.name,
            price: product.price,
            size,
            image: product.image,
            qty: 1,
          },
        ];
      });

      setDetailProductId(null);
      setAddedModalLabel(
        `${product.name}${size ? ` (Tam: ${size})` : ''} · ${formatEuro(product.price)}`
      );
      setAddedModalVisible(true);
    },
    [cart, selectedSizes, showToast, stockRegistry]
  );

  const handleUpdateQty = useCallback(
    (key, delta) => {
      const target = cart.find((i) => i.key === key);
      if (!target) return;
      if (delta > 0) {
        const prod = products.find((p) => p.id === target.id);
        const avail = prod ? getAvailableStock(prod, target.size, stockRegistry) : Infinity;
        if (target.qty + delta > avail) {
          showToast(`Apenas ${avail} unidade(s) em stock.`);
          return;
        }
      }
      triggerHaptic('light');
      setCart((prev) =>
        prev
          .map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i))
          .filter((i) => i.qty > 0)
      );
    },
    [cart, products, showToast, stockRegistry]
  );

  const handleRemoveItem = useCallback((key) => {
    triggerHaptic('light');
    setCart((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const handleClearCart = useCallback(() => {
    triggerHaptic('medium');
    setCart([]);
    showToast('Carrinho limpo!');
  }, [showToast]);

  const handleChangeDelivery = useCallback(
    (nextDel) => {
      setDelivery(nextDel);
      if (nextDel === 'ctt' && payment === 'dinheiro') {
        setPayment('iban');
      }
    },
    [payment]
  );

  const handleOpenExternalUrl = useCallback((url) => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      return Boolean(window.open(url, '_blank', 'noopener,noreferrer'));
    }
    Linking.openURL(url).catch(() => {});
    return true;
  }, []);

  const handleSubmitOrder = useCallback(
    async ({ shipping, total }) => {
      if (cart.length === 0) return;
      setOrderError('');
      setSubmittingOrder(true);

      AsyncStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(customer)).catch(() => {});

      const listaItens = cart.map((item) => {
        const prod = products.find((p) => p.id === item.id);
        const info = prod ? getVariantInfo(prod, item.size, stockRegistry) : null;
        const unitPrice = info && info.preco != null ? info.preco : Number(item.price) || 0;
        return {
          variante_id: item.varianteId || info?.id || null,
          produto_nome: item.name,
          tamanho: item.size || info?.tamanho || 'Único',
          quantidade: Number(item.qty) || 1,
          preco: unitPrice,
        };
      });

      const valorTotal = Number(
        (listaItens.reduce((acc, it) => acc + it.preco * it.quantidade, 0) + shipping).toFixed(2)
      );

      let pedidoId = null;
      try {
        const created = await createPendingOrder({ itens: listaItens, valor_total: valorTotal });
        pedidoId = created?.id || null;
      } catch (err) {
        setSubmittingOrder(false);
        setOrderError(err?.message || 'Erro ao registar encomenda. Tenta novamente.');
        return;
      }

      setSubmittingOrder(false);

      const msg = buildWhatsAppOrderMessage({
        pedidoId,
        name: customer.name.trim(),
        phoneCust: customer.phone.trim(),
        delivery,
        address: customer.address.trim(),
        postal: customer.postal.trim(),
        city: customer.city.trim(),
        payment,
        cart,
        shipping,
        total,
      });

      const waUrl = `https://wa.me/${STORE_WHATSAPP_PHONE}?text=${encodeURIComponent(msg)}`;
      const opened = handleOpenExternalUrl(waUrl);

      setCart([]);
      setCartVisible(false);
      setWaConfirm({
        visible: true,
        url: waUrl,
        refText: pedidoId ? `Ref. #${pedidoId}` : `${listaItens.length} artigo(s) · ${formatEuro(total)}`,
        msgText: opened
          ? 'Se o WhatsApp não abriu automaticamente, clica no botão abaixo:'
          : 'Clica no botão abaixo para abrir o WhatsApp com a tua encomenda:',
      });
    },
    [cart, customer, delivery, handleOpenExternalUrl, payment, products, stockRegistry]
  );

  const totalItems = useMemo(() => cart.reduce((acc, i) => acc + i.qty, 0), [cart]);
  const subtotal = useMemo(() => cart.reduce((acc, i) => acc + i.price * i.qty, 0), [cart]);
  const isFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD - 0.001 || subtotal === 0;
  const currentTotal =
    subtotal === 0
      ? 0
      : subtotal + (delivery === 'ctt' ? (isFreeShipping ? 0 : SHIPPING_COST) : 0);

  const detailProduct = useMemo(
    () => products.find((p) => p.id === detailProductId) || null,
    [detailProductId, products]
  );

  return (
    <View style={[styles.container, !isDark && styles.containerLight]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: isTablet ? 125 : 120 },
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
      >
        {/* 1. LOOKBOOK HERO EDGE-TO-EDGE */}
        <View style={[styles.heroWrap, { height: heroHeight }]}>
          <Image
            source={{ uri: COVER_SLIDES[coverIndex] }}
            style={styles.heroImage}
            resizeMode="cover"
          />
          <LinearGradient
            colors={[
              'rgba(10, 14, 11, 0.16)',
              'rgba(10, 14, 11, 0)',
              'rgba(10, 14, 11, 0.55)',
              'rgba(13, 17, 14, 0.94)',
            ]}
            locations={[0, 0.45, 0.72, 1]}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />

          {/* Ações Sociais Topo Direito */}
          <View style={styles.heroTopActions}>
            <TouchableOpacity
              onPress={() => handleOpenExternalUrl('https://www.instagram.com/ultras_grupo39')}
              style={styles.heroActionCircle}
              accessibilityLabel="Instagram Grupo 39"
            >
              <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                <Rect x={2.5} y={2.5} width={19} height={19} rx={5.5} stroke="#FFFFFF" strokeWidth={2} />
                <Circle cx={12} cy={12} r={4.2} stroke="#FFFFFF" strokeWidth={2} />
                <Circle cx={17.5} cy={6.5} r={1.2} fill="#FFFFFF" />
              </Svg>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleOpenExternalUrl('https://maps.google.com/?q=Estadio+do+Rio+Ave+FC')}
              style={styles.heroActionCircle}
              accessibilityLabel="Sede Grupo 39"
            >
              <MapPin size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* Barra Inferior Hero */}
          <View style={[styles.heroBottomBar, isCompactPhone && { paddingHorizontal: 12, paddingVertical: 12 }]}>
            <View style={styles.heroBrandCluster}>
              <View style={[styles.heroAvatarRing, isCompactPhone && { width: 38, height: 38, borderRadius: 19 }]}>
                <Image
                  source={require('../../assets/logo_39.png')}
                  style={styles.heroAvatarImg}
                  resizeMode="contain"
                />
              </View>
              <Text style={[styles.heroTitle, isCompactPhone && { fontSize: 15 }]}>
                LOJA <Text style={{ color: '#34D399' }}>OFICIAL</Text>
              </Text>
            </View>

            <View style={styles.heroDotsRow}>
              {COVER_SLIDES.map((_, idx) => (
                <TouchableOpacity
                  key={idx}
                  onPress={() => setCoverIndex(idx)}
                  hitSlop={6}
                  style={[styles.heroDot, idx === coverIndex && styles.heroDotActive]}
                />
              ))}
            </View>
          </View>
        </View>

        {/* 2. CABEÇALHO CATÁLOGO */}
        <View style={[styles.catalogCue, isSmallScreen && { marginTop: 12, marginBottom: 10 }]}>
          <Text style={[styles.catalogCueText, isCompactPhone && { fontSize: 16 }, !isDark && styles.textDark]}>Ver Artigos</Text>
          <View style={[styles.catalogCueArrow, isCompactPhone && { width: 26, height: 26, borderRadius: 13 }]}>
            <ChevronDown size={isCompactPhone ? 15 : 17} color="#FFFFFF" strokeWidth={2.8} />
          </View>
        </View>

        {/* 3. GRELHA DE PRODUTOS */}
        <View style={[styles.gridWrap, isCompactPhone && { paddingHorizontal: 10, rowGap: 10 }]}>
          {orderedProducts.map((product) => {
            const imgs = product.images?.length ? product.images : product.image ? [product.image] : [];
            const activeImgIdx = productImageIndex[product.id] || 0;
            const safeImgIdx = imgs.length ? ((activeImgIdx % imgs.length) + imgs.length) % imgs.length : 0;
            const currentSize = product.hasSizes
              ? selectedSizes[product.id] || (product.requireSizeSelection ? null : 'L')
              : null;
            const isOut = isVariantOutOfStock(product, currentSize, stockRegistry);
            const stockState = product.comingSoon
              ? { text: 'Disponível em breve', tone: 'loading' }
              : getStockBadgeState(product, currentSize, stockRegistry, stockLoaded);

            const stockColor =
              stockState.tone === 'ok'
                ? '#34D399'
                : stockState.tone === 'low' || stockState.tone === 'made'
                ? isDark
                  ? '#FDE047'
                  : '#B45309'
                : stockState.tone === 'out'
                ? '#F87171'
                : '#94A3B8';

            return (
              <View
                key={product.id}
                style={[
                  styles.productCard,
                  isCompactPhone && styles.productCardCompact,
                  !isDark && styles.productCardLight,
                  {
                    width:
                      numCols === 1
                        ? '100%'
                        : numCols === 2
                        ? '48.6%'
                        : '31.8%',
                  },
                ]}
              >
                {/* Badge */}
                <View
                  style={[
                    styles.cardBadge,
                    isCompactPhone && { top: 12, left: 12, paddingHorizontal: 6, paddingVertical: 2 },
                    product.badgeType === 'top' ? styles.cardBadgeTop : styles.cardBadgeExclusive,
                  ]}
                >
                  <Text
                    style={[
                      styles.cardBadgeText,
                      isCompactPhone && { fontSize: 8.5 },
                      { color: product.badgeType === 'top' ? '#34D399' : '#FDE047' },
                    ]}
                    numberOfLines={1}
                  >
                    {product.badge}
                  </Text>
                </View>

                {/* Imagem */}
                <Pressable
                  onPress={() => {
                    triggerHaptic('light');
                    setDetailProductId(product.id);
                  }}
                  style={[styles.thumbBox, !isDark && styles.thumbBoxLight]}
                >
                  {imgs[safeImgIdx] ? (
                    <Image
                      source={{ uri: imgs[safeImgIdx] }}
                      style={styles.thumbImg}
                      resizeMode="cover"
                    />
                  ) : null}

                  {imgs.length > 1 && (
                    <>
                      <TouchableOpacity
                        onPress={(e) => {
                          e.stopPropagation?.();
                          handleCycleProductImage(product.id, -1);
                        }}
                        style={[styles.thumbArrow, styles.thumbArrowLeft]}
                        hitSlop={6}
                      >
                        <ChevronLeft size={14} color="#FFFFFF" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={(e) => {
                          e.stopPropagation?.();
                          handleCycleProductImage(product.id, 1);
                        }}
                        style={[styles.thumbArrow, styles.thumbArrowRight]}
                        hitSlop={6}
                      >
                        <ChevronRight size={14} color="#FFFFFF" />
                      </TouchableOpacity>
                    </>
                  )}
                </Pressable>

                {/* Título */}
                <TouchableOpacity
                  onPress={() => {
                    triggerHaptic('light');
                    setDetailProductId(product.id);
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.cardTitle, isCompactPhone && { fontSize: 13.5 }, !isDark && styles.textDark]} numberOfLines={2}>
                    {product.name}
                  </Text>
                </TouchableOpacity>

                {product.orderAlert ? (
                  <View style={[styles.orderAlertMini, !isDark && styles.orderAlertMiniLight]}>
                    <AlertTriangle size={12} color={isDark ? '#FDE047' : '#B45309'} style={{ marginTop: 2 }} />
                    <Text style={[styles.orderAlertMiniText, !isDark && { color: '#92400E' }]} numberOfLines={3}>
                      Fabrico por encomenda · Seleciona o tamanho
                    </Text>
                  </View>
                ) : !product.hideCardDesc ? (
                  <Text style={[styles.cardDesc, !isDark && styles.textMutedDark]} numberOfLines={2}>
                    {product.desc}
                  </Text>
                ) : null}

                {/* Tamanhos */}
                {product.hasSizes && (
                  <View style={styles.cardSizesWrap}>
                    <Text style={[styles.cardSizeLabel, !isDark && styles.textMutedDark]}>
                      {product.requireSizeSelection ? 'TAMANHO (OBRIGATÓRIO):' : 'TAMANHO:'}
                    </Text>
                    <View style={styles.cardSizesRow}>
                      {SIZES_LIST.map((sz) => {
                        const szOut = isVariantOutOfStock(product, sz, stockRegistry);
                        const isSel = currentSize === sz;
                        return (
                          <TouchableOpacity
                            key={sz}
                            disabled={szOut}
                            onPress={() => handleSelectSize(product.id, sz)}
                            style={[
                              styles.cardSizeBtn,
                              isCompactPhone && { minWidth: 27, height: 27, paddingHorizontal: 4 },
                              !isDark && styles.cardSizeBtnLight,
                              isSel && styles.cardSizeBtnActive,
                              szOut && { opacity: 0.35 },
                            ]}
                          >
                            <Text
                              style={[
                                styles.cardSizeBtnText,
                                !isDark && styles.textDark,
                                isSel && styles.cardSizeBtnTextActive,
                                szOut && { textDecorationLine: 'line-through' },
                              ]}
                            >
                              {sz}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                )}

                {/* Rodapé do Cartão */}
                <View
                  style={[
                    styles.cardBottom,
                    isCompactPhone && numCols === 2 && styles.cardBottomCompact,
                    !isDark && styles.cardBottomLight,
                  ]}
                >
                  <View style={isCompactPhone && numCols === 2 ? { width: '100%' } : { flex: 1 }}>
                    <Text style={[styles.cardPriceLabel, !isDark && styles.textMutedDark]}>
                      {product.comingSoon ? 'LANÇAMENTO' : 'PREÇO'}
                    </Text>
                    <Text style={[styles.cardPrice, isCompactPhone && { fontSize: 15 }, !isDark && styles.textDark]}>
                      {product.comingSoon ? 'Em breve' : formatEuro(product.price)}
                    </Text>
                    <Text style={[styles.cardStockText, { color: stockColor }]} numberOfLines={1}>
                      {stockState.text}
                    </Text>
                  </View>

                  {!product.comingSoon && (
                    <TouchableOpacity
                      disabled={isOut}
                      activeOpacity={0.85}
                      onPress={() => handleAddToCart(product, currentSize)}
                      style={[
                        styles.cardBuyBtn,
                        isCompactPhone && numCols === 2 && { width: '100%', alignItems: 'center', paddingVertical: 8 },
                        isOut && styles.cardBuyBtnOut,
                      ]}
                    >
                      <Text style={styles.cardBuyBtnText}>
                        {isOut ? 'Esgotado' : '+ Comprar'}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.footerWrap}>
          <Text style={[styles.footerCreds, !isDark && { color: '#00874E' }]}>
            GRUPO 39 · ULTRAS RIO AVE FC · VILA DO CONDE
          </Text>
          <Text style={[styles.footerCopy, !isDark && styles.textMutedDark]}>
            © 1939 - 2026 Grupo 39. Material oficial exclusivo para sócios e adeptos vilacondenses.
          </Text>
        </View>
      </ScrollView>

      {/* Pílula Flutuante de Carrinho */}
      {totalItems > 0 && (
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => {
            triggerHaptic('light');
            setCartVisible(true);
          }}
          style={[styles.floatingCartPill, { bottom: isTablet ? 106 : 96 }]}
          accessibilityRole="button"
          accessibilityLabel="Abrir carrinho de compras"
        >
          <ShoppingBag size={16} color="#FFFFFF" />
          <Text style={styles.floatingCartText}>
            {totalItems} artigo{totalItems > 1 ? 's' : ''}
          </Text>
          <View style={styles.floatingCartTotalPill}>
            <Text style={styles.floatingCartTotalText}>{formatEuro(currentTotal)} →</Text>
          </View>
        </TouchableOpacity>
      )}

      {/* Toast Feedback */}
      {toastMsg ? (
        <View style={[styles.toastPill, { bottom: isTablet ? 160 : 150 }]} pointerEvents="none">
          <Text style={styles.toastText}>{toastMsg}</Text>
        </View>
      ) : null}

      {/* Modais Nativos */}
      <ProductDetailModal
        visible={Boolean(detailProduct)}
        product={detailProduct}
        selectedSize={
          detailProduct?.hasSizes
            ? selectedSizes[detailProduct.id] || (detailProduct.requireSizeSelection ? null : 'L')
            : null
        }
        imageIndex={detailProduct ? productImageIndex[detailProduct.id] || 0 : 0}
        stockRegistry={stockRegistry}
        stockLoaded={stockLoaded}
        isDark={isDark}
        onSelectSize={handleSelectSize}
        onCycleImage={handleCycleProductImage}
        onOpenFullscreen={() => setFullscreenVisible(true)}
        onAddToCart={handleAddToCart}
        onClose={() => setDetailProductId(null)}
      />

      <FullscreenImageModal
        visible={fullscreenVisible}
        product={detailProduct}
        imageIndex={detailProduct ? productImageIndex[detailProduct.id] || 0 : 0}
        onCycleImage={handleCycleProductImage}
        onClose={() => setFullscreenVisible(false)}
      />

      <AddedToCartModal
        visible={addedModalVisible}
        itemLabel={addedModalLabel}
        isDark={isDark}
        onCheckout={() => {
          setAddedModalVisible(false);
          setCartVisible(true);
        }}
        onContinue={() => setAddedModalVisible(false)}
      />

      <CartCheckoutModal
        visible={cartVisible}
        cart={cart}
        products={products}
        stockRegistry={stockRegistry}
        customer={customer}
        delivery={delivery}
        payment={payment}
        submitting={submittingOrder}
        errorMsg={orderError}
        isDark={isDark}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onChangeCustomer={(field, val) => setCustomer((prev) => ({ ...prev, [field]: val }))}
        onChangeDelivery={handleChangeDelivery}
        onChangePayment={setPayment}
        onSubmitOrder={handleSubmitOrder}
        onClose={() => setCartVisible(false)}
      />

      <WhatsAppConfirmModal
        visible={waConfirm.visible}
        refText={waConfirm.refText}
        messageText={waConfirm.msgText}
        isDark={isDark}
        onOpenWhatsApp={() => {
          if (waConfirm.url) handleOpenExternalUrl(waConfirm.url);
          setWaConfirm((prev) => ({ ...prev, visible: false }));
        }}
        onClose={() => setWaConfirm((prev) => ({ ...prev, visible: false }))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D1310',
  },
  containerLight: {
    backgroundColor: '#FFFFFF',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  heroWrap: {
    width: '100%',
    height: 360,
    backgroundColor: '#0A0E0B',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
    position: 'relative',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(16, 185, 129, 0.28)',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroTopActions: {
    position: 'absolute',
    top: 14,
    right: 14,
    flexDirection: 'row',
    gap: 8,
  },
  heroActionCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(13, 17, 14, 0.62)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.24)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 10,
  },
  heroBrandCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  heroAvatarRing: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#0D110E',
    padding: 4,
    borderWidth: 2,
    borderColor: 'rgba(16, 185, 129, 0.65)',
  },
  heroAvatarImg: {
    width: '100%',
    height: '100%',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: -0.2,
  },
  heroDotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingBottom: 4,
  },
  heroDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
  },
  heroDotActive: {
    width: 20,
    backgroundColor: '#34D399',
  },
  catalogCue: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 18,
    marginBottom: 14,
  },
  catalogCueText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
  },
  catalogCueArrow: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#00A859',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridWrap: {
    paddingHorizontal: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 14,
  },
  productCard: {
    backgroundColor: '#121E17',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(0, 168, 89, 0.2)',
    padding: 10,
    position: 'relative',
    justifyContent: 'space-between',
  },
  productCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(0, 135, 78, 0.14)',
  },
  productCardCompact: {
    padding: 8,
    borderRadius: 15,
  },
  cardBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    zIndex: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  cardBadgeExclusive: {
    backgroundColor: 'rgba(20, 20, 8, 0.78)',
    borderColor: 'rgba(234, 179, 8, 0.55)',
  },
  cardBadgeTop: {
    backgroundColor: 'rgba(6, 26, 16, 0.82)',
    borderColor: 'rgba(0, 168, 89, 0.55)',
  },
  cardBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  thumbBox: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 12,
    backgroundColor: '#090E0A',
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 10,
  },
  thumbBoxLight: {
    backgroundColor: '#F3F7F4',
  },
  thumbImg: {
    width: '100%',
    height: '100%',
  },
  thumbArrow: {
    position: 'absolute',
    top: '50%',
    marginTop: -13,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbArrowLeft: {
    left: 6,
  },
  thumbArrowRight: {
    right: 6,
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '800',
    marginBottom: 4,
  },
  cardDesc: {
    color: '#9FB3A7',
    fontSize: 11.5,
    lineHeight: 16,
    marginBottom: 8,
  },
  orderAlertMini: {
    flexDirection: 'row',
    gap: 5,
    padding: 7,
    borderRadius: 10,
    backgroundColor: 'rgba(234, 179, 8, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(234, 179, 8, 0.3)',
    marginBottom: 8,
  },
  orderAlertMiniLight: {
    backgroundColor: 'rgba(217, 119, 6, 0.08)',
    borderColor: 'rgba(217, 119, 6, 0.25)',
  },
  orderAlertMiniText: {
    flex: 1,
    color: '#FDE047',
    fontSize: 10.5,
    fontWeight: '700',
    lineHeight: 14,
  },
  cardSizesWrap: {
    marginBottom: 10,
    gap: 4,
  },
  cardSizeLabel: {
    color: '#7E9689',
    fontSize: 9.5,
    fontWeight: '800',
  },
  cardSizesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  cardSizeBtn: {
    minWidth: 30,
    height: 30,
    paddingHorizontal: 6,
    borderRadius: 7,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardSizeBtnLight: {
    backgroundColor: '#F3F7F4',
    borderColor: 'rgba(15, 23, 42, 0.12)',
  },
  cardSizeBtnActive: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FFFFFF',
  },
  cardSizeBtnText: {
    color: '#CBD5E1',
    fontSize: 11,
    fontWeight: '700',
  },
  cardSizeBtnTextActive: {
    color: '#005A30',
    fontWeight: '900',
  },
  cardBottom: {
    marginTop: 'auto',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 6,
  },
  cardBottomLight: {
    borderTopColor: 'rgba(0, 135, 78, 0.12)',
  },
  cardBottomCompact: {
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: 8,
  },
  cardPriceLabel: {
    color: '#7E9689',
    fontSize: 9.5,
    fontWeight: '800',
  },
  cardPrice: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },
  cardStockText: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 1,
  },
  cardBuyBtn: {
    backgroundColor: '#00A859',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
  },
  cardBuyBtnOut: {
    backgroundColor: '#334155',
  },
  cardBuyBtnText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '800',
  },
  textDark: {
    color: '#0F1F16',
  },
  textMutedDark: {
    color: '#475569',
  },
  footerWrap: {
    paddingHorizontal: 20,
    paddingTop: 26,
    paddingBottom: 12,
    alignItems: 'center',
    gap: 4,
  },
  footerCreds: {
    color: '#34D399',
    fontSize: 11.5,
    fontWeight: '800',
    textAlign: 'center',
  },
  footerCopy: {
    color: '#7E9689',
    fontSize: 11,
    textAlign: 'center',
  },
  floatingCartPill: {
    position: 'absolute',
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#00874E',
    paddingLeft: 14,
    paddingRight: 6,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    zIndex: 50,
    ...Platform.select({
      web: {
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.45)',
      },
      default: {
        elevation: 8,
      },
    }),
  },
  floatingCartText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  floatingCartTotalPill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  floatingCartTotalText: {
    color: '#005A30',
    fontSize: 12,
    fontWeight: '900',
  },
  toastPill: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.92)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.4)',
    zIndex: 60,
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
    textAlign: 'center',
  },
});

export default memo(StoreScreen);
