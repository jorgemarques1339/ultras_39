import React, { memo } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import {
  CreditCard,
  X,
  ShieldCheck,
  Receipt,
  ChevronRight,
  ArrowUpRight,
  History,
  CheckCircle2,
} from 'lucide-react-native';
import { COLORS, DARK_ICON_BOX, LIGHT_ICON_BOX, RETRO_FONTS } from '../theme/colors';

function PagamentosModal({
  visible,
  onClose,
  transactions = [],
  onViewReceipt,
  user,
  isDark = true,
}) {
  if (!visible) return null;

  const quotaTransactions = transactions.filter(
    (tx) =>
      tx.type === 'quota' ||
      tx.category?.toLowerCase().includes('quota') ||
      tx.title?.toLowerCase().includes('quota')
  );

  const totalSpent = quotaTransactions.reduce(
    (acc, tx) => acc + (Number(tx.amount) || 0),
    0
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={[styles.overlay, !isDark && styles.overlayLight]}>
        <View style={[styles.container, !isDark && styles.containerLight]}>
          {/* Barra Indicadora Superior (Sheet Handle) */}
          <View style={[styles.sheetHandle, !isDark && styles.sheetHandleLight]} />

          {/* Header Padronizado */}
          <View style={[styles.header, !isDark && styles.headerLight]}>
            <View style={styles.headerLeft}>
              <View style={[styles.headerIconBox, !isDark && styles.headerIconBoxLight]}>
                <Receipt size={20} color="#FFFFFF" />
              </View>
              <View style={styles.headerTitleCol}>
                <Text style={[styles.headerTitle, !isDark && styles.headerTitleLight]} numberOfLines={1}>
                  Pagamentos de Quotas
                </Text>
                <Text style={[styles.headerSubtitle, !isDark && styles.headerSubtitleLight]} numberOfLines={1}>
                  Histórico de Quotas & Comprovativos
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.closeBtn, !isDark && styles.closeBtnLight]}
              onPress={onClose}
              activeOpacity={0.7}
              accessibilityLabel="Fechar pagamentos"
            >
              <X size={18} color={isDark ? COLORS.textSecondary : '#5A6E63'} />
            </TouchableOpacity>
          </View>

          {/* Conteúdo Scrollável com Todas as Transações */}
          <ScrollView
            style={styles.scrollBody}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            removeClippedSubviews={Platform.OS !== 'web'}
            overScrollMode="never"
          >
            {/* Resumo Financeiro do Utilizador */}
            <View style={[styles.summaryCard, !isDark && styles.summaryCardLight]}>
              <View style={styles.summaryTopRow}>
                <View style={styles.summaryBadge}>
                  <History size={12} color={COLORS.primaryLight} />
                  <Text style={styles.summaryBadgeText}>HISTÓRICO EXECUTADO</Text>
                </View>
                <View style={styles.verifiedBadge}>
                  <CheckCircle2 size={12} color="#00C853" />
                  <Text style={styles.verifiedText}>Registo Oficial G39</Text>
                </View>
              </View>

              <View style={styles.summaryMainRow}>
                <View>
                  <Text style={[styles.summaryLabel, !isDark && styles.textMutedDark]}>
                    Total Liquidado
                  </Text>
                  <Text style={[styles.summaryTotalAmount, !isDark && styles.textDark]}>
                    {totalSpent.toFixed(2)} €
                  </Text>
                </View>
                <View style={styles.summaryRightCol}>
                  <Text style={[styles.summaryCountLabel, !isDark && styles.textMutedDark]}>
                    Quotas Pagas
                  </Text>
                  <Text style={styles.summaryCountValue}>
                    {quotaTransactions.length} {quotaTransactions.length === 1 ? 'registo' : 'registos'}
                  </Text>
                </View>
              </View>

              {user?.name && (
                <View style={[styles.userRow, !isDark && styles.userRowLight]}>
                  <Text style={[styles.userNameText, !isDark && styles.textDark]}>
                    Sócio / Adepto: <Text style={styles.boldWhite}>{user.name}</Text>
                  </Text>
                  <Text style={styles.userPhoneText}>
                    {user.phone || '912 345 678'}
                  </Text>
                </View>
              )}
            </View>

            {/* Título da Lista de Transações */}
            <View style={styles.listHeaderRow}>
              <Text style={[styles.listSectionTitle, !isDark && styles.textDark]}>
                Quotas Regularizadas ({quotaTransactions.length})
              </Text>
              <Text style={[styles.listSubText, !isDark && styles.textMutedDark]}>
                {quotaTransactions.some((t) => t.id !== 'tx-num-2026-06' && t.hasReceipt !== false)
                  ? 'Toca para ver o comprovativo'
                  : 'Numerário ou Transferência'}
              </Text>
            </View>

            {/* Lista de Transações */}
            {quotaTransactions.length === 0 ? (
              <View style={[styles.emptyBox, !isDark && styles.emptyBoxLight]}>
                <CreditCard size={32} color={isDark ? '#4A6154' : '#8A9E93'} />
                <Text style={[styles.emptyTitle, !isDark && styles.textDark]}>
                  Nenhuma quota registada ainda
                </Text>
                <Text style={[styles.emptyDesc, !isDark && styles.textMutedDark]}>
                  As quotas anuais de sócio que regularizares em numerário ou transferência aparecerão detalhadas aqui.
                </Text>
              </View>
            ) : (
              quotaTransactions.map((tx, index) => {
                const methodLabel = (tx.method || 'Numerário').toLowerCase().includes('transfer')
                  ? 'TRANSFERÊNCIA'
                  : 'NUMERÁRIO';
                const hasReceipt = tx.id !== 'tx-num-2026-06' && tx.hasReceipt !== false;

                return (
                  <TouchableOpacity
                    key={tx.id || `tx-${index}`}
                    style={[styles.txCard, !isDark && styles.txCardLight]}
                    onPress={() => {
                      if (hasReceipt && onViewReceipt) onViewReceipt(tx);
                    }}
                    disabled={!hasReceipt}
                    activeOpacity={hasReceipt ? 0.75 : 1}
                  >
                    <View style={styles.txTopRow}>
                      {/* Badge do Método de Pagamento (Numerário / Transferência) */}
                      <View style={styles.mbwayBadge}>
                        <Text style={styles.mbwayText}>{methodLabel}</Text>
                      </View>

                      <Text style={[styles.txDate, !isDark && styles.textMutedDark]}>
                        {tx.date}
                      </Text>

                      <View style={styles.txStatusBadge}>
                        <Text style={styles.txStatusText}>
                          {tx.status || 'Concluído'}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.txBodyRow}>
                      <View style={styles.txInfoCol}>
                        <Text style={[styles.txTitle, !isDark && styles.textDark]} numberOfLines={2}>
                          {tx.title}
                        </Text>
                        <Text style={[styles.txCategory, !isDark && styles.textMutedDark]}>
                          {tx.category}
                        </Text>
                        {tx.sibsRef ? (
                          <Text style={styles.txRefText}>
                            Ref: {tx.sibsRef}
                          </Text>
                        ) : null}
                      </View>

                      <View style={styles.txAmountCol}>
                        <Text style={[styles.txAmountText, !isDark && styles.textDark]}>
                          {Number(tx.amount || 0).toFixed(2)} €
                        </Text>
                      </View>
                    </View>

                    {/* Botão Ver Comprovativo (apenas para pagamentos seguintes) */}
                    {hasReceipt && (
                      <View style={[styles.receiptBtnRow, !isDark && styles.receiptBtnRowLight]}>
                        <View style={styles.receiptLeftCol}>
                          <Receipt size={13} color={isDark ? COLORS.primaryLight : '#00874E'} />
                          <Text style={[styles.receiptBtnLabel, !isDark && styles.receiptBtnLabelLight]}>
                            Comprovativo Oficial
                          </Text>
                        </View>
                        <ArrowUpRight size={14} color={isDark ? COLORS.primaryLight : '#00874E'} />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })
            )}

            {/* Aviso Informativo */}
            <View style={[styles.footerSecurity, !isDark && styles.footerSecurityLight]}>
              <ShieldCheck size={14} color={isDark ? COLORS.primaryLight : '#00874E'} />
              <Text style={[styles.footerSecurityText, !isDark && styles.textMutedDark]}>
                Pagamentos de quotas registados em numerário na Sede ou por transferência bancária.
              </Text>
            </View>

            {/* Botão Fechar */}
            <TouchableOpacity
              style={styles.closeActionBtn}
              onPress={onClose}
              activeOpacity={0.8}
            >
              <Text style={[styles.closeActionText, !isDark && styles.closeActionTextLight]}>
                Fechar
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.82)',
    justifyContent: 'flex-end',
    alignItems: 'center',
    ...Platform.select({
      web: {
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
      },
    }),
  },
  overlayLight: {
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  container: {
    width: '100%',
    maxWidth: 480,
    backgroundColor: '#000000',
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    borderWidth: 2,
    borderBottomWidth: 0,
    borderColor: '#00E676',
    maxHeight: '90%',
    overflow: 'hidden',
    paddingBottom: Platform.OS === 'ios' ? 34 : 24,
    ...Platform.select({
      web: {
        boxShadow: '0 -8px 0 rgba(0, 200, 83, 0.35)',
      },
      default: {
        elevation: 20,
        shadowColor: '#00C853',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.5,
        shadowRadius: 0,
      },
    }),
  },
  containerLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#008751',
    ...Platform.select({
      web: {
        boxShadow: '0 -6px 0 rgba(0, 135, 81, 0.2)',
      },
    }),
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 1,
    backgroundColor: '#00E676',
    alignSelf: 'center',
    marginTop: 8,
    marginBottom: 4,
  },
  sheetHandleLight: {
    backgroundColor: 'rgba(0, 135, 81, 0.35)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1.5,
    borderBottomColor: 'rgba(0, 230, 118, 0.25)',
  },
  headerLight: {
    borderBottomColor: 'rgba(0, 135, 81, 0.18)',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    paddingRight: 10,
  },
  headerIconBox: {
    width: 38,
    height: 38,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    ...DARK_ICON_BOX,
  },
  headerIconBoxLight: {
    ...LIGHT_ICON_BOX,
  },
  headerTitleCol: {
    flex: 1,
  },
  headerTitle: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 18,
    fontWeight: '400',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  headerTitleLight: {
    color: '#121F17',
  },
  headerSubtitle: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginTop: 2,
  },
  headerSubtitleLight: {
    color: '#008751',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 2,
    backgroundColor: '#080D0A',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnLight: {
    backgroundColor: '#F3F8F5',
    borderColor: 'rgba(0, 135, 81, 0.35)',
  },
  scrollBody: {
    flexGrow: 0,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 20,
    gap: 12,
  },
  summaryCard: {
    backgroundColor: '#000000',
    borderRadius: 4,
    padding: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.6)',
    ...Platform.select({
      web: {
        boxShadow: '4px 4px 0 #00C853',
      },
      default: {
        shadowColor: '#00C853',
        shadowOffset: { width: 3, height: 3 },
        shadowOpacity: 0.85,
        shadowRadius: 0,
        elevation: 5,
      },
    }),
  },
  summaryCardLight: {
    backgroundColor: '#F7FAF8',
    borderColor: 'rgba(0, 135, 81, 0.35)',
    ...Platform.select({
      web: {
        boxShadow: '4px 4px 0 rgba(0, 135, 81, 0.2)',
      },
    }),
  },
  summaryTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  summaryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.45)',
  },
  summaryBadgeText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  verifiedText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  summaryMainRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 10,
  },
  summaryLabel: {
    fontFamily: RETRO_FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  summaryTotalAmount: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 28,
    fontWeight: '400',
    letterSpacing: 0.6,
  },
  summaryRightCol: {
    alignItems: 'flex-end',
  },
  summaryCountLabel: {
    fontFamily: RETRO_FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  summaryCountValue: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 13,
    fontWeight: '800',
  },
  userRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1.5,
    borderTopColor: 'rgba(0, 230, 118, 0.2)',
    paddingTop: 8,
    marginTop: 2,
  },
  userRowLight: {
    borderTopColor: 'rgba(0, 135, 81, 0.14)',
  },
  userNameText: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  boldWhite: {
    color: '#F2EFE6',
    fontWeight: '700',
  },
  userPhoneText: {
    fontFamily: RETRO_FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 10.5,
    fontWeight: '700',
  },
  listHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: 4,
    marginBottom: 2,
  },
  listSectionTitle: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 15,
    fontWeight: '400',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  listSubText: {
    fontFamily: RETRO_FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 10,
    letterSpacing: 0.3,
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    paddingHorizontal: 20,
    backgroundColor: '#000000',
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.35)',
    gap: 8,
  },
  emptyBoxLight: {
    backgroundColor: '#F5F9F6',
    borderColor: 'rgba(0, 135, 81, 0.25)',
  },
  emptyTitle: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 16,
    fontWeight: '400',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    marginTop: 4,
  },
  emptyDesc: {
    color: COLORS.textMuted,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 17,
  },
  txCard: {
    backgroundColor: '#000000',
    borderRadius: 4,
    padding: 13,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.5)',
    gap: 10,
    ...Platform.select({
      web: {
        boxShadow: '3px 3px 0 #00C853',
      },
      default: {
        shadowColor: '#00C853',
        shadowOffset: { width: 2, height: 2 },
        shadowOpacity: 0.8,
        shadowRadius: 0,
        elevation: 4,
      },
    }),
  },
  txCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(0, 135, 81, 0.35)',
    ...Platform.select({
      web: {
        boxShadow: '3px 3px 0 rgba(0, 135, 81, 0.2)',
      },
    }),
  },
  txTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  mbwayBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(0, 230, 118, 0.12)',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.5)',
  },
  mbwayText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  mbwayDot: {
    width: 3,
    height: 3,
    borderRadius: 1,
    backgroundColor: '#00E676',
  },
  mbwaySub: {
    fontFamily: RETRO_FONTS.mono,
    color: '#F2EFE6',
    fontSize: 9.5,
    fontWeight: '800',
  },
  txDate: {
    fontFamily: RETRO_FONTS.mono,
    flex: 1,
    color: COLORS.textMuted,
    fontSize: 10,
    marginLeft: 4,
  },
  txStatusBadge: {
    backgroundColor: 'rgba(0, 230, 118, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.45)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 2,
  },
  txStatusText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  txBodyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  txInfoCol: {
    flex: 1,
  },
  txTitle: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 15,
    fontWeight: '400',
    letterSpacing: 0.5,
    lineHeight: 19,
    marginBottom: 2,
    textTransform: 'uppercase',
  },
  txCategory: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginBottom: 3,
  },
  txRefText: {
    fontFamily: RETRO_FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 10,
    fontWeight: '700',
  },
  txAmountCol: {
    alignItems: 'flex-end',
  },
  txAmountText: {
    fontFamily: RETRO_FONTS.display,
    color: '#00E676',
    fontSize: 18,
    fontWeight: '400',
    letterSpacing: 0.5,
  },
  receiptBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(0, 230, 118, 0.12)',
    borderRadius: 2,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.55)',
  },
  receiptBtnRowLight: {
    backgroundColor: '#EDF9F2',
    borderColor: 'rgba(0, 135, 81, 0.35)',
  },
  receiptLeftCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  receiptBtnLabel: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  receiptBtnLabelLight: {
    color: '#008751',
  },
  footerSecurity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#080D0A',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.25)',
    padding: 10,
    marginTop: 4,
  },
  footerSecurityLight: {
    backgroundColor: 'rgba(0, 135, 81, 0.04)',
    borderColor: 'rgba(0, 135, 81, 0.18)',
  },
  footerSecurityText: {
    flex: 1,
    color: COLORS.textMuted,
    fontSize: 10.5,
    lineHeight: 15,
  },
  closeActionBtn: {
    marginTop: 4,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000000',
    borderRadius: 2,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.6)',
    ...Platform.select({
      web: { boxShadow: '3px 3px 0 #00C853' },
    }),
  },
  closeActionText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
  closeActionTextLight: {
    color: '#008751',
  },
  textDark: {
    color: '#121F17',
  },
  textMutedDark: {
    color: '#556960',
  },
});

export default memo(PagamentosModal);
