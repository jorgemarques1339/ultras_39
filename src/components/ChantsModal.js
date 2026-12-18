import React from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { X, Music, Wrench } from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import SwipeDownSheet from './SwipeDownSheet';

export default function ChantsModal({ visible, onClose, isDark = true }) {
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
          allowSwipeUpAnywhere={true}
          style={[styles.container, !isDark && styles.containerLight]}
        >
          {/* Header do Cancioneiro */}
          <View style={[styles.header, !isDark && styles.headerLight]}>
            <View style={styles.headerLeft}>
              <View style={[styles.headerIconBadge, !isDark && styles.headerIconBadgeLight]}>
                <Music size={20} color={isDark ? COLORS.gold : '#00874E'} />
              </View>
              <View>
                <Text style={[styles.headerTitle, !isDark && styles.headerTitleLight]}>
                  Cânticos Grupo 39
                </Text>
                <Text style={[styles.headerSubtitle, !isDark && styles.headerSubtitleLight]}>
                  Cancioneiro da Bancada
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.closeBtn, !isDark && styles.closeBtnLight]}
              activeOpacity={0.7}
              accessibilityLabel="Fechar Cânticos"
            >
              <X size={20} color={isDark ? '#E2ECE6' : '#1E293B'} />
            </TouchableOpacity>
          </View>

          {/* Estado Em Construção */}
          <View style={styles.bodyCenter}>
            <View style={[styles.emptyCard, !isDark && styles.emptyCardLight]}>
              <View style={[styles.emptyIconWrap, !isDark && styles.emptyIconWrapLight]}>
                <Wrench size={30} color={isDark ? '#34D399' : '#00874E'} strokeWidth={2} />
              </View>
              <Text style={[styles.emptyTitle, !isDark && styles.headerTitleLight]}>
                Cânticos em Construção
              </Text>
              <Text style={[styles.emptySubtitle, !isDark && styles.headerSubtitleLight]}>
                Estamos a preparar os cânticos oficiais do Grupo 39 para apoiarmos juntos na bancada. Em breve disponível aqui!
              </Text>
            </View>
          </View>
        </SwipeDownSheet>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    justifyContent: 'flex-end',
  },
  overlayLight: {
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#0C130F',
    overflow: 'hidden',
  },
  containerLight: {
    backgroundColor: '#F5F9F6',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: Platform.OS === 'ios' ? 54 : 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
    ...Platform.select({
      web: {
        paddingTop: 'max(20px, calc(env(safe-area-inset-top, 0px) + 12px))',
      },
    }),
  },
  headerLight: {
    backgroundColor: '#FFFFFF',
    borderBottomColor: '#EBEFEA',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerIconBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 179, 104, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(0, 179, 104, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIconBadgeLight: {
    backgroundColor: '#E8F7F0',
    borderColor: 'rgba(0, 135, 78, 0.25)',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  headerTitleLight: {
    color: '#14201A',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#9FB3A7',
    marginTop: 1,
  },
  headerSubtitleLight: {
    color: '#556960',
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnLight: {
    backgroundColor: 'rgba(15, 23, 42, 0.06)',
  },
  bodyCenter: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyCard: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 24,
    padding: 26,
    backgroundColor: '#121E17',
    borderWidth: 1,
    borderColor: 'rgba(0, 168, 89, 0.25)',
    alignItems: 'center',
    gap: 12,
  },
  emptyCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(0, 135, 78, 0.16)',
  },
  emptyIconWrap: {
    width: 62,
    height: 62,
    borderRadius: 18,
    backgroundColor: 'rgba(0, 168, 89, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(0, 168, 89, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyIconWrapLight: {
    backgroundColor: 'rgba(0, 135, 78, 0.09)',
    borderColor: 'rgba(0, 135, 78, 0.22)',
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
    textAlign: 'center',
  },
  emptySubtitle: {
    color: '#9FB3A7',
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
  },
});
