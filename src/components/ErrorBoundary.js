import React, { Component } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { AlertTriangle, RotateCcw } from 'lucide-react-native';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    } else if (__DEV__) {
      console.error('[ErrorBoundary]', error, errorInfo);
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const { isDark = true, fallback } = this.props;
    if (fallback) {
      return typeof fallback === 'function'
        ? fallback({ error: this.state.error, reset: this.handleReset })
        : fallback;
    }

    const message =
      this.state.error?.message || 'Ocorreu um erro inesperado ao renderizar este ecrã.';

    return (
      <View style={[styles.container, !isDark && styles.containerLight]}>
        <View style={[styles.card, !isDark && styles.cardLight]}>
          <View style={[styles.iconWrap, !isDark && styles.iconWrapLight]}>
            <AlertTriangle size={28} color={isDark ? '#F59E0B' : '#B45309'} strokeWidth={2.2} />
          </View>

          <Text style={[styles.title, !isDark && styles.titleLight]}>
            Algo correu mal
          </Text>
          <Text style={[styles.subtitle, !isDark && styles.subtitleLight]}>
            A aplicação recuperou de uma falha inesperada para não ficar em branco.
          </Text>

          {__DEV__ && message ? (
            <View style={[styles.detailBox, !isDark && styles.detailBoxLight]}>
              <Text
                style={[styles.detailText, !isDark && styles.detailTextLight]}
                numberOfLines={4}
              >
                {message}
              </Text>
            </View>
          ) : null}

          <TouchableOpacity
            onPress={this.handleReset}
            activeOpacity={0.85}
            style={[styles.button, !isDark && styles.buttonLight]}
            accessibilityRole="button"
            accessibilityLabel="Tentar novamente"
          >
            <RotateCcw size={16} color={isDark ? '#060907' : '#FFFFFF'} strokeWidth={2.5} />
            <Text style={[styles.buttonText, !isDark && styles.buttonTextLight]}>
              Tentar novamente
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#060907',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  containerLight: {
    backgroundColor: '#F6F7F8',
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#0B110D',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    padding: 24,
    alignItems: 'center',
    gap: 12,
    ...Platform.select({
      web: {
        boxShadow: '0 16px 40px rgba(0, 0, 0, 0.45)',
      },
    }),
  },
  cardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(15, 23, 42, 0.1)',
    ...Platform.select({
      web: {
        boxShadow: '0 12px 32px rgba(15, 23, 42, 0.08)',
      },
    }),
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(245, 158, 11, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  iconWrapLight: {
    backgroundColor: 'rgba(217, 119, 6, 0.1)',
    borderColor: 'rgba(217, 119, 6, 0.25)',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
  },
  titleLight: {
    color: '#0F172A',
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.72)',
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
  },
  subtitleLight: {
    color: '#475569',
  },
  detailBox: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    padding: 10,
    marginTop: 2,
  },
  detailBoxLight: {
    backgroundColor: '#F1F5F9',
    borderColor: 'rgba(15, 23, 42, 0.08)',
  },
  detailText: {
    color: '#FCA5A5',
    fontSize: 11.5,
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
  },
  detailTextLight: {
    color: '#B91C1C',
  },
  button: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#00E676',
    borderRadius: 12,
    paddingHorizontal: 22,
    paddingVertical: 12,
    minWidth: 190,
  },
  buttonLight: {
    backgroundColor: '#008751',
  },
  buttonText: {
    color: '#060907',
    fontSize: 14,
    fontWeight: '800',
  },
  buttonTextLight: {
    color: '#FFFFFF',
  },
});
