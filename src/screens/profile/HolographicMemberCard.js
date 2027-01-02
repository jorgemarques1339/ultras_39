import React, { useState, useCallback, memo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Platform,
  Image,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Check, Edit3 } from 'lucide-react-native';
import { formatValidadeDate } from '../../utils/dateFormat';
import styles from './profileStyles';

// Componente isolado para o Cartão Holográfico Compacto de Sócio
export const HolographicMemberCard = memo(function HolographicMemberCard({
  user,
  isQuotaPending,
  isQuotaAwaitingValidation,
  onPayQuota,
  onEditProfile,
  onOpenWalletPass,
  isDark = true,
}) {
  const { width } = useWindowDimensions();
  const isCompactPhone = width < 380;
  const [tiltAngle, setTiltAngle] = useState({ x: 0, y: 0 });
  const [avatarError, setAvatarError] = useState(false);

  const handleCardTouch = useCallback((e) => {
    if (Platform.OS === 'web') {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      setTiltAngle({ x: x * 15, y: -y * 15 });
    }
  }, []);

  const handleCardLeave = useCallback(() => {
    setTiltAngle({ x: 0, y: 0 });
  }, []);

  return (
    <View
      style={[
        styles.holographicCard,
        !isDark && styles.holographicCardLight,
        Platform.OS === 'web' && {
          transform: `perspective(1000px) rotateX(${tiltAngle.y}deg) rotateY(${tiltAngle.x}deg)`,
          transition: 'transform 0.15s ease-out',
        },
      ]}
      onMouseMove={handleCardTouch}
      onMouseLeave={handleCardLeave}
    >
      <LinearGradient
        colors={['#2E7358', '#1A4E3A', '#0D2D20']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.cardGradientInner, isCompactPhone && styles.cardGradientInnerCompact]}
      >
        {/* Marca de água do emblema da claque no fundo (estilo cartão Rio Ave FC) */}
        <Image
          source={require('../../../assets/logo_39.png')}
          style={[styles.cardWatermarkLogo, isCompactPhone && styles.cardWatermarkLogoCompact]}
          resizeMode="contain"
        />

        {/* Topo do Cartão: Marca Grupo 39 à esquerda + Foto quadrada branca à direita */}
        <View style={styles.rioAveTopRow}>
          <View style={styles.rioAveBrandCol}>
            <View style={styles.rioAveLogoRow}>
              <Image
                source={require('../../../assets/logo_39.png')}
                style={[styles.rioAveEmblem, isCompactPhone && styles.rioAveEmblemCompact]}
                resizeMode="contain"
              />
              <View style={styles.rioAveTitleWrap}>
                <Text
                  style={[styles.rioAveBrandTitle, isCompactPhone && styles.rioAveBrandTitleCompact]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.82}
                  maxFontSizeMultiplier={1.15}
                >
                  GRUPO 39
                </Text>
              </View>
            </View>

            {onEditProfile && (
              <View style={styles.rioAveMetaBadges}>
                <TouchableOpacity
                  style={styles.cardEditBtn}
                  onPress={onEditProfile}
                  activeOpacity={0.8}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Edit3 size={10} color="#FFFFFF" />
                  <Text style={styles.cardEditBtnText} maxFontSizeMultiplier={1.15}>
                    Editar
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Caixa branca quadrada com cantos arredondados para a foto (direita) */}
          <View style={[styles.rioAvePhotoBox, isCompactPhone && styles.rioAvePhotoBoxCompact]}>
            {user?.avatar && !avatarError ? (
              <Image
                source={{ uri: user.avatar }}
                style={styles.rioAvePhotoImg}
                onError={() => setAvatarError(true)}
              />
            ) : (
              <Image
                source={require('../../../assets/logo_39.png')}
                style={[styles.rioAvePhotoFallback, isCompactPhone && styles.rioAvePhotoFallbackCompact]}
                resizeMode="contain"
              />
            )}
          </View>
        </View>

        {/* 3 Faixas brancas horizontais com os dados oficiais (inspiradas nas 3 barras do cartão Rio Ave) */}
        <View style={[styles.rioAveStripsCol, isCompactPhone && styles.rioAveStripsColCompact]}>
          <View style={styles.rioAveWhiteStrip}>
            <Text style={styles.rioAveStripLabel} numberOfLines={1} maxFontSizeMultiplier={1.15}>
              N.º SÓCIO
            </Text>
            <Text style={styles.rioAveStripValue} numberOfLines={1} maxFontSizeMultiplier={1.15}>
              #{user?.memberNumber || '039'}
            </Text>
          </View>
          <View style={styles.rioAveWhiteStrip}>
            <Text style={styles.rioAveStripLabel} numberOfLines={1} maxFontSizeMultiplier={1.15}>
              ÉPOCA
            </Text>
            <Text style={styles.rioAveStripValue} numberOfLines={1} maxFontSizeMultiplier={1.15}>
              2026 / 2027
            </Text>
          </View>
          <View style={styles.rioAveWhiteStrip}>
            <Text style={styles.rioAveStripLabel} numberOfLines={1} maxFontSizeMultiplier={1.15}>
              VALIDADE
            </Text>
            <Text style={styles.rioAveStripValue} numberOfLines={1} maxFontSizeMultiplier={1.15}>
              {formatValidadeDate(user?.validade || user?.pagamento)}
            </Text>
          </View>
        </View>

        {/* Barra branca longa inferior: Nome do Sócio + Estado da Quota Anual */}
        <View style={styles.rioAveBottomBar}>
          <View style={styles.rioAveNamePill}>
            <Text
              style={[styles.rioAveNameText, isCompactPhone && styles.rioAveNameTextCompact]}
              numberOfLines={1}
              maxFontSizeMultiplier={1.15}
            >
              {user?.name || 'Sócio Grupo 39'}
            </Text>
          </View>

          {isQuotaPending ? (
            <TouchableOpacity
              style={styles.cardPayBtn}
              onPress={() =>
                onPayQuota({
                  title: 'Quota Anual Grupo 39 · Época 2026/2027',
                  category: 'Quota Anual de Sócio',
                  amount: 12.0,
                  type: 'quota',
                })
              }
              activeOpacity={0.85}
            >
              <Text style={styles.cardPayBtnText}>Pagar Quota</Text>
            </TouchableOpacity>
          ) : isQuotaAwaitingValidation ? (
            <View style={styles.cardAwaitingBtn}>
              <Text style={styles.cardAwaitingText}>AGUARDA</Text>
            </View>
          ) : (
            <View style={styles.cardPaidSuccessBtn}>
              <Check size={10} color="#031008" strokeWidth={3} />
              <Text style={styles.cardPaidSuccessText}>EM DIA</Text>
            </View>
          )}
        </View>
      </LinearGradient>
    </View>
  );
});

export default HolographicMemberCard;
