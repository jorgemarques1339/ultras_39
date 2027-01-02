import React, { useState, useEffect, memo } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  Image,
  Platform,
} from 'react-native';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  Check,
  MessageCircle,
  Copy,
} from 'lucide-react-native';
import { STORE_IBAN } from '../../services/storeService';
import { triggerHaptic } from '../../utils/haptics';
import styles from './storeModalsStyles';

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
