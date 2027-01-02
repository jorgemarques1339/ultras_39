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
import { X, Award, Lock, Shield, Flame, Trophy } from 'lucide-react-native';
import SwipeDownSheet from './SwipeDownSheet';
import { triggerHaptic } from '../utils/haptics';

const UPCOMING_BADGES = [
  {
    id: 'debut',
    Icon: Shield,
    title: 'Estreia na Bancada',
    desc: 'Primeira presença validada no estádio',
  },
  {
    id: 'streak',
    Icon: Flame,
    title: 'Sempre Presente',
    desc: 'Presença em jogos consecutivos',
  },
  {
    id: 'loyal',
    Icon: Trophy,
    title: 'Fiel Grupo 39',
    desc: 'Época completa com quotas em dia',
  },
];

const ConquistasModal = memo(function ConquistasModal({
  visible,
  onClose,
  isDark = true,
}) {
  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={[styles.overlay, !isDark && styles.overlayLight]}>
        <SwipeDownSheet
          onDismiss={onClose}
          isDark={isDark}
          showHandle={false}
          style={[styles.sheet, !isDark && styles.sheetLight]}
        >
        {/* Header */}
        <View style={[styles.header, !isDark && styles.headerLight]}>
          <View style={styles.headerLeft}>
            <View style={[styles.headerIconBox, !isDark && styles.headerIconBoxLight]}>
              <Award size={19} color={isDark ? '#00E676' : '#008751'} strokeWidth={2.3} />
            </View>
            <View>
              <Text style={[styles.headerTitle, !isDark && styles.textDark]}>
                Conquistas
              </Text>
              <Text style={[styles.headerSub, !isDark && styles.textMutedLight]}>
                Crachás do Adepto · Em desenvolvimento
              </Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => {
              triggerHaptic('light');
              onClose && onClose();
            }}
            style={[styles.closeBtn, !isDark && styles.closeBtnLight]}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel="Fechar Conquistas"
          >
            <X size={18} color={isDark ? '#E2ECE6' : '#1E293B'} strokeWidth={2.2} />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.body}
          contentContainerStyle={styles.bodyContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Card principal de aviso */}
          <View style={[styles.heroCard, !isDark && styles.heroCardLight]}>
            <View style={[styles.heroIconWrap, !isDark && styles.heroIconWrapLight]}>
              <Award size={34} color={isDark ? '#00E676' : '#008751'} strokeWidth={2} />
            </View>

            <View style={[styles.statusPill, !isDark && styles.statusPillLight]}>
              <Lock size={11} color={isDark ? '#FBBF24' : '#B45309'} strokeWidth={2.4} />
              <Text style={[styles.statusPillText, !isDark && styles.statusPillTextLight]}>
                EM BREVE
              </Text>
            </View>

            <Text style={[styles.heroTitle, !isDark && styles.textDark]}>
              A preparar as tuas conquistas
            </Text>
            <Text style={[styles.heroDesc, !isDark && styles.textMutedLight]}>
              O sistema de Conquistas e Crachás do Grupo 39 está atualmente a ser desenvolvido pela equipa. Ficará ativo numa próxima atualização da aplicação para premiar a tua presença e apoio na bancada.
            </Text>
          </View>

          {/* Pré-visualização dos primeiros crachás bloqueados */}
          <Text style={[styles.sectionLabel, !isDark && styles.textMutedLight]}>
            PRÉ-VISUALIZAÇÃO
          </Text>

          <View style={styles.badgesList}>
            {UPCOMING_BADGES.map((badge) => {
              const BadgeIcon = badge.Icon;
              return (
                <View
                  key={badge.id}
                  style={[styles.badgeRow, !isDark && styles.badgeRowLight]}
                >
                  <View style={[styles.badgeIconBox, !isDark && styles.badgeIconBoxLight]}>
                    <BadgeIcon
                      size={18}
                      color={isDark ? 'rgba(242, 239, 230, 0.45)' : '#64748B'}
                      strokeWidth={2.2}
                    />
                  </View>
                  <View style={styles.badgeTextCol}>
                    <Text style={[styles.badgeTitle, !isDark && styles.textDark]}>
                      {badge.title}
                    </Text>
                    <Text style={[styles.badgeDesc, !isDark && styles.textMutedLight]}>
                      {badge.desc}
                    </Text>
                  </View>
                  <Lock
                    size={14}
                    color={isDark ? 'rgba(242, 239, 230, 0.35)' : '#94A3B8'}
                    strokeWidth={2.2}
                  />
                </View>
              );
            })}
          </View>
        </ScrollView>
        </SwipeDownSheet>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: '#0E1412',
  },
  overlayLight: {
    backgroundColor: '#F6F7F8',
  },
  sheet: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#0E1412',
  },
  sheetLight: {
    backgroundColor: '#F6F7F8',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: Platform.OS === 'ios' ? 16 : 14,
    paddingBottom: 14,
    backgroundColor: '#0E1412',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  headerLight: {
    backgroundColor: '#FFFFFF',
    borderBottomColor: 'rgba(15, 23, 42, 0.08)',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  headerIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 230, 118, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIconBoxLight: {
    backgroundColor: 'rgba(0, 135, 81, 0.1)',
    borderColor: 'rgba(0, 135, 81, 0.24)',
  },
  headerTitle: {
    color: '#F2EFE6',
    fontSize: 17,
    fontWeight: '800',
  },
  headerSub: {
    color: 'rgba(242, 239, 230, 0.6)',
    fontSize: 11.5,
    fontWeight: '500',
    marginTop: 1,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnLight: {
    backgroundColor: '#F1F5F9',
  },
  body: {
    flex: 1,
  },
  bodyContent: {
    padding: 18,
    paddingBottom: 40,
    gap: 14,
  },
  heroCard: {
    backgroundColor: '#0B110D',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 22,
    paddingVertical: 28,
    alignItems: 'center',
  },
  heroCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(15, 23, 42, 0.08)',
  },
  heroIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 230, 118, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.28)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  heroIconWrapLight: {
    backgroundColor: 'rgba(0, 135, 81, 0.08)',
    borderColor: 'rgba(0, 135, 81, 0.22)',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(251, 191, 36, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.35)',
    marginBottom: 12,
  },
  statusPillLight: {
    backgroundColor: 'rgba(217, 119, 6, 0.1)',
    borderColor: 'rgba(217, 119, 6, 0.28)',
  },
  statusPillText: {
    color: '#FBBF24',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  statusPillTextLight: {
    color: '#B45309',
  },
  heroTitle: {
    color: '#F2EFE6',
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8,
  },
  heroDesc: {
    color: 'rgba(242, 239, 230, 0.68)',
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
  },
  sectionLabel: {
    color: 'rgba(242, 239, 230, 0.5)',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    marginTop: 6,
    marginLeft: 4,
  },
  badgesList: {
    gap: 10,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#0B110D',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
    padding: 14,
  },
  badgeRowLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(15, 23, 42, 0.08)',
  },
  badgeIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeIconBoxLight: {
    backgroundColor: '#F1F5F9',
  },
  badgeTextCol: {
    flex: 1,
    minWidth: 0,
  },
  badgeTitle: {
    color: '#F2EFE6',
    fontSize: 14,
    fontWeight: '700',
  },
  badgeDesc: {
    color: 'rgba(242, 239, 230, 0.55)',
    fontSize: 12,
    marginTop: 2,
  },
  textDark: {
    color: '#0F172A',
  },
  textMutedLight: {
    color: '#64748B',
  },
});

export default ConquistasModal;
