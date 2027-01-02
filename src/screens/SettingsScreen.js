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
  Smartphone,
} from 'lucide-react-native';
import { COLORS, DARK_ICON_BOX, LIGHT_ICON_BOX, RETRO_FONTS, RETRO_UI } from '../theme/colors';
import { useAppTheme } from '../context/ThemeContext';
import { useAppSettings } from '../context/AppSettingsContext';
import { useAuth } from '../context/AuthContext';
import {
  registerPushSubscription,
  unregisterPushSubscription,
  checkPushSubscriptionStatus,
} from '../services/pushService';
import SquashToggle from '../components/SquashToggle';
import LiquidGlassSurface from '../components/LiquidGlassSurface';
import StaggerItem from '../components/StaggerItem';
import ElasticScrollView from '../components/ElasticScrollView';

function SettingsScreen({
  isDark: isDarkProp,
  onOpenNotifications,
  unreadCount = 0,
  onScroll,
}) {
  const { height } = useWindowDimensions();
  const isSmallScreen = height < 740;
  const { isDark: contextIsDark, themeMode, setThemeMode } = useAppTheme();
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

  const handleSelectTheme = (targetMode, event) => {
    if (themeMode !== targetMode) {
      const pageX = event?.nativeEvent?.pageX;
      const pageY = event?.nativeEvent?.pageY;
      setThemeMode(
        targetMode,
        typeof pageX === 'number' && typeof pageY === 'number'
          ? { x: pageX, y: pageY }
          : undefined
      );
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

      <ElasticScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          isSmallScreen && styles.scrollContentSmall,
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        removeClippedSubviews={Platform.OS === 'android'}
        onScroll={onScroll}
        scrollEventThrottle={16}
        bounces
        overScrollMode="always"
      >
        {/* PREFERÊNCIAS DA APP (INLINE) */}
        <View style={styles.preferencesList}>
          {/* Tema da Aplicação (Sistema / Branco / Escuro) */}
          <StaggerItem index={0}>
          <LiquidGlassSurface
            isDark={isDark}
            variant="card"
            borderRadius={16}
            tintColor={isDark ? '#0B110D' : undefined}
            hideTopHighlight
            style={[styles.settingCard, styles.themeSettingCard]}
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
                {themeMode === 'system' ? (
                  <Smartphone size={18} color={isDark ? '#031008' : '#FFFFFF'} strokeWidth={2.3} />
                ) : isDark ? (
                  <Moon size={18} color="#031008" strokeWidth={2.4} />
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
                      {themeMode === 'system' ? 'Sistema' : isDark ? 'Preto' : 'Branco'}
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
                  themeMode === 'system' && styles.themeOptionBtnSelected,
                ]}
                onPress={(e) => handleSelectTheme('system', e)}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityState={{ selected: themeMode === 'system' }}
                accessibilityLabel="Usar tema do sistema"
              >
                <Smartphone
                  size={13}
                  color={themeMode === 'system' ? '#031008' : isDark ? '#B8C8BF' : '#556A5E'}
                  strokeWidth={2.3}
                />
                <Text
                  style={[
                    styles.themeOptionText,
                    !isDark && styles.themeOptionTextLightBase,
                    themeMode === 'system' && styles.themeOptionTextSelected,
                  ]}
                  numberOfLines={1}
                >
                  Sistema
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.themeOptionBtn,
                  !isDark && styles.themeOptionBtnLightBase,
                  themeMode === 'light' && styles.themeOptionBtnSelected,
                ]}
                onPress={(e) => handleSelectTheme('light', e)}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityState={{ selected: themeMode === 'light' }}
                accessibilityLabel="Usar tema branco"
              >
                <Sun
                  size={13}
                  color={themeMode === 'light' ? '#031008' : isDark ? '#B8C8BF' : '#556A5E'}
                  strokeWidth={2.3}
                />
                <Text
                  style={[
                    styles.themeOptionText,
                    !isDark && styles.themeOptionTextLightBase,
                    themeMode === 'light' && styles.themeOptionTextSelected,
                  ]}
                  numberOfLines={1}
                >
                  Branco
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.themeOptionBtn,
                  !isDark && styles.themeOptionBtnLightBase,
                  themeMode === 'black' && styles.themeOptionBtnSelected,
                ]}
                onPress={(e) => handleSelectTheme('black', e)}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityState={{ selected: themeMode === 'black' }}
                accessibilityLabel="Usar tema escuro"
              >
                <Moon
                  size={13}
                  color={themeMode === 'black' ? '#031008' : isDark ? '#B8C8BF' : '#556A5E'}
                  strokeWidth={2.3}
                />
                <Text
                  style={[
                    styles.themeOptionText,
                    !isDark && styles.themeOptionTextLightBase,
                    themeMode === 'black' && styles.themeOptionTextSelected,
                  ]}
                  numberOfLines={1}
                >
                  Escuro
                </Text>
              </TouchableOpacity>
            </View>
          </LiquidGlassSurface>
          </StaggerItem>

          {/* SEPARAÇÃO VISUAL */}
          <View style={[styles.sectionDividerCompact, !isDark && styles.sectionDividerLight]} />

          {/* Notificações da App */}
          <StaggerItem index={1}>
          <LiquidGlassSurface
            isDark={isDark}
            variant="card"
            borderRadius={16}
            tintColor={isDark ? '#0B110D' : undefined}
            hideTopHighlight
            style={styles.settingCard}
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
                  <Bell size={18} color={isDark ? '#031008' : '#FFFFFF'} strokeWidth={2.4} />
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

            <SquashToggle
              value={settings.notifications}
              isDark={isDark}
              accessibilityLabel="Ativar ou desativar notificações"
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
            />
          </LiquidGlassSurface>
          </StaggerItem>

          {/* NFC do Dispositivo */}
          <StaggerItem index={2}>
          <LiquidGlassSurface
            isDark={isDark}
            variant="card"
            borderRadius={16}
            tintColor={isDark ? '#0B110D' : undefined}
            hideTopHighlight
            style={styles.settingCard}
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
                  color={settings.nfc ? (isDark ? '#031008' : '#FFFFFF') : isDark ? '#7E9187' : '#4A5D53'}
                  strokeWidth={settings.nfc ? 2.4 : 2}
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

            <SquashToggle
              value={settings.nfc}
              isDark={isDark}
              accessibilityLabel="Ativar ou desativar NFC"
              onValueChange={(val) => updateSetting('nfc', val)}
            />
          </LiquidGlassSurface>
          </StaggerItem>

          {/* Acesso ao Som */}
          <StaggerItem index={3}>
          <LiquidGlassSurface
            isDark={isDark}
            variant="card"
            borderRadius={16}
            tintColor={isDark ? '#0B110D' : undefined}
            hideTopHighlight
            style={styles.settingCard}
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
                  <Volume2 size={18} color={isDark ? '#031008' : '#FFFFFF'} strokeWidth={2.4} />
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

            <SquashToggle
              value={settings.sound}
              isDark={isDark}
              accessibilityLabel="Ativar ou desativar som"
              onValueChange={(val) => updateSetting('sound', val)}
            />
          </LiquidGlassSurface>
          </StaggerItem>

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
      </ElasticScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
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
    bottom: 0,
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
    backgroundColor: 'rgba(14, 20, 18, 0.68)',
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
    paddingTop: 42,
    paddingBottom: 106,
  },
  scrollContentSmall: {
    paddingTop: 34,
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
    marginVertical: 24,
    borderRadius: 1,
  },
  sectionDividerLight: {
    backgroundColor: 'rgba(0, 135, 78, 0.14)',
  },
  settingsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 14,
    ...RETRO_UI.cardDark,
  },
  settingsBtnLight: {
    ...RETRO_UI.cardLight,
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
    borderRadius: 4,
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
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 16,
    fontWeight: '400',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  alertsUnreadBadge: {
    backgroundColor: '#FF5252',
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 2,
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
    gap: 14,
  },
  settingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    gap: 12,
  },
  settingCardLight: {
    ...RETRO_UI.cardLight,
  },
  settingCardActive: {
    borderColor: 'rgba(16, 185, 129, 0.5)',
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
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    paddingHorizontal: 12,
    ...RETRO_UI.btnGhost,
  },
  themeOptionBtnLightBase: {
    backgroundColor: '#EDF3EF',
    borderColor: 'rgba(0, 135, 81, 0.28)',
  },
  themeOptionBtnSelected: {
    ...RETRO_UI.btnPrimary,
  },
  themeOptionText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#B8C8BF',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  themeOptionTextLightBase: {
    color: '#556A5E',
  },
  themeOptionTextSelected: {
    color: '#031008',
    fontWeight: '900',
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
    borderRadius: 4,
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
    fontFamily: RETRO_FONTS.display,
    color: '#F2EFE6',
    fontSize: 16,
    fontWeight: '400',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  statusPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 2,
    borderWidth: 1,
  },
  statusPillActive: {
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    borderColor: 'rgba(0, 230, 118, 0.42)',
  },
  statusPillInactive: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderColor: 'rgba(242, 239, 230, 0.16)',
  },
  statusPillText: {
    fontFamily: RETRO_FONTS.mono,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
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
    backgroundColor: 'rgba(0, 230, 118, 0.14)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 2,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 230, 118, 0.45)',
  },
  savedToastText: {
    fontFamily: RETRO_FONTS.mono,
    color: '#00E676',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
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
