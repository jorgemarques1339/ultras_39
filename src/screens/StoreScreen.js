import React, { useState, useEffect, useRef, useCallback, useMemo, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Pressable,
  Image,
  RefreshControl,
  Animated,
  Platform,
  AppState,
  Linking,
  useWindowDimensions,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Rect, Circle } from 'react-native-svg';
import SkeletonLoader from '../components/SkeletonLoader';
import StaggerItem from '../components/StaggerItem';
import ElasticScrollView from '../components/ElasticScrollView';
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
  COVER_LOOKBOOK,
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
import { RETRO_FONTS, RETRO_UI } from '../theme/colors';
import {
  ProductDetailModal,
  FullscreenImageModal,
  AddedToCartModal,
  WhatsAppConfirmModal,
  CartCheckoutModal,
} from '../components/StoreModals';
import { useAuth } from '../context/AuthContext';
import { triggerHaptic } from '../utils/haptics';

const STORE_CATEGORIES = [
  { id: 'all', label: 'Todos' },
  { id: 'vestuario', label: 'Vestuário' },
  { id: 'cachecois', label: 'Cachecóis' },
  { id: 'acessorios', label: 'Acessórios' },
];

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

function StoreScreen({ isDark = true, isActive = false, onScroll }) {
  const { width, height } = useWindowDimensions();
  const isTablet = width >= 650;
  const isSmallScreen = height < 740;
  const isCompactPhone = width < 390;
  const isNarrowPhone = width < 350;
  const numCols = isTablet ? 3 : isNarrowPhone ? 1 : 2;
  const heroHeight = isTablet ? 540 : isSmallScreen ? 390 : isCompactPhone ? 430 : 480;
  const heroWidth = isTablet ? Math.min(width, 760) : width;
  const heroScrollRef = useRef(null);
  const heroScrollX = useRef(new Animated.Value(0)).current;
  const kenBurnsAnim = useRef(new Animated.Value(1)).current;
  const cardFadeAnim = useRef(new Animated.Value(1)).current;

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

  const { user, isLoggedIn } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState('all');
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
    showIbanCopy: true,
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
    const filtered =
      selectedCategory === 'all'
        ? products
        : products.filter((p) => p.category === selectedCategory);
    return [...filtered].sort(
      (a, b) => getProductSortRank(a, stockRegistry) - getProductSortRank(b, stockRegistry)
    );
  }, [products, selectedCategory, stockRegistry]);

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

  // Pré-preencher automaticamente nome e telemóvel do sócio autenticado
  useEffect(() => {
    if (!cartHydrated || !isLoggedIn || !user) return;
    setCustomer((prev) => {
      const nextName = prev.name.trim() ? prev.name : user.name || '';
      const nextPhone = prev.phone.trim() ? prev.phone : user.phone || '';
      if (nextName === prev.name && nextPhone === prev.phone) return prev;
      return { ...prev, name: nextName, phone: nextPhone };
    });
  }, [cartHydrated, isLoggedIn, user]);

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

  const lastStockSyncRef = useRef(0);

  useEffect(() => {
    if (!isActive) return undefined;
    const now = Date.now();
    if (now - lastStockSyncRef.current > 30000) {
      lastStockSyncRef.current = now;
      runStockSync();
    }

    const appStateSub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        lastStockSyncRef.current = Date.now();
        runStockSync();
      }
    });
    const onWebVisibleOrFocus = () => {
      if (typeof document === 'undefined' || !document.hidden) {
        const ts = Date.now();
        if (ts - lastStockSyncRef.current > 15000) {
          lastStockSyncRef.current = ts;
          runStockSync();
        }
      }
    };
    if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', onWebVisibleOrFocus);
      window.addEventListener('focus', onWebVisibleOrFocus);
      window.addEventListener('pageshow', onWebVisibleOrFocus);
    }
    return () => {
      appStateSub?.remove?.();
      if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onWebVisibleOrFocus);
        window.removeEventListener('focus', onWebVisibleOrFocus);
        window.removeEventListener('pageshow', onWebVisibleOrFocus);
      }
    };
  }, [isActive, runStockSync]);

  // Slideshow Lookbook Hero
  const goToHeroSlide = useCallback(
    (nextIdx) => {
      const len = COVER_LOOKBOOK.length;
      if (len <= 0) return;
      const safeIdx = ((nextIdx % len) + len) % len;
      setCoverIndex(safeIdx);
      if (heroScrollRef.current && heroWidth > 0) {
        heroScrollRef.current.scrollTo({ x: safeIdx * heroWidth, animated: true });
      }
    },
    [heroWidth]
  );

  useEffect(() => {
    if (!isActive || COVER_LOOKBOOK.length <= 1) return undefined;
    const timer = setInterval(() => {
      setCoverIndex((prev) => {
        const next = (prev + 1) % COVER_LOOKBOOK.length;
        if (heroScrollRef.current && heroWidth > 0) {
          heroScrollRef.current.scrollTo({ x: next * heroWidth, animated: true });
        }
        return next;
      });
    }, 4500);
    return () => clearInterval(timer);
  }, [isActive, heroWidth]);

  // Ken Burns suave + transição editorial ao trocar de slide
  useEffect(() => {
    if (!isActive) return undefined;
    kenBurnsAnim.setValue(1);
    cardFadeAnim.setValue(0.35);
    const kb = Animated.timing(kenBurnsAnim, {
      toValue: 1.06,
      duration: 4400,
      useNativeDriver: Platform.OS !== 'web',
    });
    const cf = Animated.timing(cardFadeAnim, {
      toValue: 1,
      duration: 320,
      useNativeDriver: Platform.OS !== 'web',
    });
    kb.start();
    cf.start();
    return () => {
      kb.stop();
      cf.stop();
    };
  }, [coverIndex, isActive, kenBurnsAnim, cardFadeAnim]);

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
        showIbanCopy: payment !== 'dinheiro',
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
      <ElasticScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: isTablet ? 125 : 120 },
        ]}
        onScroll={onScroll}
        scrollEventThrottle={16}
        removeClippedSubviews={Platform.OS === 'android'}
        bounces
        overScrollMode="always"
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
        {/* 1. LOOKBOOK HERO EDITORIAL (LUXO & CONTEMPORÂNEO) */}
        <StaggerItem index={0} step={32} offsetY={6} duration={200}>
        <View style={[styles.heroWrap, { height: heroHeight }]}>
          <Animated.ScrollView
            ref={heroScrollRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            decelerationRate="fast"
            scrollEventThrottle={16}
            onScroll={Animated.event(
              [{ nativeEvent: { contentOffset: { x: heroScrollX } } }],
              { useNativeDriver: Platform.OS !== 'web' }
            )}
            onMomentumScrollEnd={(e) => {
              const offsetX = e.nativeEvent.contentOffset?.x || 0;
              if (heroWidth > 0) {
                const idx = Math.round(offsetX / heroWidth);
                if (idx >= 0 && idx < COVER_LOOKBOOK.length) setCoverIndex(idx);
              }
            }}
            style={StyleSheet.absoluteFill}
          >
            {COVER_LOOKBOOK.map((slide, idx) => {
              const inputRange = [
                (idx - 1) * heroWidth,
                idx * heroWidth,
                (idx + 1) * heroWidth,
              ];
              const slideScale = heroScrollX.interpolate({
                inputRange,
                outputRange: [0.93, 1, 0.93],
                extrapolate: 'clamp',
              });
              const slideOpacity = heroScrollX.interpolate({
                inputRange,
                outputRange: [0.55, 1, 0.55],
                extrapolate: 'clamp',
              });
              const slideParallax = heroScrollX.interpolate({
                inputRange,
                outputRange: [-28, 0, 28],
                extrapolate: 'clamp',
              });
              return (
                <Pressable
                  key={idx}
                  onPress={() => {
                    if (slide.productId) {
                      triggerHaptic('light');
                      setDetailProductId(slide.productId);
                    }
                  }}
                  style={{ width: heroWidth, height: heroHeight, overflow: 'hidden' }}
                >
                  <Animated.View
                    style={{
                      width: '100%',
                      height: '100%',
                      opacity: slideOpacity,
                      transform: [
                        { translateX: slideParallax },
                        { scale: idx === coverIndex ? Animated.multiply(slideScale, kenBurnsAnim) : slideScale },
                      ],
                    }}
                  >
                    <Image
                      source={{ uri: slide.image }}
                      style={styles.heroImage}
                      resizeMode={slide.productId?.startsWith('cachecol-') ? 'contain' : 'cover'}
                    />
                  </Animated.View>
                </Pressable>
              );
            })}
          </Animated.ScrollView>

          <LinearGradient
            colors={[
              'rgba(8, 12, 10, 0.48)',
              'rgba(8, 12, 10, 0)',
              'rgba(8, 12, 10, 0.42)',
              'rgba(10, 15, 12, 0.96)',
            ]}
            locations={[0, 0.35, 0.65, 1]}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />

          {/* Topo: Coleção + Contador + Ações Sociais */}
          <View style={styles.heroTopRow}>
            <View style={styles.heroCollectionPill}>
              <View style={styles.heroGoldDot} />
              <Text style={styles.heroCollectionText}>
                COLEÇÃO 26/27 · {String(coverIndex + 1).padStart(2, '0')}/{String(COVER_LOOKBOOK.length).padStart(2, '0')}
              </Text>
            </View>

            <View style={styles.heroTopActions}>
              <TouchableOpacity
                onPress={() => handleOpenExternalUrl('https://www.instagram.com/ultras_grupo39')}
                style={styles.heroActionCircle}
                accessibilityLabel="Instagram Grupo 39"
              >
                <Svg width={17} height={17} viewBox="0 0 24 24" fill="none">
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
                <MapPin size={17} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Setas Laterais Glass */}
          <TouchableOpacity
            onPress={() => goToHeroSlide(coverIndex - 1)}
            style={[styles.heroNavArrow, styles.heroNavLeft]}
            accessibilityLabel="Slide anterior"
          >
            <ChevronLeft size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => goToHeroSlide(coverIndex + 1)}
            style={[styles.heroNavArrow, styles.heroNavRight]}
            accessibilityLabel="Slide seguinte"
          >
            <ChevronRight size={20} color="#FFFFFF" />
          </TouchableOpacity>

          {/* Cartão Editorial Glass no Fundo */}
          {(() => {
            const activeSlide = COVER_LOOKBOOK[coverIndex] || COVER_LOOKBOOK[0];
            const linkedProd = products.find((p) => p.id === activeSlide?.productId);
            return (
              <View style={[styles.heroBottomBar, isCompactPhone && { paddingHorizontal: 10, paddingBottom: 10 }]}>
                <Animated.View style={[styles.heroEditorialCard, { opacity: cardFadeAnim }]}>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.heroEditorialTag} numberOfLines={1}>
                      {activeSlide?.tag || 'LOJA OFICIAL'}
                    </Text>
                    <Text style={[styles.heroEditorialTitle, isCompactPhone && { fontSize: 14 }]} numberOfLines={1}>
                      {activeSlide?.title || 'Grupo 39'}
                      {linkedProd && !linkedProd.comingSoon ? (
                        <Text style={styles.heroEditorialPrice}> · {formatEuro(linkedProd.price)}</Text>
                      ) : null}
                    </Text>
                  </View>

                  {linkedProd && (
                    <TouchableOpacity
                      onPress={() => {
                        triggerHaptic('light');
                        setDetailProductId(linkedProd.id);
                      }}
                      activeOpacity={0.88}
                      style={styles.heroExploreBtn}
                    >
                      <Text style={styles.heroExploreBtnText}>Ver</Text>
                      <ChevronRight size={13} color="#062112" strokeWidth={2.6} />
                    </TouchableOpacity>
                  )}
                </Animated.View>

                <View style={styles.heroDotsRow}>
                  {COVER_LOOKBOOK.map((_, idx) => (
                    <TouchableOpacity
                      key={idx}
                      onPress={() => goToHeroSlide(idx)}
                      hitSlop={6}
                      accessibilityRole="button"
                      accessibilityLabel={`Ver foto ${idx + 1}`}
                      style={[styles.heroDot, idx === coverIndex && styles.heroDotActive]}
                    />
                  ))}
                </View>
              </View>
            );
          })()}
        </View>
        </StaggerItem>

        {/* 2. CABEÇALHO CATÁLOGO + FILTROS POR CATEGORIA */}
        <StaggerItem index={1} step={32} offsetY={6} duration={200}>
        <View style={[styles.catalogCue, isSmallScreen && { marginTop: 12, marginBottom: 8 }]}>
          <Text style={[styles.catalogCueText, isCompactPhone && { fontSize: 16 }, !isDark && styles.textDark]}>Ver Artigos</Text>
          <View style={[styles.catalogCueArrow, isCompactPhone && { width: 26, height: 26, borderRadius: 13 }]}>
            <ChevronDown size={isCompactPhone ? 15 : 17} color="#FFFFFF" strokeWidth={2.8} />
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[styles.categoryRow, isCompactPhone && { paddingHorizontal: 10 }]}
        >
          {STORE_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                onPress={() => {
                  triggerHaptic('light');
                  setSelectedCategory(cat.id);
                }}
                activeOpacity={0.85}
                style={[
                  styles.categoryPill,
                  !isDark && styles.categoryPillLight,
                  active && styles.categoryPillActive,
                ]}
              >
                <Text
                  style={[
                    styles.categoryPillText,
                    !isDark && styles.textMutedDark,
                    active && styles.categoryPillTextActive,
                  ]}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
        </StaggerItem>

        {/* 3. GRELHA DE PRODUTOS */}
        <StaggerItem index={2} step={32} offsetY={6} duration={200}>
        {!stockLoaded ? (
          <SkeletonLoader isDark={isDark} variant="store" />
        ) : (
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
                {/* Imagem */}
                <Pressable
                  onPress={() => {
                    triggerHaptic('light');
                    setDetailProductId(product.id);
                  }}
                  style={[
                    styles.thumbBox,
                    !isDark && styles.thumbBoxLight,
                    product.category === 'cachecois' && styles.thumbBoxContain,
                  ]}
                >
                  {imgs[safeImgIdx] ? (
                    <Image
                      source={{ uri: imgs[safeImgIdx] }}
                      style={styles.thumbImg}
                      resizeMode={product.category === 'cachecois' ? 'contain' : 'cover'}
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
                  style={styles.cardTitleWrap}
                >
                  {(() => {
                    const parenMatch =
                      product.category === 'cachecois'
                        ? String(product.name || '').match(/^(.*?)\s*(\([^)]+\))$/)
                        : null;
                    if (parenMatch) {
                      return (
                        <>
                          <Text
                            style={[
                              styles.cardTitle,
                              { marginBottom: 2 },
                              isCompactPhone && { fontSize: 13.5 },
                              !isDark && styles.textDark,
                            ]}
                            numberOfLines={1}
                          >
                            {parenMatch[1]}
                          </Text>
                          <Text
                            style={[
                              styles.cardSubtitleParen,
                              !isDark && styles.cardSubtitleParenLight,
                            ]}
                            numberOfLines={1}
                          >
                            {parenMatch[2]}
                          </Text>
                        </>
                      );
                    }
                    return (
                      <Text
                        style={[
                          styles.cardTitle,
                          isCompactPhone && { fontSize: 13.5 },
                          !isDark && styles.textDark,
                        ]}
                        numberOfLines={2}
                      >
                        {product.name}
                      </Text>
                    );
                  })()}
                  <View style={[styles.cardDetailBadge, !isDark && styles.cardDetailBadgeLight]}>
                    <Text style={[styles.cardDetailHint, !isDark && styles.cardDetailHintLight]} numberOfLines={1}>
                      Clique para ver Detalhes
                    </Text>
                  </View>
                </TouchableOpacity>

                {product.orderAlert ? (
                  <View style={[styles.orderAlertMini, !isDark && styles.orderAlertMiniLight]}>
                    <AlertTriangle size={12} color={isDark ? '#FDE047' : '#B45309'} style={{ marginTop: 2 }} />
                    <Text style={[styles.orderAlertMiniText, !isDark && { color: '#92400E' }]} numberOfLines={3}>
                      Fabrico por encomenda · Seleciona o tamanho
                    </Text>
                  </View>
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
        )}
        </StaggerItem>

        <StaggerItem index={3} step={32} offsetY={6} duration={200}>
        <View style={styles.footerWrap}>
          <Text style={[styles.footerCreds, !isDark && { color: '#00874E' }]}>
            GRUPO 39 · ULTRAS RIO AVE FC · VILA DO CONDE
          </Text>
          <Text style={[styles.footerCopy, !isDark && styles.textMutedDark]}>
            © 1939 - 2026 Grupo 39. Material oficial exclusivo para sócios e adeptos vilacondenses.
          </Text>
        </View>
        </StaggerItem>
      </ElasticScrollView>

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
        showIbanCopy={waConfirm.showIbanCopy}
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
    backgroundColor: '#060907',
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
    height: 440,
    backgroundColor: '#060907',
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
    overflow: 'hidden',
    position: 'relative',
    borderBottomWidth: 2,
    borderBottomColor: '#008751',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroTopRow: {
    position: 'absolute',
    top: 14,
    left: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 6,
  },
  heroCollectionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 2,
    backgroundColor: 'rgba(6, 9, 7, 0.85)',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.48)',
  },
  heroGoldDot: {
    width: 6,
    height: 6,
    borderRadius: 1,
    backgroundColor: '#00E676',
  },
  heroCollectionText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#F2EFE6',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  heroTopActions: {
    flexDirection: 'row',
    gap: 8,
  },
  heroActionCircle: {
    width: 38,
    height: 38,
    borderRadius: 4,
    backgroundColor: 'rgba(6, 9, 7, 0.85)',
    borderWidth: 1.5,
    borderColor: 'rgba(242, 239, 230, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroNavArrow: {
    position: 'absolute',
    top: '43%',
    width: 36,
    height: 36,
    borderRadius: 4,
    backgroundColor: 'rgba(6, 9, 7, 0.78)',
    borderWidth: 1.5,
    borderColor: 'rgba(242, 239, 230, 0.28)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 6,
  },
  heroNavLeft: {
    left: 12,
  },
  heroNavRight: {
    right: 12,
  },
  heroBottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 14,
    paddingBottom: 12,
    gap: 8,
    zIndex: 6,
  },
  heroEditorialCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 4,
    backgroundColor: 'rgba(6, 9, 7, 0.88)',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.48)',
    ...Platform.select({
      web: {
        boxShadow: '4px 4px 0 #008751',
      },
    }),
  },
  heroEditorialTag: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 8.5,
    fontWeight: '800',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
  heroEditorialTitle: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 18,
    fontWeight: '400',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginTop: 1,
  },
  heroEditorialPrice: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 13,
    fontWeight: '800',
  },
  heroExploreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    ...RETRO_UI.btnPrimary,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  heroExploreBtnText: {
    ...RETRO_UI.btnPrimaryText,
    fontSize: 10.5,
  },
  heroDotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  heroDot: {
    width: 14,
    height: 3.5,
    borderRadius: 1,
    backgroundColor: 'rgba(242, 239, 230, 0.28)',
  },
  heroDotActive: {
    width: 28,
    backgroundColor: '#00E676',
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
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 21,
    fontWeight: '400',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    ...Platform.select({
      web: { textShadow: '3px 3px 0 #008751' },
    }),
  },
  catalogCueArrow: {
    width: 30,
    height: 30,
    borderRadius: 4,
    backgroundColor: '#00E676',
    borderWidth: 2,
    borderColor: '#031008',
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryRow: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingBottom: 12,
    gap: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    ...RETRO_UI.cardDark,
    borderRadius: 12,
  },
  categoryPillLight: {
    ...RETRO_UI.cardLight,
    borderRadius: 12,
  },
  categoryPillActive: {
    backgroundColor: '#00E676',
    borderColor: '#031008',
    ...Platform.select({
      web: { boxShadow: '3px 3px 0 #008751' },
    }),
  },
  categoryPillText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#B8C8BF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  categoryPillTextActive: {
    color: '#031008',
    fontWeight: '800',
  },
  gridWrap: {
    paddingHorizontal: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 14,
  },
  productCard: {
    padding: 10,
    position: 'relative',
    justifyContent: 'space-between',
    ...RETRO_UI.cardDark,
    backgroundColor: '#0B110D',
    borderColor: 'rgba(242, 239, 230, 0.13)',
    ...Platform.select({
      web: {
        backgroundImage: 'none',
        backdropFilter: 'none',
        WebkitBackdropFilter: 'none',
        boxShadow: '0 6px 18px rgba(0, 0, 0, 0.36)',
      },
    }),
  },
  productCardLight: {
    ...RETRO_UI.cardLight,
  },
  productCardCompact: {
    padding: 8,
    borderRadius: 4,
  },
  cardBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    zIndex: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 2,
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
    borderRadius: 4,
    backgroundColor: '#090E0A',
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 10,
  },
  thumbBoxLight: {
    backgroundColor: '#F3F7F4',
  },
  thumbBoxContain: {
    padding: 6,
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
  cardTitleWrap: {
    alignItems: 'center',
  },
  cardTitle: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 15,
    lineHeight: 19,
    fontWeight: '400',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    textAlign: 'center',
    marginBottom: 4,
  },
  cardSubtitleParen: {
    fontFamily: RETRO_FONTS.mono,
    color: '#A7F3D0',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.4,
    textAlign: 'center',
    marginBottom: 6,
  },
  cardSubtitleParenLight: {
    color: '#008751',
  },
  cardDetailBadge: {
    alignSelf: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    marginTop: 2,
    marginBottom: 8,
  },
  cardDetailBadgeLight: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderColor: 'rgba(16, 185, 129, 0.32)',
  },
  cardDetailHint: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  cardDetailHintLight: {
    color: '#008751',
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
    borderRadius: 2,
    backgroundColor: '#000000',
    borderWidth: 1.5,
    borderColor: 'rgba(242, 239, 230, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardSizeBtnLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#BCC7C0',
  },
  cardSizeBtnActive: {
    backgroundColor: '#00E676',
    borderColor: '#031008',
  },
  cardSizeBtnText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#B8C8BF',
    fontSize: 11,
    fontWeight: '700',
  },
  cardSizeBtnTextActive: {
    color: '#031008',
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
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 19,
    fontWeight: '400',
    letterSpacing: 0.6,
  },
  cardStockText: {
    fontFamily: RETRO_FONTS.mono,
    fontSize: 9.5,
    fontWeight: '700',
    marginTop: 1,
  },
  cardBuyBtn: {
    ...RETRO_UI.btnPrimary,
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  cardBuyBtnOut: {
    backgroundColor: '#334155',
    borderColor: '#1E293B',
  },
  cardBuyBtnText: {
    ...RETRO_UI.btnPrimaryText,
    fontSize: 10.5,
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
    ...RETRO_UI.btnPrimary,
    paddingLeft: 14,
    paddingRight: 6,
    paddingVertical: 7,
    zIndex: 50,
  },
  floatingCartText: {
    ...RETRO_UI.btnPrimaryText,
    fontSize: 11.5,
  },
  floatingCartTotalPill: {
    backgroundColor: '#031008',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 2,
  },
  floatingCartTotalText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 11.5,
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
