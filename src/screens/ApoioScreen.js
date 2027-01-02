import React, { useState, useEffect, useRef, useCallback, useMemo, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  Linking,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { RefreshCw, ExternalLink, WifiOff } from 'lucide-react-native';
import { COLORS, RETRO_FONTS } from '../theme/colors';
import SkeletonLoader from '../components/SkeletonLoader';
import LiquidGlassSurface from '../components/LiquidGlassSurface';

const TYPEBOT_BASE_URL = 'https://typebot.co/faq-13ru6o5';

const NativeWebView =
  Platform.OS !== 'web' ? require('react-native-webview').WebView : null;

function buildNativeThemeScript(isDark) {
  return `
    (function() {
      try {
        var id = 'g39-adaptive-theme';
        var existing = document.getElementById(id);
        if (!existing) {
          existing = document.createElement('style');
          existing.id = id;
          document.head.appendChild(existing);
        }
        var base = 'html, body { background: transparent !important; background-color: transparent !important; overscroll-behavior-y: none; -webkit-tap-highlight-color: transparent; } body { padding-bottom: 84px !important; } ::-webkit-scrollbar { display: none; } #lite-badge, a[href*="typebot.io"], [id*="badge"] { display: none !important; visibility: hidden !important; opacity: 0 !important; height: 0 !important; }';
        existing.innerHTML = base + ' html, img, video { filter: none !important; } .typebot-container, [data-testid="typebot-container"] { background: transparent !important; background-image: none !important; }';
      } catch (e) {}
    })();
    true;
  `;
}

function ApoioScreen({ user, isDark = true, isActive = false }) {
  const [hasActivated, setHasActivated] = useState(isActive);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const webViewRef = useRef(null);

  // Construir URL do Typebot (passando o nome do sócio se disponível)
  const botUrl = useMemo(() => {
    if (user?.name) {
      return `${TYPEBOT_BASE_URL}?nome=${encodeURIComponent(user.name)}`;
    }
    return TYPEBOT_BASE_URL;
  }, [user?.name]);

  useEffect(() => {
    if (isActive && !hasActivated) {
      setHasActivated(true);
    }
  }, [isActive, hasActivated]);

  // Fallback de segurança para nunca deixar o ecrã de carregamento preso
  useEffect(() => {
    if (!hasActivated || !isLoading) return;
    const safetyTimer = setTimeout(() => {
      setIsLoading(false);
    }, 2500);
    return () => clearTimeout(safetyTimer);
  }, [hasActivated, isLoading, reloadKey]);

  // Atualizar o tema dinamicamente na WebView nativa quando o utilizador alterna Black/Light
  useEffect(() => {
    if (Platform.OS !== 'web' && webViewRef.current && hasActivated && !isLoading) {
      webViewRef.current.injectJavaScript(buildNativeThemeScript(isDark));
    }
  }, [isDark, hasActivated, isLoading]);

  const handleLoadFinished = useCallback(() => {
    setIsLoading(false);
    if (Platform.OS !== 'web' && webViewRef.current) {
      webViewRef.current.injectJavaScript(buildNativeThemeScript(isDark));
    }
  }, [isDark]);

  const handleReload = useCallback(() => {
    setHasError(false);
    setIsLoading(true);
    if (Platform.OS !== 'web' && webViewRef.current) {
      webViewRef.current.reload();
    } else {
      setReloadKey((k) => k + 1);
    }
  }, []);

  const handleOpenExternal = useCallback(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.open(botUrl, '_blank', 'noopener,noreferrer');
    } else {
      Linking.openURL(botUrl).catch(() => {});
    }
  }, [botUrl]);

  return (
    <View style={[styles.container, !isDark && styles.containerLight]}>
      {/* LOGÓTIPO DE FUNDO DA CLAQUE (GRUPO 39) IGUAL À PÁGINA INICIAL */}
      <View style={styles.backgroundContainer} pointerEvents="none">
        <Image
          source={require('../../assets/logo_39.png')}
          style={[styles.backgroundImage, !isDark && styles.backgroundImageLight]}
          resizeMode="contain"
        />
      </View>

      {/* Área Edge-to-Edge Imersiva em Full Screen (igual à secção Loja) */}
      <View style={styles.webViewWrapper}>
        {hasError ? (
          <LiquidGlassSurface
            isDark={isDark}
            variant="card"
            borderRadius={22}
            style={styles.errorState}
          >
            <View style={styles.errorIconBox}>
              <WifiOff size={28} color={COLORS.primaryLight} />
            </View>
            <Text style={[styles.errorTitle, !isDark && styles.textDark]}>
              Não foi possível carregar o Apoio
            </Text>
            <Text style={[styles.errorDesc, !isDark && styles.textMutedDark]}>
              Verifica a tua ligação à internet ou abre o assistente diretamente no navegador.
            </Text>
            <View style={styles.errorActions}>
              <TouchableOpacity
                style={styles.retryBtn}
                onPress={handleReload}
                activeOpacity={0.85}
              >
                <RefreshCw size={15} color="#FFF" />
                <Text style={styles.retryBtnText}>Tentar Novamente</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.externalBtn, !isDark && styles.externalBtnLight]}
                onPress={handleOpenExternal}
                activeOpacity={0.8}
              >
                <ExternalLink size={15} color={isDark ? COLORS.primaryLight : '#00874E'} />
                <Text style={[styles.externalBtnText, !isDark && { color: '#00874E' }]}>
                  Abrir no Browser
                </Text>
              </TouchableOpacity>
            </View>
          </LiquidGlassSurface>
        ) : hasActivated ? (
          Platform.OS === 'web' ? (
            <iframe
              key={reloadKey}
              src={botUrl}
              title="Apoio ao Adepto · Grupo 39"
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                // Altura total + 52px para empurrar o selo "Made with Typebot" para fora da área visível
                height: 'calc(100% + 52px)',
                border: 'none',
                display: 'block',
                backgroundColor: 'transparent',
              }}
              allow="microphone; clipboard-write"
              onLoad={handleLoadFinished}
              onError={() => {
                setIsLoading(false);
                setHasError(true);
              }}
            />
          ) : (
            NativeWebView && (
              <NativeWebView
                ref={webViewRef}
                source={{ uri: botUrl }}
                style={[styles.nativeWebView, !isDark && styles.nativeWebViewLight]}
                javaScriptEnabled
                domStorageEnabled
                injectedJavaScript={buildNativeThemeScript(isDark)}
                showsVerticalScrollIndicator={false}
                showsHorizontalScrollIndicator={false}
                bounces={false}
                overScrollMode="never"
                allowsInlineMediaPlayback
                keyboardDisplayRequiresUserAction={false}
                startInLoadingState={false}
                onLoadStart={() => {
                  setIsLoading(true);
                  setHasError(false);
                }}
                onLoadEnd={handleLoadFinished}
                onError={() => {
                  setIsLoading(false);
                  setHasError(true);
                }}
              />
            )
          )
        ) : null}

        {/* Degradê inferior subtil para fundir o ecrã com a barra de navegação flutuante (igual à Loja) */}
        {!hasError && (
          <LinearGradient
            colors={
              isDark
                ? ['rgba(13, 13, 13, 0)', 'rgba(13, 13, 13, 0.78)', 'rgba(13, 13, 13, 0.98)']
                : ['rgba(255, 255, 255, 0)', 'rgba(255, 255, 255, 0.78)', 'rgba(255, 255, 255, 0.98)']
            }
            style={styles.bottomNavFade}
            pointerEvents="none"
          />
        )}

        {/* Botão flutuante discreto para reiniciar a conversa */}
        {!hasError && !isLoading && hasActivated && (
          <TouchableOpacity
            style={[styles.restartFab, !isDark && styles.restartFabLight]}
            onPress={handleReload}
            activeOpacity={0.8}
            accessibilityLabel="Reiniciar conversa de apoio"
          >
            <RefreshCw size={13} color={isDark ? '#00E676' : '#00874E'} />
          </TouchableOpacity>
        )}

        {/* Ecrã de carregamento com logótipo Grupo 39 */}
        {isLoading && !hasError && hasActivated && (
          <View
            style={[styles.loadingOverlay, !isDark && styles.loadingOverlayLight]}
            pointerEvents="none"
          >
            <View style={[styles.loaderLogoCircle, !isDark && styles.loaderLogoCircleLight]}>
              <Image
                source={require('../../assets/logo_39.png')}
                style={styles.loaderLogo}
                resizeMode="contain"
              />
            </View>
            <SkeletonLoader isDark={isDark} variant="chat" />
            <Text style={[styles.loadingText, !isDark && styles.textMutedDark]} maxFontSizeMultiplier={1.3}>
              A ligar ao Apoio Grupo 39...
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#060907',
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
  webViewWrapper: {
    flex: 1,
    width: '100%',
    height: '100%',
    position: 'relative',
    overflow: 'hidden',
    zIndex: 1,
  },
  nativeWebView: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  nativeWebViewLight: {
    backgroundColor: 'transparent',
  },
  bottomNavFade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 86,
    zIndex: 5,
  },
  restartFab: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(12, 20, 16, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 8,
    ...Platform.select({
      web: {
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        cursor: 'pointer',
      },
    }),
  },
  restartFabLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderColor: 'rgba(0, 135, 78, 0.28)',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#060907',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    zIndex: 10,
  },
  loadingOverlayLight: {
    backgroundColor: '#FFFFFF',
  },
  loaderLogoCircle: {
    width: 68,
    height: 68,
    borderRadius: 6,
    backgroundColor: '#0B110D',
    borderWidth: 2,
    borderColor: 'rgba(0, 230, 118, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loaderLogoCircleLight: {
    backgroundColor: 'rgba(0, 135, 81, 0.08)',
    borderColor: '#008751',
  },
  loaderLogo: {
    width: 48,
    height: 48,
  },
  loadingText: {
    fontFamily: RETRO_FONTS.mono,
    fontSize: 11.5,
    fontWeight: '700',
    color: '#B8C8BF',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  errorState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingBottom: 80,
    backgroundColor: '#0D1310',
  },
  errorStateLight: {
    backgroundColor: '#FFFFFF',
  },
  errorIconBox: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: 'rgba(0, 179, 104, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(0, 179, 104, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 6,
  },
  errorDesc: {
    fontSize: 13,
    color: '#A0B4AA',
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 20,
  },
  errorActions: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 12,
  },
  retryBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  externalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: 'rgba(0, 179, 104, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(0, 179, 104, 0.35)',
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 12,
  },
  externalBtnLight: {
    backgroundColor: 'rgba(0, 135, 78, 0.08)',
    borderColor: 'rgba(0, 135, 78, 0.3)',
  },
  externalBtnText: {
    color: COLORS.primaryLight,
    fontSize: 13,
    fontWeight: '700',
  },
  textDark: {
    color: '#14201A',
  },
  textMutedDark: {
    color: '#5A6E63',
  },
});

export default memo(ApoioScreen);
