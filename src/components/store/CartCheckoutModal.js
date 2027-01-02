import React, { useState, useEffect, memo } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  Image,
  TextInput,
  Platform,
  KeyboardAvoidingView,
  useWindowDimensions,
} from 'react-native';
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Check,
  Home,
  Package,
  Landmark,
  Banknote,
} from 'lucide-react-native';
import {
  SHIPPING_COST,
  FREE_SHIPPING_THRESHOLD,
  formatEuro,
  getAvailableStock,
} from '../../services/storeService';
import { triggerHaptic } from '../../utils/haptics';
import {
  sanitizeName,
  sanitizeText,
  isValidPhonePt,
  isValidPostalCodePt,
} from '../../utils/security';
import { ProgressWhatsAppButton } from './StoreProgressButtons';
import styles from './storeModalsStyles';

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
      if (!sanitizeName(customer.name)) {
        setLocalErr('Por favor indica o teu nome.');
        return false;
      }
      if (!isValidPhonePt(customer.phone)) {
        setLocalErr('Indica um contacto telefónico válido (mín. 9 dígitos).');
        return false;
      }
      return true;
    }
    if (s === 3 && delivery === 'ctt') {
      if (!sanitizeText(customer.address, { maxLength: 160 })) {
        setLocalErr('Por favor indica a morada para envio por CTT.');
        return false;
      }
      if (!isValidPostalCodePt(customer.postal) || !sanitizeText(customer.city, { maxLength: 80 })) {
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
