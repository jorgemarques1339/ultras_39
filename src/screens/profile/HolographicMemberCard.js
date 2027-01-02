import React, { useState, useCallback, memo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Platform,
  Image,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Check, Edit3, Wifi } from 'lucide-react-native';
import { formatValidadeDate } from '../../utils/dateFormat';

// Cartão Digital de Sócio com estética de cartão bancário / Visa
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

  const memberNum = String(user?.memberNumber || '039').padStart(3, '0');
  const validadeText = formatValidadeDate(user?.validade || user?.pagamento);

  const handleCardTouch = useCallback((e) => {
    if (Platform.OS === 'web') {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      setTiltAngle({ x: x * 12, y: -y * 12 });
    }
  }, []);

  const handleCardLeave = useCallback(() => {
    setTiltAngle({ x: 0, y: 0 });
  }, []);

  return (
    <View
      style={[
        visaStyles.outerCard,
        !isDark && visaStyles.outerCardLight,
        Platform.OS === 'web' && {
          transform: `perspective(1000px) rotateX(${tiltAngle.y}deg) rotateY(${tiltAngle.x}deg)`,
          transition: 'transform 0.16s ease-out',
        },
      ]}
      onMouseMove={handleCardTouch}
      onMouseLeave={handleCardLeave}
    >
      <LinearGradient
        colors={['#1C4936', '#0E261C', '#07140F']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[visaStyles.inner, isCompactPhone && visaStyles.innerCompact]}
      >
        {/* Reflexo metálico diagonal subtil */}
        <LinearGradient
          colors={['rgba(255,255,255,0.12)', 'rgba(255,255,255,0.02)', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0.75, y: 0.85 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        {/* Marca de água centrada do emblema Grupo 39 */}
        <View style={visaStyles.watermarkWrap} pointerEvents="none">
          <Image
            source={require('../../../assets/logo_39.png')}
            style={visaStyles.watermarkLogo}
            resizeMode="contain"
          />
        </View>

        {/* Linha 1: Foto em destaque + Número de Sócio · botão Editar à direita */}
        <View style={visaStyles.topRow}>
          <View style={visaStyles.leftIdentity}>
            <View style={visaStyles.avatarFrame}>
              {user?.avatar && !avatarError ? (
                <Image
                  source={{ uri: user.avatar }}
                  style={visaStyles.avatarImg}
                  onError={() => setAvatarError(true)}
                />
              ) : (
                <Image
                  source={require('../../../assets/logo_39.png')}
                  style={visaStyles.avatarFallback}
                  resizeMode="contain"
                />
              )}
            </View>
            <View style={visaStyles.numberBesideCol}>
              <Text style={visaStyles.metaLabel} maxFontSizeMultiplier={1.1}>
                NÚMERO DE SÓCIO
              </Text>
              <Text
                style={[visaStyles.cardNumber, isCompactPhone && visaStyles.cardNumberCompact]}
                numberOfLines={1}
              >
                {user?.memberNumber || '039'}
              </Text>
            </View>
          </View>

          {onEditProfile && (
            <TouchableOpacity
              style={visaStyles.editBtn}
              onPress={onEditProfile}
              activeOpacity={0.8}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Editar perfil"
            >
              <Edit3 size={10} color="#E2EFE8" />
              <Text style={visaStyles.editBtnText} maxFontSizeMultiplier={1.1}>
                Editar
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Linha 2: Contactless + estado da quota */}
        <View style={visaStyles.chipRow}>
          <Wifi
            size={18}
            color="rgba(226, 239, 232, 0.72)"
            style={visaStyles.contactlessIcon}
          />

          {isQuotaPending ? (
            <TouchableOpacity
              style={visaStyles.payBtn}
              onPress={() =>
                onPayQuota({
                  title: 'Quota Anual Grupo 39 · Época 2026/2027',
                  category: 'Quota Anual de Sócio',
                  amount: 12.0,
                  type: 'quota',
                })
              }
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Pagar Quota"
            >
              <Text style={visaStyles.payBtnText}>Pagar Quota</Text>
            </TouchableOpacity>
          ) : isQuotaAwaitingValidation ? (
            <View style={visaStyles.awaitingPill}>
              <Text style={visaStyles.awaitingText}>AGUARDA</Text>
            </View>
          ) : (
            <View style={visaStyles.paidPill}>
              <Check size={10} color="#04150C" strokeWidth={3} />
              <Text style={visaStyles.paidText}>EM DIA</Text>
            </View>
          )}
        </View>

        {/* Linha 4: Titular · Época · Validade */}
        <View style={visaStyles.bottomRow}>
          <View style={visaStyles.holderCol}>
            <Text style={visaStyles.metaLabel} maxFontSizeMultiplier={1.1}>
              TITULAR
            </Text>
            <Text
              style={[visaStyles.holderName, isCompactPhone && visaStyles.holderNameCompact]}
              numberOfLines={1}
              maxFontSizeMultiplier={1.12}
            >
              {(user?.name || 'Sócio Grupo 39').toUpperCase()}
            </Text>
          </View>

          <View style={visaStyles.rightMetaGroup}>
            <View style={visaStyles.metaCol}>
              <Text style={visaStyles.metaLabel} maxFontSizeMultiplier={1.1}>
                ÉPOCA
              </Text>
              <Text style={visaStyles.metaVal} numberOfLines={1} maxFontSizeMultiplier={1.1}>
                26/27
              </Text>
            </View>

            <View style={visaStyles.metaCol}>
              <Text style={visaStyles.metaLabel} maxFontSizeMultiplier={1.1}>
                VALIDADE
              </Text>
              <Text style={visaStyles.metaVal} numberOfLines={1} maxFontSizeMultiplier={1.1}>
                {validadeText}
              </Text>
            </View>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
});

const visaStyles = StyleSheet.create({
  outerCard: {
    width: '100%',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(110, 231, 183, 0.28)',
    ...Platform.select({
      web: {
        boxShadow: '0 18px 36px rgba(0, 0, 0, 0.45)',
      },
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.35,
        shadowRadius: 18,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  outerCardLight: {
    borderColor: 'rgba(0, 135, 81, 0.35)',
    ...Platform.select({
      web: {
        boxShadow: '0 14px 28px rgba(15, 23, 42, 0.18)',
      },
    }),
  },
  inner: {
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 20,
    minHeight: 222,
    justifyContent: 'space-between',
    position: 'relative',
    overflow: 'hidden',
  },
  innerCompact: {
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 16,
    minHeight: 206,
  },
  watermarkWrap: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  watermarkLogo: {
    width: '38%',
    height: '50%',
    opacity: 0.32,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  leftIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    flex: 1,
    minWidth: 0,
  },
  numberBesideCol: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  brandTextCol: {
    alignItems: 'flex-start',
    gap: 4,
  },
  brandEmblem: {
    width: 30,
    height: 30,
  },
  brandTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 1.4,
  },
  brandSub: {
    color: 'rgba(226, 239, 232, 0.65)',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginTop: 1,
  },
  rightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  editBtnText: {
    color: '#E2EFE8',
    fontSize: 10.5,
    fontWeight: '700',
  },
  avatarFrame: {
    width: 82,
    height: 82,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(110, 231, 183, 0.72)',
    ...Platform.select({
      web: {
        boxShadow: '0 6px 16px rgba(0, 0, 0, 0.32)',
      },
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
  avatarFallback: {
    width: 54,
    height: 54,
  },
  chipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    marginBottom: 4,
  },
  chipGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  emvChip: {
    width: 42,
    height: 30,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 240, 195, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  chipLineH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(92, 62, 12, 0.45)',
  },
  chipLineV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '36%',
    width: 1,
    backgroundColor: 'rgba(92, 62, 12, 0.45)',
  },
  contactlessIcon: {
    transform: [{ rotate: '90deg' }],
  },
  payBtn: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
  },
  payBtnText: {
    color: '#1A1102',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  awaitingPill: {
    backgroundColor: 'rgba(251, 191, 36, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.5)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  awaitingText: {
    color: '#FDE68A',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  paidPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#34D399',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  paidText: {
    color: '#04150C',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  numberRow: {
    marginTop: 14,
    marginBottom: 12,
  },
  cardNumber: {
    color: '#F2EFE6',
    fontSize: 21,
    fontWeight: '700',
    letterSpacing: 0.8,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
    fontFamily: Platform.select({
      ios: 'Menlo',
      android: 'monospace',
      web: "'JetBrains Mono', ui-monospace, monospace",
    }),
  },
  cardNumberCompact: {
    fontSize: 14.5,
    letterSpacing: 0.4,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
  },
  holderCol: {
    flex: 1,
    minWidth: 0,
  },
  rightMetaGroup: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 14,
  },
  metaCol: {
    alignItems: 'flex-end',
  },
  metaLabel: {
    color: 'rgba(226, 239, 232, 0.56)',
    fontSize: 8.5,
    fontWeight: '700',
    letterSpacing: 1.1,
    marginBottom: 2,
  },
  holderName: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  holderNameCompact: {
    fontSize: 13,
  },
  metaVal: {
    color: '#F2EFE6',
    fontSize: 13.5,
    fontWeight: '700',
    letterSpacing: 0.5,
    fontVariant: ['tabular-nums'],
  },
});

export default HolographicMemberCard;
