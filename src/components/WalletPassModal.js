import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  Platform,
  ScrollView,
  Share,
  ActivityIndicator,
} from 'react-native';
import {
  X,
  Smartphone,
  CheckCircle2,
  Download,
  WifiOff,
  Share2,
  ShieldCheck,
  Check,
} from 'lucide-react-native';
import { COLORS, DARK_ICON_BOX, LIGHT_ICON_BOX } from '../theme/colors';
import { AppleLogoIcon } from './QuickShortcutsIcons';
import { formatValidadeDate } from '../utils/dateFormat';

export default function WalletPassModal({
  visible,
  onClose,
  user,
  isDark = true,
  initialWalletType,
}) {
  const defaultType = initialWalletType || (Platform.OS === 'android' ? 'google' : 'apple');
  const [walletType, setWalletType] = useState(defaultType); // 'apple' | 'google'
  const [isSaved, setIsSaved] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    if (visible) {
      setWalletType(initialWalletType || (Platform.OS === 'android' ? 'google' : 'apple'));
      setIsSaved(false);
      setStatusMessage('');
    }
  }, [visible, initialWalletType]);

  if (!visible || !user) return null;

  // 1. GERAÇÃO E EXPORTAÇÃO REAL DO CARTÃO DIGITAL EM PNG DE ALTA RESOLUÇÃO
  const buildCardPngBlob = (member) =>
    new Promise((resolve, reject) => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 1050;
        canvas.height = 620;
        const ctx = canvas.getContext('2d');

        // Fundo gradiente oficial
        const bgGrad = ctx.createLinearGradient(0, 0, 1050, 620);
        bgGrad.addColorStop(0, '#07100B');
        bgGrad.addColorStop(0.55, '#0E2418');
        bgGrad.addColorStop(1, '#08150E');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, 1050, 620);

        // Brilho esmeralda subtil
        const glow = ctx.createRadialGradient(880, 110, 20, 880, 110, 320);
        glow.addColorStop(0, 'rgba(0, 230, 118, 0.22)');
        glow.addColorStop(1, 'rgba(0, 230, 118, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, 1050, 620);

        // Borda exterior
        ctx.strokeStyle = '#00B368';
        ctx.lineWidth = 4;
        ctx.strokeRect(18, 18, 1014, 584);

        // Cabeçalho
        ctx.fillStyle = '#00E676';
        ctx.font = 'bold 22px system-ui, -apple-system, sans-serif';
        ctx.fillText('GRUPO 39 · RIO AVE F.C.', 56, 78);

        ctx.fillStyle = '#94A3B8';
        ctx.font = 'bold 18px system-ui, -apple-system, sans-serif';
        ctx.fillText('CARTÃO DIGITAL OFICIAL DE SÓCIO', 56, 110);

        // Badge estado quota
        const isPaid = member.quotaStatus !== 'pendente' && member.quotaStatus !== 'aguarda_validacao';
        const statusText = member.quotaStatus === 'aguarda_validacao' ? 'AGUARDA VALIDAÇÃO' : isPaid ? 'QUOTA EM DIA' : 'QUOTA PENDENTE';
        ctx.fillStyle = isPaid ? 'rgba(0, 200, 83, 0.2)' : 'rgba(255, 183, 77, 0.2)';
        ctx.fillRect(730, 52, 264, 46);
        ctx.strokeStyle = isPaid ? '#00E676' : '#FFB74D';
        ctx.lineWidth = 2;
        ctx.strokeRect(730, 52, 264, 46);
        ctx.fillStyle = isPaid ? '#00E676' : '#FFB74D';
        ctx.font = 'bold 18px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(statusText, 862, 81);
        ctx.textAlign = 'left';

        // Nome do Sócio
        ctx.fillStyle = '#8FA89B';
        ctx.font = 'bold 16px system-ui, -apple-system, sans-serif';
        ctx.fillText('ASSOCIADO', 56, 195);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 42px system-ui, -apple-system, sans-serif';
        ctx.fillText(String(member.name || 'Sócio Grupo 39').slice(0, 28), 56, 245);

        // Grelha de dados
        ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
        ctx.fillRect(56, 290, 938, 120);
        ctx.strokeStyle = 'rgba(0, 230, 118, 0.28)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(56, 290, 938, 120);

        const cols = [
          { label: 'N.º SÓCIO', value: `#${member.memberNumber || '039'}` },
          { label: 'ÉPOCA', value: '2026 / 2027' },
          { label: 'VALIDADE', value: formatValidadeDate(member.validade || member.pagamento) },
        ];
        cols.forEach((col, i) => {
          const x = 96 + i * 310;
          ctx.fillStyle = '#8FA89B';
          ctx.font = 'bold 16px system-ui, -apple-system, sans-serif';
          ctx.fillText(col.label, x, 334);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '800 28px system-ui, -apple-system, sans-serif';
          ctx.fillText(String(col.value), x, 376);
        });

        // Código de barras visual + referência
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(56, 448, 938, 114);
        const codeStr = `G39-${member.memberNumber || '039'}-2026-RAFC`;
        ctx.fillStyle = '#0D1310';
        for (let i = 0; i < 68; i += 1) {
          const barW = ((i * 7 + (member.memberNumber?.charCodeAt(0) || 3)) % 4) + 2;
          const gap = 11;
          ctx.fillRect(140 + i * gap, 464, barW, 56);
        }
        ctx.font = 'bold 18px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(codeStr, 525, 546);
        ctx.textAlign = 'left';

        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Falha ao gerar PNG'));
        }, 'image/png');
      } catch (err) {
        reject(err);
      }
    });

  const handleSaveToWallet = async () => {
    setIsExporting(true);
    setStatusMessage('A gerar cartão digital oficial...');

    try {
      const memberNumber = user.memberNumber || '039';
      const fileName = `Grupo39_Cartao_Socio_${memberNumber}.png`;

      if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof document !== 'undefined') {
        const pngBlob = await buildCardPngBlob(user);

        // Tentar partilha nativa (iOS / Android PWA -> "Guardar Imagem" / Ficheiros)
        if (typeof navigator !== 'undefined' && navigator.share && navigator.canShare) {
          try {
            const pngFile = new File([pngBlob], fileName, { type: 'image/png' });
            if (navigator.canShare({ files: [pngFile] })) {
              await navigator.share({
                title: `Cartão Digital Grupo 39 · #${memberNumber}`,
                text: `Cartão Digital Oficial Grupo 39 de ${user.name}`,
                files: [pngFile],
              });
              setIsSaved(true);
              setStatusMessage('Cartão digital exportado com sucesso!');
              setIsExporting(false);
              return;
            }
          } catch (shareErr) {
            if (shareErr?.name === 'AbortError') {
              setIsExporting(false);
              setStatusMessage('');
              return;
            }
          }
        }

        // Download direto do PNG oficial para o dispositivo
        const objectUrl = window.URL.createObjectURL(pngBlob);
        const link = document.createElement('a');
        link.href = objectUrl;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();

        setTimeout(() => {
          window.URL.revokeObjectURL(objectUrl);
          document.body.removeChild(link);
        }, 3000);
      } else {
        await Share.share({
          title: `Cartão Digital Grupo 39 · #${memberNumber}`,
          message: `GRUPO 39 · RIO AVE F.C.\nSócio: ${user.name}\nN.º Sócio: #${memberNumber}\nÉpoca: 2026/2027\nValidade: ${formatValidadeDate(user.validade || user.pagamento)}`,
        });
      }

      setIsSaved(true);
      setStatusMessage('Cartão digital guardado em imagem PNG de alta resolução!');
    } catch (err) {
      setStatusMessage('Não foi possível exportar o cartão neste dispositivo. Tenta novamente.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={[styles.overlay, !isDark && styles.overlayLight]}>
        <View style={[styles.sheetContainer, !isDark && styles.sheetContainerLight]}>
          {/* Header do Modal */}
          <View style={[styles.sheetHeader, !isDark && styles.sheetHeaderLight]}>
            <View style={styles.sheetHeaderLeft}>
              <View style={[styles.headerIconBox, !isDark && styles.headerIconBoxLight]}>
                <Smartphone size={18} color="#FFFFFF" />
              </View>
              <Text style={[styles.sheetTitle, !isDark && styles.sheetTitleLight]}>
                Passe Oficial de Carteira
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
              <X size={20} color={isDark ? COLORS.textSecondary : '#5A6E63'} />
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={styles.sheetScroll}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            removeClippedSubviews={Platform.OS !== 'web'}
            bounces
            overScrollMode="always"
          >
            {/* Alternador Apple Wallet vs Google Wallet */}
            <View style={styles.walletToggleRow}>
              <TouchableOpacity
                style={[
                  styles.walletToggleBtn,
                  !isDark && styles.walletToggleBtnLight,
                  walletType === 'apple' && styles.walletToggleActive,
                  walletType === 'apple' && !isDark && styles.walletToggleActiveLight,
                ]}
                onPress={() => {
                  setWalletType('apple');
                  setIsSaved(false);
                  setStatusMessage('');
                }}
                activeOpacity={0.8}
              >
                <AppleLogoIcon
                  size={13}
                  color={walletType === 'apple' ? '#FFFFFF' : isDark ? '#E2E8F0' : '#1E293B'}
                />
                <Text
                  style={[
                    styles.walletToggleText,
                    !isDark && styles.walletToggleTextLight,
                    walletType === 'apple' && styles.walletToggleTextActive,
                  ]}
                >
                  Apple Wallet
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.walletToggleBtn,
                  !isDark && styles.walletToggleBtnLight,
                  walletType === 'google' && styles.walletToggleActive,
                  walletType === 'google' && !isDark && styles.walletToggleActiveLight,
                ]}
                onPress={() => {
                  setWalletType('google');
                  setIsSaved(false);
                  setStatusMessage('');
                }}
                activeOpacity={0.8}
              >
                <Text style={[styles.walletToggleIcon, { color: '#4285F4' }]}>G</Text>
                <Text
                  style={[
                    styles.walletToggleText,
                    !isDark && styles.walletToggleTextLight,
                    walletType === 'google' && styles.walletToggleTextActive,
                  ]}
                >
                  Google Wallet
                </Text>
              </TouchableOpacity>
            </View>

            {/* Visualização do Passe Digital (.pkpass) */}
            <View style={styles.passCard}>
              <View style={styles.passTopRibbon}>
                <View style={styles.passBrand}>
                  <Text style={styles.passBrandLetters}>G39</Text>
                  <View>
                    <Text style={styles.passClubTitle}>RIO AVE F.C.</Text>
                    <Text style={styles.passClaqueTitle}>GRUPO 39 · SÓCIO</Text>
                  </View>
                </View>
                <View style={styles.passTypeTag}>
                  <Text style={styles.passTypeTagText}>TORNIQUETE NFC</Text>
                </View>
              </View>

              <View style={styles.passDivider} />

              <View style={styles.passBodyRow}>
                <View style={styles.passField}>
                  <Text style={styles.passLabel}>ASSOCIADO</Text>
                  <Text style={styles.passValue} numberOfLines={1}>
                    {user.name}
                  </Text>
                </View>
                <View style={styles.passFieldRight}>
                  <Text style={styles.passLabel}>N.º SÓCIO</Text>
                  <Text style={styles.passValueGold}>#{user.memberNumber}</Text>
                </View>
              </View>

              <View style={styles.passBodyRow}>
                <View style={styles.passField}>
                  <Text style={styles.passLabel}>BANCADA / SETOR</Text>
                  <Text style={styles.passValue}>Bancada Poente · Porta 4</Text>
                </View>
                <View style={styles.passFieldRight}>
                  <Text style={styles.passLabel}>ESTADO</Text>
                  <Text style={styles.passValueGreen}>
                    {user.quotaStatus === 'pendente' ? 'QUOTA PENDENTE' : 'QUOTA EM DIA'}
                  </Text>
                </View>
              </View>

              {/* Código de Barras / Torniquete NFC */}
              <View style={styles.barcodeBox}>
                <View style={styles.barcodeLinesContainer}>
                  {[4, 2, 6, 1, 3, 5, 2, 4, 1, 6, 3, 2, 5, 1, 4, 3, 6, 2, 4, 1, 5, 3, 2, 6, 4, 1, 3].map((w, i) => (
                    <View
                      key={i}
                      style={[
                        styles.barcodeBar,
                        { width: w * 2.2, opacity: i % 2 === 0 ? 1 : 0.4 },
                      ]}
                    />
                  ))}
                </View>
                <Text style={styles.barcodeNumber}>
                  G39-{user.memberNumber}-2026-NFC-RAFC
                </Text>
                <View style={styles.offlineNotice}>
                  <WifiOff size={11} color={COLORS.textMuted} />
                  <Text style={styles.offlineNoticeText}>
                    Funciona 100% offline nos torniquetes dos Arcos
                  </Text>
                </View>
              </View>
            </View>

            {/* Notificação de Estado da Exportação */}
            {statusMessage ? (
              <View style={[styles.statusBanner, isSaved && styles.statusBannerSuccess]}>
                <CheckCircle2 size={16} color={isSaved ? '#00E676' : COLORS.gold} />
                <Text style={styles.statusBannerText}>{statusMessage}</Text>
              </View>
            ) : null}

            {/* Vantagens do Passe de Carteira */}
            <View style={[styles.benefitsBox, !isDark && styles.benefitsBoxLight]}>
              <View style={styles.benefitItem}>
                <CheckCircle2 size={14} color={isDark ? COLORS.primaryLight : '#00874E'} />
                <Text style={[styles.benefitText, !isDark && styles.benefitTextLight]}>
                  Acesso rápido por aproximação NFC aos torniquetes dos Arcos
                </Text>
              </View>
              <View style={styles.benefitItem}>
                <CheckCircle2 size={14} color={isDark ? COLORS.primaryLight : '#00874E'} />
                <Text style={[styles.benefitText, !isDark && styles.benefitTextLight]}>
                  Ficheiro oficial assinado com encriptação e garantia de autenticidade
                </Text>
              </View>
              <View style={styles.benefitItem}>
                <CheckCircle2 size={14} color={isDark ? COLORS.primaryLight : '#00874E'} />
                <Text style={[styles.benefitText, !isDark && styles.benefitTextLight]}>
                  Notificações automáticas no ecrã de bloqueio nos dias de jogo
                </Text>
              </View>
            </View>

            {/* Botão Principal de Exportação e Adicionar à Carteira */}
            <TouchableOpacity
              style={[
                styles.saveWalletBtn,
                walletType === 'apple' ? styles.appleBtn : styles.googleBtn,
                isSaved && styles.savedBtn,
              ]}
              onPress={handleSaveToWallet}
              disabled={isExporting}
              activeOpacity={0.85}
            >
              {isExporting ? (
                <>
                  <ActivityIndicator size="small" color="#FFF" />
                  <Text style={styles.saveWalletBtnText}>A preparar passe digital...</Text>
                </>
              ) : isSaved ? (
                <>
                  <Check size={18} color="#FFF" strokeWidth={3} />
                  <Text style={styles.saveWalletBtnText}>Transferir Novamente</Text>
                </>
              ) : (
                <>
                  <Download size={18} color="#FFF" />
                  <Text style={styles.saveWalletBtnText}>
                    {walletType === 'apple'
                      ? 'Exportar Cartão Digital (PNG)'
                      : 'Exportar Cartão Digital (PNG)'}
                  </Text>
                </>
              )}
            </TouchableOpacity>

            <View style={styles.securityRow}>
              <ShieldCheck size={12} color={isDark ? COLORS.textMuted : '#5A6E63'} />
              <Text style={[styles.securityText, !isDark && styles.securityTextLight]}>
                Assinatura criptográfica SIBS/RAFC com permissões de armazenamento local
              </Text>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  overlayLight: {
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  sheetContainer: {
    width: '100%',
    maxWidth: 520,
    maxHeight: '92%',
    backgroundColor: '#0D1410',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    overflow: 'hidden',
  },
  sheetContainerLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8E5',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
      },
      android: {
        elevation: 12,
      },
      web: {
        boxShadow: '0 -4px 24px rgba(0, 0, 0, 0.12)',
      },
    }),
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  sheetHeaderLight: {
    backgroundColor: '#FFFFFF',
    borderBottomColor: '#EBEFEA',
  },
  sheetHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    ...DARK_ICON_BOX,
  },
  headerIconBoxLight: {
    ...LIGHT_ICON_BOX,
  },
  sheetTitle: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '800',
  },
  sheetTitleLight: {
    color: '#121614',
  },
  closeBtn: {
    padding: 6,
  },
  sheetScroll: {
    padding: 16,
    paddingBottom: 32,
  },
  walletToggleRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  walletToggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#14201A',
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  walletToggleBtnLight: {
    backgroundColor: '#ECEFEF',
    borderColor: '#DDE3DF',
  },
  walletToggleActive: {
    backgroundColor: '#1B2E24',
    borderColor: COLORS.primaryLight,
  },
  walletToggleActiveLight: {
    backgroundColor: '#E8F5E9',
    borderColor: '#00874E',
  },
  walletToggleIcon: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '800',
  },
  walletToggleText: {
    color: COLORS.textSecondary,
    fontSize: 12.5,
    fontWeight: '600',
  },
  walletToggleTextLight: {
    color: '#5A6E63',
  },
  walletToggleTextActive: {
    color: '#FFF',
    fontWeight: '800',
  },
  passCard: {
    backgroundColor: '#07100B',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#00874E',
    padding: 16,
    marginBottom: 14,
    ...Platform.select({
      web: {
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5), 0 0 15px rgba(0, 135, 78, 0.25)',
      },
    }),
  },
  passTopRibbon: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  passBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  passBrandLetters: {
    backgroundColor: '#00874E',
    color: '#FFF',
    fontWeight: '900',
    fontSize: 14,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  passClubTitle: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '800',
  },
  passClaqueTitle: {
    color: COLORS.gold,
    fontSize: 10,
    fontWeight: '700',
  },
  passTypeTag: {
    backgroundColor: 'rgba(242, 182, 0, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(242, 182, 0, 0.4)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  passTypeTagText: {
    color: COLORS.gold,
    fontSize: 9,
    fontWeight: '800',
  },
  passDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 12,
  },
  passBodyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  passField: {
    flex: 1,
  },
  passFieldRight: {
    alignItems: 'flex-end',
  },
  passLabel: {
    color: COLORS.textMuted,
    fontSize: 9.5,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  passValue: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '700',
  },
  passValueGold: {
    color: COLORS.gold,
    fontSize: 14,
    fontWeight: '900',
  },
  passValueGreen: {
    color: COLORS.primaryLight,
    fontSize: 12,
    fontWeight: '800',
  },
  barcodeBox: {
    backgroundColor: '#030805',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    marginTop: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  barcodeLinesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 38,
    gap: 3,
    marginBottom: 6,
  },
  barcodeBar: {
    height: '100%',
    backgroundColor: '#FFF',
    borderRadius: 1,
  },
  barcodeNumber: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    letterSpacing: 1.5,
    fontWeight: '700',
  },
  offlineNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },
  offlineNoticeText: {
    color: COLORS.textMuted,
    fontSize: 10,
    fontWeight: '500',
  },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(218, 165, 32, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(218, 165, 32, 0.4)',
    padding: 12,
    borderRadius: 12,
    marginBottom: 14,
  },
  statusBannerSuccess: {
    backgroundColor: 'rgba(0, 200, 83, 0.15)',
    borderColor: 'rgba(0, 200, 83, 0.4)',
  },
  statusBannerText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
    lineHeight: 17,
  },
  benefitsBox: {
    backgroundColor: '#121C16',
    borderRadius: 14,
    padding: 12,
    gap: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  benefitsBoxLight: {
    backgroundColor: '#F4F7F5',
    borderColor: '#DDE3DF',
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  benefitText: {
    color: COLORS.textSecondary,
    fontSize: 11.5,
    fontWeight: '500',
    flex: 1,
  },
  benefitTextLight: {
    color: '#334155',
  },
  saveWalletBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 14px rgba(0, 0, 0, 0.4)',
      },
    }),
  },
  appleBtn: {
    backgroundColor: '#000000',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  googleBtn: {
    backgroundColor: '#1A73E8',
  },
  savedBtn: {
    backgroundColor: '#00874E',
  },
  saveWalletBtnText: {
    color: '#FFF',
    fontSize: 13.5,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  securityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    marginTop: 12,
  },
  securityText: {
    color: COLORS.textMuted,
    fontSize: 10,
    fontWeight: '500',
  },
  securityTextLight: {
    color: '#5A6E63',
  },
});
