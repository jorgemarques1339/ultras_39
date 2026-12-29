import React from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  Image,
  Platform,
} from 'react-native';
import { X, Wrench } from 'lucide-react-native';
import { RETRO_FONTS } from '../theme/colors';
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
                <Image
                  source={require('../../assets/logo_39.png')}
                  style={{ width: 32, height: 32 }}
                  resizeMode="contain"
                />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={[styles.headerTitle, !isDark && styles.headerTitleLight]} numberOfLines={1}>
                  Cânticos Grupo 39
                </Text>
                <Text style={[styles.headerSubtitle, !isDark && styles.headerSubtitleLight]} numberOfLines={1}>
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
    backgroundColor: '#060907',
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
    backgroundColor: '#060907',
    borderBottomWidth: 2,
    borderBottomColor: '#008751',
    ...Platform.select({
      web: {
        paddingTop: 'max(20px, calc(env(safe-area-inset-top, 0px) + 12px))',
      },
    }),
  },
  headerLight: {
    backgroundColor: '#FFFFFF',
    borderBottomColor: '#008751',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  headerIconBadge: {
    width: 38,
    height: 38,
    borderRadius: 0,
    backgroundColor: 'transparent',
    borderWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIconBadgeLight: {
    backgroundColor: 'transparent',
    borderWidth: 0,
  },
  headerTitle: {
    fontFamily: RETRO_FONTS.display,
    fontSize: 20,
    fontWeight: '400',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: '#F2EFE6',
    ...Platform.select({
      web: { textShadow: '2px 2px 0 #008751' },
    }),
  },
  headerTitleLight: {
    color: '#14201A',
    ...Platform.select({
      web: { textShadow: 'none' },
    }),
  },
  headerSubtitle: {
    fontFamily: RETRO_FONTS.mono,
    fontSize: 10.5,
    color: '#00E676',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginTop: 1,
  },
  headerSubtitleLight: {
    color: '#008751',
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 4,
    backgroundColor: '#0B110D',
    borderWidth: 1.5,
    borderColor: 'rgba(242, 239, 230, 0.24)',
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
    borderRadius: 4,
    padding: 26,
    backgroundColor: '#0B110D',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.45)',
    alignItems: 'center',
    gap: 12,
    ...Platform.select({
      web: { boxShadow: '4px 4px 0 #008751' },
    }),
  },
  emptyCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#008751',
  },
  emptyIconWrap: {
    width: 62,
    height: 62,
    borderRadius: 4,
    backgroundColor: 'rgba(0, 135, 81, 0.24)',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.48)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyIconWrapLight: {
    backgroundColor: 'rgba(0, 135, 81, 0.09)',
    borderColor: '#008751',
  },
  emptyTitle: {
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 22,
    fontWeight: '400',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  emptySubtitle: {
    color: '#9FB3A7',
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
  },
});
