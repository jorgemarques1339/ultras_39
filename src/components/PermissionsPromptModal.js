import React, { useState, memo } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BellRing, Volume2, ShieldCheck, X } from 'lucide-react-native';
import { triggerHaptic } from '../utils/haptics';
import {
  registerPushSubscription,
  unlockAudioPlayback,
} from '../services/pushService';

function PermissionsPromptModal({
  visible,
  onClose,
  onPermissionsGranted,
  socioId = null,
  permissionState = 'default',
  isDark = true,
}) {
  const [isRequesting, setIsRequesting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  if (!visible) return null;

  const isDenied = permissionState === 'denied';

  const handleAllowPermissions = async () => {
    triggerHaptic('medium');
    setIsRequesting(true);
    setFeedbackMsg('');

    // Desbloqueia o áudio/som no gesto síncrono do utilizador (iOS & Android)
    unlockAudioPlayback();

    const res = await registerPushSubscription(socioId);
    setIsRequesting(false);

    if (res?.ok) {
      onPermissionsGranted && onPermissionsGranted();
      onClose();
      return;
    }

    if (res?.reason === 'denied') {
      setFeedbackMsg(
        'As notificações estão bloqueadas nas definições do telemóvel. Ativa-as nas Definições → Grupo 39 → Notificações.'
      );
      return;
    }

    if (res?.reason === 'unsupported') {
      setFeedbackMsg(
        'No iPhone, adiciona a app ao ecrã principal (Partilhar → Ecrã principal) para ativar as notificações.'
      );
      return;
    }

    setFeedbackMsg('Não foi possível ativar agora. Tenta novamente nas Definições.');
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={onClose}
        />
        <LinearGradient
          colors={isDark ? ['#111D15', '#0B120D'] : ['#FFFFFF', '#F3FAF6']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.card, isDark ? styles.cardDark : styles.cardLight]}
        >
          <View style={styles.topAccentBar} />

          <View style={styles.headerRow}>
            <View style={[styles.badgePill, !isDark && styles.badgePillLight]}>
              <ShieldCheck size={13} color={isDark ? '#34D399' : '#00874E'} strokeWidth={2.4} />
              <Text style={[styles.badgeText, !isDark && styles.badgeTextLight]}>
                PERMISSÕES DA APP
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.closeBtn, !isDark && styles.closeBtnLight]}
              accessibilityLabel="Fechar aviso de permissões"
            >
              <X size={16} color={isDark ? '#B7C7BE' : '#334155'} />
            </TouchableOpacity>
          </View>

          <Text style={[styles.title, !isDark && styles.titleLight]}>
            Ativa Notificações e Som
          </Text>
          <Text style={[styles.subtitle, !isDark && styles.subtitleLight]}>
            Para não perderes alertas de jogos, concentrações e novidades da claque, permite os seguintes acessos:
          </Text>

          <View style={styles.permList}>
            <View style={[styles.permRow, !isDark && styles.permRowLight]}>
              <View style={[styles.permIconBox, !isDark && styles.permIconBoxLight]}>
                <BellRing size={18} color={isDark ? '#34D399' : '#00874E'} />
              </View>
              <View style={styles.permTextCol}>
                <Text style={[styles.permTitle, !isDark && styles.titleLight]}>
                  Acesso às Notificações
                </Text>
                <Text style={[styles.permDesc, !isDark && styles.subtitleLight]}>
                  Recebe avisos Push em tempo real mesmo com a app fechada.
                </Text>
              </View>
            </View>

            <View style={[styles.permRow, !isDark && styles.permRowLight]}>
              <View style={[styles.permIconBox, !isDark && styles.permIconBoxLight]}>
                <Volume2 size={18} color={isDark ? '#34D399' : '#00874E'} />
              </View>
              <View style={styles.permTextCol}>
                <Text style={[styles.permTitle, !isDark && styles.titleLight]}>
                  Acesso ao Som
                </Text>
                <Text style={[styles.permDesc, !isDark && styles.subtitleLight]}>
                  Som de alerta nas notificações e feedback sonoro na app.
                </Text>
              </View>
            </View>
          </View>

          {Boolean(feedbackMsg || isDenied) && (
            <Text style={styles.feedbackText}>
              {feedbackMsg ||
                'As notificações estão bloqueadas no dispositivo. Ativa-as nas definições do telemóvel e volta a tocar abaixo.'}
            </Text>
          )}

          <View style={styles.actionsCol}>
            <TouchableOpacity
              onPress={handleAllowPermissions}
              disabled={isRequesting}
              activeOpacity={0.86}
              style={styles.primaryBtn}
            >
              <Text style={styles.primaryBtnText}>
                {isRequesting ? 'A ativar permissões...' : 'Permitir Notificações e Som'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onClose}
              activeOpacity={0.82}
              style={[styles.secondaryBtn, !isDark && styles.secondaryBtnLight]}
            >
              <Text style={[styles.secondaryBtnText, !isDark && styles.secondaryBtnTextLight]}>
                Agora não
              </Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.74)',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 22,
    padding: 20,
    paddingTop: 22,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 14 },
        shadowOpacity: 0.4,
        shadowRadius: 24,
      },
      android: {
        elevation: 14,
      },
      web: {
        boxShadow: '0 16px 40px rgba(0, 0, 0, 0.45)',
      },
    }),
  },
  cardDark: {
    borderColor: 'rgba(0, 168, 89, 0.36)',
  },
  cardLight: {
    borderColor: 'rgba(0, 135, 78, 0.2)',
  },
  topAccentBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: '#00A859',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(0, 168, 89, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(0, 168, 89, 0.35)',
  },
  badgePillLight: {
    backgroundColor: 'rgba(0, 135, 78, 0.08)',
    borderColor: 'rgba(0, 135, 78, 0.24)',
  },
  badgeText: {
    color: '#34D399',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  badgeTextLight: {
    color: '#00874E',
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnLight: {
    backgroundColor: 'rgba(15, 23, 42, 0.06)',
  },
  title: {
    color: '#F4FAF6',
    fontSize: 19,
    fontWeight: '900',
    marginBottom: 6,
  },
  titleLight: {
    color: '#0F1F16',
  },
  subtitle: {
    color: '#B5C7BD',
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 14,
  },
  subtitleLight: {
    color: '#475569',
  },
  permList: {
    gap: 10,
    marginBottom: 16,
  },
  permRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  permRowLight: {
    backgroundColor: '#F4FAF6',
    borderColor: 'rgba(0, 135, 78, 0.14)',
  },
  permIconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: 'rgba(0, 168, 89, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  permIconBoxLight: {
    backgroundColor: 'rgba(0, 135, 78, 0.1)',
  },
  permTextCol: {
    flex: 1,
    gap: 2,
  },
  permTitle: {
    color: '#F4FAF6',
    fontSize: 13.5,
    fontWeight: '800',
  },
  permDesc: {
    color: '#9FB3A7',
    fontSize: 11.5,
    lineHeight: 16,
  },
  feedbackText: {
    color: '#FBBF24',
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  actionsCol: {
    gap: 9,
  },
  primaryBtn: {
    width: '100%',
    borderRadius: 13,
    paddingVertical: 13,
    paddingHorizontal: 16,
    backgroundColor: '#00A859',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  secondaryBtn: {
    width: '100%',
    borderRadius: 13,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  secondaryBtnLight: {
    backgroundColor: 'rgba(15, 31, 22, 0.05)',
    borderColor: 'rgba(15, 31, 22, 0.12)',
  },
  secondaryBtnText: {
    color: '#E2ECE6',
    fontSize: 13,
    fontWeight: '700',
  },
  secondaryBtnTextLight: {
    color: '#1E293B',
  },
});

export default memo(PermissionsPromptModal);
