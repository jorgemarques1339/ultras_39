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
  ArrowUpRight,
  History,
  CheckCircle2,
} from 'lucide-react-native';
import SwipeDownSheet from './SwipeDownSheet';
import { triggerHaptic } from '../utils/haptics';
import { COLORS, RETRO_FONTS, RETRO_UI } from '../theme/colors';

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
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={[styles.backdrop, !isDark && styles.backdropLight]}>
        <SwipeDownSheet
          onDismiss={onClose}
          isDark={isDark}
          showHandle={false}
          style={[styles.sheet, isDark ? styles.sheetDark : styles.sheetLight]}
        >
          {/* Brilho radial verde subtil no topo */}
          <View
            style={[styles.topRadialGlow, !isDark && styles.topRadialGlowLight]}
            pointerEvents="none"
          />

          {/* Header Glass Padronizado */}
          <View style={[styles.header, !isDark && styles.headerLight]}>
            <View style={[styles.grabberPill, !isDark && styles.grabberPillLight]} />
            <View style={styles.headerTopRow}>
              <View style={styles.headerLeft}>
                <View style={styles.headerIconWrap}>
                  <Receipt size={24} color={isDark ? '#10B981' : '#008751'} strokeWidth={2.1} />
                </View>
                <View style={styles.headerTitleCol}>
                  <Text style={[styles.headerSubtitle, !isDark && styles.headerSubtitleLight]} numberOfLines={1}>
                    GRUPO 39 · COMPROVATIVOS
                  </Text>
                  <Text style={[styles.headerTitle, !isDark && styles.headerTitleLight]} numberOfLines={1}>
                    Histórico de Quotas
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={[styles.closeBtn, !isDark && styles.closeBtnLight]}
                onPress={() => {
                  triggerHaptic('light');
                  onClose();
                }}
                activeOpacity={0.75}
                accessibilityLabel="Fechar histórico de quotas"
              >
                <X size={18} color={isDark ? '#FFFFFF' : '#0E1712'} strokeWidth={2.2} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Conteúdo Scrollável com Todas as Transações */}
          <ScrollView
            style={styles.scrollBody}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            removeClippedSubviews={Platform.OS !== 'web'}
            bounces
            overScrollMode="always"
          >
            {/* Resumo Financeiro em Glassmorphism */}
            <View style={[styles.summaryCard, !isDark && styles.summaryCardLight]}>
              <View style={styles.summaryTopRow}>
                <View style={[styles.summaryBadge, !isDark && styles.summaryBadgeLight]}>
                  <History size={12} color={isDark ? '#10B981' : '#008751'} />
                  <Text style={[styles.summaryBadgeText, !isDark && styles.summaryBadgeTextLight]}>
                    HISTÓRICO EXECUTADO
                  </Text>
                </View>
                <View style={styles.verifiedBadge}>
                  <CheckCircle2 size={12} color="#10B981" />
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
                  <Text style={[styles.summaryCountValue, !isDark && styles.summaryCountValueLight]}>
                    {quotaTransactions.length} {quotaTransactions.length === 1 ? 'registo' : 'registos'}
                  </Text>
                </View>
              </View>

              {user?.name && (
                <View style={[styles.userRow, !isDark && styles.userRowLight]}>
                  <Text style={[styles.userNameText, !isDark && styles.textMutedDark]}>
                    Sócio: <Text style={[styles.boldWhite, !isDark && styles.textDark]}>{user.name}</Text>
                  </Text>
                  <Text style={[styles.userPhoneText, !isDark && styles.textMutedDark]}>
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
                <CreditCard size={32} color={isDark ? '#10B981' : '#008751'} strokeWidth={1.8} />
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
                      if (hasReceipt && onViewReceipt) {
                        triggerHaptic('light');
                        onViewReceipt(tx);
                      }
                    }}
                    disabled={!hasReceipt}
                    activeOpacity={hasReceipt ? 0.78 : 1}
                  >
                    <View style={styles.txTopRow}>
                      <View style={[styles.mbwayBadge, !isDark && styles.mbwayBadgeLight]}>
                        <Text style={[styles.mbwayText, !isDark && styles.mbwayTextLight]}>
                          {methodLabel}
                        </Text>
                      </View>

                      <Text style={[styles.txDate, !isDark && styles.textMutedDark]}>
                        {tx.date}
                      </Text>

                      <View style={[styles.txStatusBadge, !isDark && styles.txStatusBadgeLight]}>
                        <Text style={[styles.txStatusText, !isDark && styles.txStatusTextLight]}>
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
                          <Text style={[styles.txRefText, !isDark && styles.textMutedDark]}>
                            Ref: {tx.sibsRef}
                          </Text>
                        ) : null}
                      </View>

                      <View style={styles.txAmountCol}>
                        <Text style={[styles.txAmountText, !isDark && styles.txAmountTextLight]}>
                          {Number(tx.amount || 0).toFixed(2)} €
                        </Text>
                      </View>
                    </View>

                    {hasReceipt && (
                      <View style={[styles.receiptBtnRow, !isDark && styles.receiptBtnRowLight]}>
                        <View style={styles.receiptLeftCol}>
                          <Receipt size={13} color={isDark ? '#10B981' : '#008751'} />
                          <Text style={[styles.receiptBtnLabel, !isDark && styles.receiptBtnLabelLight]}>
                            Comprovativo Oficial
                          </Text>
                        </View>
                        <ArrowUpRight size={14} color={isDark ? '#10B981' : '#008751'} />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })
            )}

            {/* Aviso Informativo */}
            <View style={[styles.footerSecurity, !isDark && styles.footerSecurityLight]}>
              <ShieldCheck size={14} color={isDark ? '#10B981' : '#008751'} />
              <Text style={[styles.footerSecurityText, !isDark && styles.textMutedDark]}>
                Pagamentos de quotas registados em numerário na Sede ou por transferência bancária.
              </Text>
            </View>

            {/* Botão Fechar Glass */}
            <TouchableOpacity
              style={[styles.closeActionBtn, !isDark && styles.closeActionBtnLight]}
              onPress={() => {
                triggerHaptic('light');
                onClose();
              }}
              activeOpacity={0.8}
            >
              <Text style={[styles.closeActionText, !isDark && styles.closeActionTextLight]}>
                Fechar
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </SwipeDownSheet>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    justifyContent: 'flex-end',
  },
  backdropLight: {
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  sheet: {
    flex: 1,
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    position: 'relative',
  },
  sheetDark: {
    backgroundColor: '#090D0B',
  },
  sheetLight: {
    backgroundColor: '#F4F9F6',
  },
  topRadialGlow: {
    position: 'absolute',
    top: -40,
    left: 0,
    right: 0,
    height: 260,
    zIndex: 0,
    ...Platform.select({
      web: {
        backgroundImage: 'radial-gradient(ellipse at top, rgba(16, 185, 129, 0.14), transparent 65%)',
      },
      default: {
        backgroundColor: 'rgba(16, 185, 129, 0.05)',
      },
    }),
  },
  topRadialGlowLight: {
    ...Platform.select({
      web: {
        backgroundImage: 'radial-gradient(ellipse at top, rgba(16, 185, 129, 0.14), transparent 65%)',
      },
      default: {
        backgroundColor: 'rgba(16, 185, 129, 0.06)',
      },
    }),
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 54 : 16,
    ...Platform.select({
      web: {
        paddingTop: 'max(16px, calc(env(safe-area-inset-top, 0px) + 10px))',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
      },
    }),
    paddingBottom: 15,
    paddingHorizontal: 18,
    backgroundColor: 'rgba(9, 13, 11, 0.88)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(16, 185, 129, 0.22)',
    zIndex: 2,
  },
  headerLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderBottomColor: 'rgba(16, 185, 129, 0.2)',
  },
  grabberPill: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignSelf: 'center',
    marginBottom: 10,
  },
  grabberPillLight: {
    backgroundColor: 'rgba(15, 31, 22, 0.16)',
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  headerIconWrap: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleCol: {
    flex: 1,
  },
  headerSubtitle: {
    fontFamily: RETRO_FONTS.mono,
    color: '#10B981',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 1,
  },
  headerSubtitleLight: {
    color: '#008751',
  },
  headerTitle: {
    fontFamily: RETRO_FONTS.display,
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '400',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  headerTitleLight: {
    color: '#0E1712',
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(18, 28, 23, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderColor: 'rgba(15, 31, 22, 0.14)',
  },
  scrollBody: {
    flex: 1,
    zIndex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 32,
    gap: 14,
  },
  summaryCard: {
    padding: 16,
    ...RETRO_UI.cardDark,
  },
  summaryCardLight: {
    ...RETRO_UI.cardLight,
  },
  summaryTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
  },
  summaryBadgeLight: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderColor: 'rgba(16, 185, 129, 0.32)',
  },
  summaryBadgeText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#10B981',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  summaryBadgeTextLight: {
    color: '#008751',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  verifiedText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#10B981',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  summaryMainRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 12,
  },
  summaryLabel: {
    fontFamily: RETRO_FONTS.mono,
    color: '#9CAFA4',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  summaryTotalAmount: {
    fontFamily: RETRO_FONTS.display,
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '400',
    letterSpacing: 0.6,
  },
  summaryRightCol: {
    alignItems: 'flex-end',
  },
  summaryCountLabel: {
    fontFamily: RETRO_FONTS.mono,
    color: '#9CAFA4',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  summaryCountValue: {
    fontFamily: RETRO_FONTS.mono,
    color: '#10B981',
    fontSize: 13,
    fontWeight: '800',
  },
  summaryCountValueLight: {
    color: '#008751',
  },
  userRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    paddingTop: 10,
    marginTop: 2,
  },
  userRowLight: {
    borderTopColor: 'rgba(15, 31, 22, 0.08)',
  },
  userNameText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#B8C8BF',
    fontSize: 10.5,
  },
  boldWhite: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  userPhoneText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#9CAFA4',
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
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '400',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  listSubText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#9CAFA4',
    fontSize: 10,
    letterSpacing: 0.3,
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    paddingHorizontal: 20,
    gap: 8,
    ...RETRO_UI.cardDark,
  },
  emptyBoxLight: {
    ...RETRO_UI.cardLight,
  },
  emptyTitle: {
    fontFamily: RETRO_FONTS.display,
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '400',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    marginTop: 4,
  },
  emptyDesc: {
    color: '#9CAFA4',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 17,
  },
  txCard: {
    padding: 14,
    gap: 10,
    ...RETRO_UI.cardDark,
  },
  txCardLight: {
    ...RETRO_UI.cardLight,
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
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.38)',
  },
  mbwayBadgeLight: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderColor: 'rgba(16, 185, 129, 0.32)',
  },
  mbwayText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#10B981',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  mbwayTextLight: {
    color: '#008751',
  },
  txDate: {
    fontFamily: RETRO_FONTS.mono,
    flex: 1,
    color: '#9CAFA4',
    fontSize: 10,
    marginLeft: 4,
  },
  txStatusBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
  },
  txStatusBadgeLight: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  txStatusText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#10B981',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  txStatusTextLight: {
    color: '#008751',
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
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '400',
    letterSpacing: 0.5,
    lineHeight: 20,
    marginBottom: 2,
    textTransform: 'uppercase',
  },
  txCategory: {
    fontFamily: RETRO_FONTS.mono,
    color: '#B8C8BF',
    fontSize: 10.5,
    marginBottom: 3,
  },
  txRefText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#9CAFA4',
    fontSize: 10,
    fontWeight: '700',
  },
  txAmountCol: {
    alignItems: 'flex-end',
  },
  txAmountText: {
    fontFamily: RETRO_FONTS.display,
    color: '#10B981',
    fontSize: 19,
    fontWeight: '400',
    letterSpacing: 0.5,
  },
  txAmountTextLight: {
    color: '#008751',
  },
  receiptBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 11,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
  },
  receiptBtnRowLight: {
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  receiptLeftCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  receiptBtnLabel: {
    fontFamily: RETRO_FONTS.mono,
    color: '#10B981',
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
    padding: 12,
    marginTop: 2,
    ...RETRO_UI.cardDark,
    borderRadius: 12,
  },
  footerSecurityLight: {
    ...RETRO_UI.cardLight,
    borderRadius: 12,
  },
  footerSecurityText: {
    flex: 1,
    fontFamily: RETRO_FONTS.mono,
    color: '#9CAFA4',
    fontSize: 10,
    lineHeight: 15,
  },
  closeActionBtn: {
    marginTop: 4,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    ...RETRO_UI.cardDark,
    borderRadius: 14,
  },
  closeActionBtnLight: {
    ...RETRO_UI.cardLight,
    borderRadius: 14,
  },
  closeActionText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#10B981',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
  closeActionTextLight: {
    color: '#008751',
  },
  textDark: {
    color: '#0E1712',
  },
  textMutedDark: {
    color: '#556960',
  },
});

export default memo(PagamentosModal);
