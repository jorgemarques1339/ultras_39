import React, { useState, memo } from 'react';
import { View, Text, Image } from 'react-native';
import Svg, { Path, Rect, Defs, ClipPath, G } from 'react-native-svg';
import styles from './plantelStyles';

export const STADIUM_IMAGE_URL =
  'https://cdn-img.staticzz.com/img/estadios/201/347201_estadio_do_rio_ave_futebol_clube_arcos_.jpg.jpg';

export function RioAveJerseyIcon({ size = 28 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <Defs>
        <ClipPath id="rioAveJerseyClip">
          <Path d="M18 9 L26 5 C28.5 9, 35.5 9, 38 5 L46 9 L58 19 L51 28 L45 24 L45 57 L19 57 L19 24 L13 28 L6 19 Z" />
        </ClipPath>
      </Defs>
      <G clipPath="url(#rioAveJerseyClip)">
        <Rect x="0" y="0" width="64" height="64" fill="#FFFFFF" />
        <Rect x="20" y="0" width="7" height="64" fill="#008751" />
        <Rect x="37" y="0" width="7" height="64" fill="#008751" />
        <Rect x="4" y="16" width="12" height="14" fill="#008751" />
        <Rect x="48" y="16" width="12" height="14" fill="#008751" />
      </G>
      <Path
        d="M18 9 L26 5 C28.5 9, 35.5 9, 38 5 L46 9 L58 19 L51 28 L45 24 L45 57 L19 57 L19 24 L13 28 L6 19 Z"
        stroke="#008751"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <Path
        d="M25.5 5.5 C28.5 10.5, 35.5 10.5, 38.5 5.5"
        stroke="#008751"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </Svg>
  );
}

export const PlayerAvatar = memo(function PlayerAvatar({ name, photo, number, isDark }) {
  const [imgFailed, setImgFailed] = useState(false);

  const initials = (name || 'RA')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  return (
    <View style={styles.avatarContainer}>
      <View style={[styles.avatarCircle, !isDark && styles.avatarCircleLight]}>
        {photo && !imgFailed ? (
          <Image
            source={{ uri: photo }}
            style={styles.avatarImage}
            resizeMode="cover"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <Text style={[styles.avatarInitials, !isDark && styles.avatarInitialsLight]}>
            {initials || 'RA'}
          </Text>
        )}
      </View>
      {number !== null && number !== undefined && (
        <View style={[styles.jerseyMiniBadge, !isDark && styles.jerseyMiniBadgeLight]}>
          <Text style={styles.jerseyMiniText}>{number}</Text>
        </View>
      )}
    </View>
  );
});

export const POS_FILTERS = [
  { id: 'all', label: 'Todos' },
  { id: 'Guarda-Redes', label: 'GR' },
  { id: 'Defesas', label: 'DEF' },
  { id: 'Médios', label: 'MED' },
  { id: 'Avançados', label: 'AVA' },
];
