import React, { useState, useEffect, useRef, memo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Platform,
  Image,
  useWindowDimensions,
} from 'react-native';
import {
  Bell,
  BellOff,
  Nfc,
  Volume2,
  VolumeX,
  CheckCircle2,
  ShieldCheck,
  ChevronRight,
  Sun,
  Moon,
} from 'lucide-react-native';
import { COLORS, DARK_ICON_BOX, LIGHT_ICON_BOX } from '../theme/colors';
import { useAppTheme } from '../context/ThemeContext';
import { useAppSettings } from '../context/AppSettingsContext';
import { useAuth } from '../context/AuthContext';
import {
  registerPushSubscription,
  unregisterPushSubscription,
  checkPushSubscriptionStatus,
} from '../services/pushService';

function SettingsScreen({
  isDark: isDarkProp,
  onOpenNotifications,
  unreadCount = 0,
}) {
  const { height } = useWindowDimensions();
  const isSmallScreen = height < 740;
  const { isDark: contextIsDark, toggleTheme } = useAppTheme();
  const isDark = isDarkProp !== undefined ? isDarkProp : contextIsDark;
  const { appSettings: settings, updateAppSetting } = useAppSettings();
  const { user } = useAuth();

  const [hasSavedFeedback, setHasSavedFeedback] = useState(false);
  const [pushStatusText, setPushStatusText] = useState('');
  const toastTimerRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    if (settings.notifications) {
      checkPushSubscriptionStatus().then((res) => {
        if (!mounted) return;
        if (res?.active) {
          setPushStatusText('✅ Dispositivo registado para alertas Push!');
        } else if (res?.reason === 'denied') {
          setPushStatusText('⚠️ Permissão bloqueada nas definições do telemóvel.');
        }
      });
    }
    return () => {
      mounted = false;
    };
  }, [settings.notifications]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showSavedToast = () => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setHasSavedFeedback(true);
    toastTimerRef.current = setTimeout(() => {
      setHasSavedFeedback(false);
    }, 2000);
  };

  const updateSetting = (key, value) => {
    updateAppSetting(key, value);
    showSavedToast();
  };

  const handleSelectTheme = (targetDark) => {
    if (isDark !== targetDark) {
      toggleTheme();
      showSavedToast();
    }
  };

  return (
    <View style={[styles.container, !isDark && styles.containerLight]}>
      {/* Logótipo de fundo subtil */}
      <View style={styles.backgroundContainer} pointerEvents="none">
        <Image
          source={require('../../assets/logo_39.png')}
          style={[styles.backgroundImage, !isDark && styles.backgroundImageLight]}
          resizeMode="contain"
        />
        <View style={[styles.backgroundOverlay, !isDark && styles.backgroundOverlayLight]} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          isSmallScreen && styles.scrollContentSmall,
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* PREFERÊNCIAS DA APP (INLINE) */}
        <View style={styles.preferencesList}>
          {/* Tema da Aplicação (Branco / Preto) */}
          <View
            style={[
              styles.settingCard,
              styles.themeSettingCard,
              !isDark && styles.settingCardLight,
              styles.settingCardActive,
            ]}
          >
            <View style={[styles.settingLeft, styles.settingLeftCentered]}>
              <View
                style={[
                  styles.settingIconBox,
                  styles.settingIconBoxCompact,
                  styles.settingIconBoxActive,
                  !isDark && styles.settingIconBoxLightActive,
                ]}
              >
                {isDark ? (
                  <Moon size={18} color="#FFFFFF" />
                ) : (
                  <Sun size={18} color="#FFFFFF" />
                )}
              </View>
              <View style={styles.settingTextCol}>
                <View style={[styles.settingTitleRow, styles.settingTitleRowCompact]}>
                  <Text style={[styles.settingTitle, !isDark && styles.textDark]}>
                    Tema da Aplicação
                  </Text>
                  <View style={[styles.statusPill, styles.statusPillActive]}>
                    <Text style={[styles.statusPillText, styles.statusPillTextActive]}>
                      {isDark ? 'Preto' : 'Branco'}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            <View style={styles.themeOptionsRow}>
              <TouchableOpacity
                style={[
                  styles.themeOptionBtn,
                  !isDark && styles.themeOptionBtnLightBase,
                  !isDark && styles.themeOptionBtnSelected,
                ]}
                onPress={() => handleSelectTheme(false)}
                activeOpacity={0.8}
              >
                <Sun size={14} color={!isDark ? '#FFF' : '#8FA89B'} />
                <Text
                  style={[
                    styles.themeOptionText,
                    !isDark && styles.themeOptionTextSelected,
                  ]}
                >
                  Branco
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.themeOptionBtn,
                  !isDark && styles.themeOptionBtnLightBase,
                  isDark && styles.themeOptionBtnSelected,
                ]}
                onPress={() => handleSelectTheme(true)}
                activeOpacity={0.8}
              >
                <Moon size={14} color={isDark ? '#FFF' : '#556A5E'} />
                <Text
                  style={[
                    styles.themeOptionText,
                    !isDark && styles.themeOptionTextLightBase,
                    isDark && styles.themeOptionTextSelected,
                  ]}
                >
                  Escuro
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* SEPARAÇÃO VISUAL */}
          <View style={[styles.sectionDividerCompact, !isDark && styles.sectionDividerLight]} />

          {/* Notificações da App */}
          <View
            style={[
              styles.settingCard,
              !isDark && styles.settingCardLight,
              settings.notifications && styles.settingCardActive,
            ]}
          >
            <View style={[styles.settingLeft, styles.settingLeftCentered]}>
              <View
                style={[
                  styles.settingIconBox,
                  styles.settingIconBoxCompact,
                  settings.notifications
                    ? [styles.settingIconBoxActive, !isDark && styles.settingIconBoxLightActive]
                    : [styles.settingIconBoxInactive, !isDark && styles.settingIconBoxLightInactive],
                ]}
              >
                {settings.notifications ? (
                  <Bell size={18} color="#FFFFFF" />
                ) : (
                  <BellOff size={18} color={isDark ? '#7E9187' : '#4A5D53'} />
                )}
              </View>
              <View style={styles.settingTextCol}>
                <View style={[styles.settingTitleRow, styles.settingTitleRowCompact]}>
                  <Text style={[styles.settingTitle, !isDark && styles.textDark]}>
                    Notificações da App
                  </Text>
                  <View
                    style={[
                      styles.statusPill,
                      settings.notifications
                        ? styles.statusPillActive
                        : styles.statusPillInactive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusPillText,
                        settings.notifications
                          ? styles.statusPillTextActive
                          : styles.statusPillTextInactive,
                      ]}
                    >
                      {settings.notifications ? 'Ativadas' : 'Desativadas'}
                    </Text>
                  </View>
                </View>
                {Boolean(pushStatusText) && (
                  <Text
                    style={{
                      fontSize: 11,
                      marginTop: 4,
                      fontWeight: '600',
                      color: pushStatusText.startsWith('✅')
                        ? '#34D399'
                        : '#F87171',
                    }}
                    numberOfLines={2}
                  >
                    {pushStatusText}
                  </Text>
                )}
              </View>
            </View>

            <Switch
              value={settings.notifications}
              onValueChange={async (val) => {
                updateSetting('notifications', val);
                if (val) {
                  setPushStatusText('A registar dispositivo...');
                  const res = await registerPushSubscription(user?.id || user?.memberNumber || null);
                  if (res?.ok && res?.saved) {
                    setPushStatusText('✅ Dispositivo registado para alertas Push!');
                  } else if (res?.reason === 'denied') {
                    setPushStatusText('⚠️ Permissão negada. Ativa nas definições do telemóvel.');
                  } else if (res?.reason === 'unsupported') {
                    setPushStatusText('⚠️ No iPhone, abre pelo ícone adicionado ao ecrã inicial.');
                  } else {
                    setPushStatusText(`⚠️ Falha no registo: ${res?.reason || 'erro desconhecido'}`);
                  }
                } else {
                  setPushStatusText('');
                  await unregisterPushSubscription();
                }
              }}
              trackColor={{
                false: isDark ? '#22332A' : '#E2E8F0',
                true: '#00874E',
              }}
              thumbColor={settings.notifications ? '#00E676' : '#94A3B8'}
              ios_backgroundColor={isDark ? '#22332A' : '#E2E8F0'}
            />
          </View>

          {/* NFC do Dispositivo */}
          <View
            style={[
              styles.settingCard,
              !isDark && styles.settingCardLight,
              settings.nfc && styles.settingCardActive,
            ]}
          >
            <View style={[styles.settingLeft, styles.settingLeftCentered]}>
              <View
                style={[
                  styles.settingIconBox,
                  styles.settingIconBoxCompact,
                  settings.nfc
                    ? [styles.settingIconBoxActive, !isDark && styles.settingIconBoxLightActive]
                    : [styles.settingIconBoxInactive, !isDark && styles.settingIconBoxLightInactive],
                ]}
              >
                <Nfc
                  size={18}
                  color={settings.nfc ? '#FFFFFF' : isDark ? '#7E9187' : '#4A5D53'}
                />
              </View>
              <View style={styles.settingTextCol}>
                <View style={[styles.settingTitleRow, styles.settingTitleRowCompact]}>
                  <Text style={[styles.settingTitle, !isDark && styles.textDark]}>
                    NFC do Dispositivo
                  </Text>
                  <View
                    style={[
                      styles.statusPill,
                      settings.nfc
                        ? styles.statusPillActive
                        : styles.statusPillInactive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusPillText,
                        settings.nfc
                          ? styles.statusPillTextActive
                          : styles.statusPillTextInactive,
                      ]}
                    >
                      {settings.nfc ? 'Ativo' : 'Desativado'}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            <Switch
              value={settings.nfc}
              onValueChange={(val) => updateSetting('nfc', val)}
              trackColor={{
                false: isDark ? '#22332A' : '#E2E8F0',
                true: '#00874E',
              }}
              thumbColor={settings.nfc ? '#00E676' : '#94A3B8'}
              ios_backgroundColor={isDark ? '#22332A' : '#E2E8F0'}
            />
          </View>

          {/* Acesso ao Som */}
          <View
            style={[
              styles.settingCard,
              !isDark && styles.settingCardLight,
              settings.sound && styles.settingCardActive,
            ]}
          >
            <View style={[styles.settingLeft, styles.settingLeftCentered]}>
              <View
                style={[
                  styles.settingIconBox,
                  styles.settingIconBoxCompact,
                  settings.sound
                    ? [styles.settingIconBoxActive, !isDark && styles.settingIconBoxLightActive]
                    : [styles.settingIconBoxInactive, !isDark && styles.settingIconBoxLightInactive],
                ]}
              >
                {settings.sound ? (
                  <Volume2 size={18} color="#FFFFFF" />
                ) : (
                  <VolumeX size={18} color={isDark ? '#7E9187' : '#4A5D53'} />
                )}
              </View>
              <View style={styles.settingTextCol}>
                <View style={[styles.settingTitleRow, styles.settingTitleRowCompact]}>
                  <Text style={[styles.settingTitle, !isDark && styles.textDark]}>
                    Acesso ao Som
                  </Text>
                  <View
                    style={[
                      styles.statusPill,
                      settings.sound
                        ? styles.statusPillActive
                        : styles.statusPillInactive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusPillText,
                        settings.sound
                          ? styles.statusPillTextActive
                          : styles.statusPillTextInactive,
                      ]}
                    >
                      {settings.sound ? 'Ligado' : 'Mudo'}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            <Switch
              value={settings.sound}
              onValueChange={(val) => updateSetting('sound', val)}
              trackColor={{
                false: isDark ? '#22332A' : '#E2E8F0',
                true: '#00874E',
              }}
              thumbColor={settings.sound ? '#00E676' : '#94A3B8'}
              ios_backgroundColor={isDark ? '#22332A' : '#E2E8F0'}
            />
          </View>

          {/* Banner de feedback salvo */}
          <View style={styles.feedbackContainer}>
            {hasSavedFeedback ? (
              <View style={styles.savedToast}>
                <CheckCircle2 size={13} color="#00E676" />
                <Text style={styles.savedToastText}>Preferência gravada com sucesso!</Text>
              </View>
            ) : (
              <View style={styles.persistenceInfoRow}>
                <ShieldCheck size={13} color="#8FA89B" />
                <Text style={styles.persistenceInfoText}>
                  Definições guardadas automaticamente no teu dispositivo.
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D1310',
    position: 'relative',
    overflow: 'hidden',
  },
  containerLight: {
    backgroundColor: '#F5F8F6',
  },
  backgroundContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 64,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    zIndex: 0,
  },
  backgroundImage: {
    width: '88%',
    maxWidth: 380,
    aspectRatio: 1,
    opacity: 0.52,
  },
  backgroundImageLight: {
    opacity: 0.44,
  },
  backgroundOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
  },
  backgroundOverlayLight: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
  },
  scrollView: {
    flex: 1,
    zIndex: 1,
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 106,
  },
  scrollContentSmall: {
    paddingTop: 10,
    paddingBottom: 96,
  },
  settingsSection: {
    marginBottom: 8,
  },
  sectionDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    marginVertical: 14,
    borderRadius: 1,
  },
  sectionDividerCompact: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    marginVertical: 8,
    borderRadius: 1,
  },
  sectionDividerLight: {
    backgroundColor: 'rgba(0, 135, 78, 0.14)',
  },
  settingsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#14201A',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.28)',
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 14,
    opacity: 0.9,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 14px rgba(0, 0, 0, 0.3)',
      },
    }),
  },
  settingsBtnLight: {
    backgroundColor: '#F5F8F6',
    borderColor: 'rgba(0, 135, 78, 0.25)',
    opacity: 0.9,
  },
  settingsBtnLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  settingsIconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    ...DARK_ICON_BOX,
  },
  settingsIconBoxLight: {
    ...LIGHT_ICON_BOX,
  },
  settingsTextWrap: {
    flex: 1,
  },
  settingsTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    flexWrap: 'wrap',
  },
  settingsBtnTitle: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '800',
  },
  alertsUnreadBadge: {
    backgroundColor: '#FF5252',
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 6,
  },
  alertsUnreadBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '900',
  },
  settingsBtnSubtitle: {
    color: '#C2D6CB',
    fontSize: 11.5,
    marginTop: 2,
  },
  preferencesList: {
    gap: 12,
  },
  settingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 20,
    backgroundColor: '#14201A',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    gap: 12,
    opacity: 0.9,
  },
  settingCardLight: {
    backgroundColor: '#F5F8F6',
    borderColor: 'rgba(0, 135, 78, 0.15)',
    opacity: 0.9,
  },
  settingCardActive: {
    borderColor: 'rgba(0, 230, 118, 0.25)',
  },
  themeSettingCard: {
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: 12,
  },
  themeOptionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  themeOptionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 11,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.09)',
  },
  themeOptionBtnLightBase: {
    backgroundColor: '#EDF3EF',
    borderColor: 'rgba(0, 135, 78, 0.16)',
  },
  themeOptionBtnSelected: {
    backgroundColor: '#00874E',
    borderColor: '#00E676',
  },
  themeOptionText: {
    color: '#8FA89B',
    fontSize: 12,
    fontWeight: '800',
  },
  themeOptionTextLightBase: {
    color: '#556A5E',
  },
  themeOptionTextSelected: {
    color: '#FFFFFF',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    flex: 1,
  },
  settingLeftCentered: {
    alignItems: 'center',
  },
  settingIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  settingIconBoxCompact: {
    marginTop: 0,
  },
  settingIconBoxActive: {
    ...DARK_ICON_BOX,
  },
  settingIconBoxLightActive: {
    ...LIGHT_ICON_BOX,
  },
  settingIconBoxInactive: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  settingIconBoxLightInactive: {
    backgroundColor: '#E2EBE6',
    borderWidth: 1,
    borderColor: 'rgba(0, 135, 78, 0.18)',
  },
  settingTextCol: {
    flex: 1,
  },
  settingTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
    marginBottom: 4,
  },
  settingTitleRowCompact: {
    marginBottom: 0,
  },
  settingTitle: {
    color: '#FFF',
    fontSize: 13.5,
    fontWeight: '800',
  },
  statusPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  statusPillActive: {
    backgroundColor: 'rgba(0, 230, 118, 0.15)',
  },
  statusPillInactive: {
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
  },
  statusPillText: {
    fontSize: 9.5,
    fontWeight: '800',
  },
  statusPillTextActive: {
    color: '#00E676',
  },
  statusPillTextInactive: {
    color: '#8FA89B',
  },
  feedbackContainer: {
    minHeight: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  savedToast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0, 230, 118, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.3)',
  },
  savedToastText: {
    color: '#00E676',
    fontSize: 11,
    fontWeight: '700',
  },
  persistenceInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  persistenceInfoText: {
    color: '#6B8577',
    fontSize: 11,
  },
  textDark: {
    color: '#0E1712',
  },
  textMutedDark: {
    color: '#556A5E',
  },
});

export default memo(SettingsScreen);
