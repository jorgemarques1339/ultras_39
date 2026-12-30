import React from 'react';
import Svg, { Path, Rect, Circle, Line } from 'react-native-svg';

export function RioAveTrophyIcon({ size = 22 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      {/* Alças laterais da taça */}
      <Path
        d="M19 16 H10 C8 16, 7 25, 13 29 C16 31, 19 30, 21 28"
        stroke="#008751"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="#E6F7EE"
      />
      <Path
        d="M45 16 H54 C56 16, 57 25, 51 29 C48 31, 45 30, 43 28"
        stroke="#008751"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="#E6F7EE"
      />
      {/* Copo principal branco e verde */}
      <Path
        d="M19 11 H45 V25 C45 33.5, 39.2 40, 32 40 C24.8 40, 19 33.5, 19 25 Z"
        fill="#FFFFFF"
        stroke="#008751"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Faixa verde Rio Ave no centro da taça */}
      <Path
        d="M27 12 H37 V25 C37 30.5, 35 35.5, 32 38.5 C29 35.5, 27 30.5, 27 25 Z"
        fill="#008751"
      />
      {/* Estrela dourada de campeão */}
      <Path
        d="M32 16.5 L33.9 20.4 L38.2 21 L35.1 24 L35.8 28.3 L32 26.2 L28.2 28.3 L28.9 24 L25.8 21 L30.1 20.4 Z"
        fill="#FACC15"
        stroke="#FFFFFF"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      {/* Haste e base do troféu */}
      <Rect x="29" y="40" width="6" height="8" fill="#FFFFFF" stroke="#008751" strokeWidth="2.4" />
      <Rect
        x="20"
        y="48"
        width="24"
        height="7"
        rx="2.5"
        fill="#008751"
        stroke="#005D35"
        strokeWidth="2.2"
      />
      <Rect x="24" y="50.5" width="16" height="2" rx="1" fill="#FFFFFF" />
    </Svg>
  );
}

export function RioAveGalleryIcon({ size = 22 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      {/* Corpo da câmara fotográfica */}
      <Path
        d="M10 21 C10 18.2, 12.2 16, 15 16 H22 L25.5 11 H38.5 L42 16 H49 C51.8 16, 54 18.2, 54 21 V47 C54 49.8, 51.8 52, 49 52 H15 C12.2 52, 10 49.8, 10 47 Z"
        fill="#FFFFFF"
        stroke="#008751"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Faixa superior verde Rio Ave */}
      <Path
        d="M11.5 21.5 C11.5 19.2, 13.3 17.5, 15.5 17.5 H48.5 C50.7 17.5, 52.5 19.2, 52.5 21.5 V25 H11.5 Z"
        fill="#008751"
      />
      {/* Lente principal */}
      <Circle cx="32" cy="36" r="11.5" fill="#008751" stroke="#005D35" strokeWidth="2.2" />
      <Circle cx="32" cy="36" r="7.5" fill="#FFFFFF" />
      <Circle cx="32" cy="36" r="4.5" fill="#00B368" />
      {/* Reflexo da lente */}
      <Circle cx="34.5" cy="33.5" r="1.7" fill="#FFFFFF" />
      {/* Flash dourado */}
      <Circle cx="46.5" cy="21.5" r="2.3" fill="#FACC15" />
    </Svg>
  );
}

export function RioAveMagazineIcon({ size = 22 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      {/* Página principal do jornal */}
      <Rect
        x="10"
        y="12"
        width="38"
        height="42"
        rx="4"
        fill="#FFFFFF"
        stroke="#008751"
        strokeWidth="2.6"
      />
      {/* Aba lateral dobrada */}
      <Path
        d="M48 20 H53 C54.7 20, 56 21.3, 56 23 V48 C56 51.3, 53.3 54, 50 54 H48 V20 Z"
        fill="#E6F7EE"
        stroke="#008751"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Cabeçalho verde do jornal */}
      <Rect x="14" y="16" width="30" height="7" rx="1.5" fill="#008751" />
      <Circle cx="18" cy="19.5" r="1.4" fill="#FACC15" />
      <Line x1="22" y1="19.5" x2="40" y2="19.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
      {/* Foto de destaque da notícia */}
      <Rect x="14" y="27" width="14" height="12" rx="2" fill="#00B368" stroke="#005D35" strokeWidth="1.6" />
      {/* Linhas de texto do jornal */}
      <Line x1="32" y1="28.5" x2="44" y2="28.5" stroke="#008751" strokeWidth="2.4" strokeLinecap="round" />
      <Line x1="32" y1="33.5" x2="44" y2="33.5" stroke="#008751" strokeWidth="2.4" strokeLinecap="round" />
      <Line x1="32" y1="38.5" x2="41" y2="38.5" stroke="#008751" strokeWidth="2.4" strokeLinecap="round" />
      <Line x1="14" y1="44" x2="44" y2="44" stroke="#008751" strokeWidth="2.4" strokeLinecap="round" />
      <Line x1="14" y1="49" x2="36" y2="49" stroke="#008751" strokeWidth="2.4" strokeLinecap="round" />
    </Svg>
  );
}

export function RioAveEventsIcon({ size = 22 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      {/* Cartão do calendário */}
      <Rect
        x="10"
        y="14"
        width="44"
        height="40"
        rx="8"
        fill="#FFFFFF"
        stroke="#008751"
        strokeWidth="2.6"
      />
      {/* Cabeçalho verde Rio Ave */}
      <Path
        d="M11 22 C11 18.1, 14.1 15, 18 15 H46 C49.9 15, 53 18.1, 53 22 V26 H11 Z"
        fill="#008751"
      />
      {/* Argolas superiores */}
      <Rect x="20" y="9" width="5" height="10" rx="2.5" fill="#FFFFFF" stroke="#008751" strokeWidth="2.2" />
      <Rect x="39" y="9" width="5" height="10" rx="2.5" fill="#FFFFFF" stroke="#008751" strokeWidth="2.2" />
      {/* Grelha de dias + destaque dourado do evento */}
      <Rect x="17" y="31" width="7" height="6" rx="1.8" fill="#D1F2E0" stroke="#008751" strokeWidth="1.4" />
      <Rect x="28.5" y="31" width="7" height="6" rx="1.8" fill="#008751" />
      <Rect x="40" y="31" width="7" height="6" rx="1.8" fill="#D1F2E0" stroke="#008751" strokeWidth="1.4" />
      <Rect x="17" y="41" width="7" height="6" rx="1.8" fill="#D1F2E0" stroke="#008751" strokeWidth="1.4" />
      <Rect x="28.5" y="41" width="7" height="6" rx="1.8" fill="#FACC15" stroke="#008751" strokeWidth="1.4" />
      <Rect x="40" y="41" width="7" height="6" rx="1.8" fill="#D1F2E0" stroke="#008751" strokeWidth="1.4" />
    </Svg>
  );
}

export function RioAveSquadIcon({ size = 28 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      {/* Camisola listada verde e branca do Rio Ave */}
      <Path
        d="M22 12 L10 18 L14 29 L20 27 V52 H44 V27 L50 29 L54 18 L42 12 C40 16, 24 16, 22 12 Z"
        fill="#FFFFFF"
        stroke="#008751"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Listas verticais verdes Rio Ave */}
      <Rect x="23" y="15.5" width="5.5" height="35" fill="#008751" />
      <Rect x="35.5" y="15.5" width="5.5" height="35" fill="#008751" />
      {/* Mangas verdes */}
      <Path d="M12.5 18 L18.5 15 L20 25.5 L15 27.5 Z" fill="#008751" />
      <Path d="M51.5 18 L45.5 15 L44 25.5 L49 27.5 Z" fill="#008751" />
      {/* Gola verde escura */}
      <Path
        d="M22 12 C24.5 17.5, 39.5 17.5, 42 12"
        stroke="#005D35"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Escudo dourado no peito */}
      <Circle cx="37.5" cy="25.5" r="4" fill="#FACC15" stroke="#005D35" strokeWidth="1.6" />
    </Svg>
  );
}

/* ============================================================================
 * ÍCONES GLASSMORPHISM MINIMALISTAS (TRAÇO FINO BRANCO + DETALHES EM VERDE)
 * ============================================================================ */

export function GlassEventsIcon({ size = 24, isDark = true }) {
  const stroke = isDark ? '#FFFFFF' : '#0E1712';
  const accent = '#10B981';
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="3" y="4.5" width="18" height="16.5" rx="3" stroke={stroke} strokeWidth="1.7" />
      <Line x1="3" y1="9.5" x2="21" y2="9.5" stroke={stroke} strokeWidth="1.6" />
      <Line x1="8" y1="2.5" x2="8" y2="6" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" />
      <Line x1="16" y1="2.5" x2="16" y2="6" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" />
      <Rect x="7" y="12.5" width="2.5" height="2.5" rx="0.6" fill={accent} />
      <Rect x="11" y="12.5" width="2.5" height="2.5" rx="0.6" fill={stroke} opacity="0.6" />
      <Rect x="15" y="12.5" width="2.5" height="2.5" rx="0.6" fill={stroke} opacity="0.6" />
      <Rect x="7" y="16.2" width="2.5" height="2.5" rx="0.6" fill={stroke} opacity="0.6" />
      <Rect x="11" y="16.2" width="2.5" height="2.5" rx="0.6" fill={accent} />
    </Svg>
  );
}

export function GlassTrophyIcon({ size = 24, isDark = true }) {
  const stroke = isDark ? '#FFFFFF' : '#0E1712';
  const accent = '#10B981';
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M7 4H17V10.5C17 13.3 14.8 15.5 12 15.5C9.2 15.5 7 13.3 7 10.5V4Z"
        stroke={stroke}
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <Path
        d="M7 6H4.5C3.7 6 3 6.7 3 7.5V8.5C3 10.2 4.3 11.5 6 11.5H7"
        stroke={stroke}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <Path
        d="M17 6H19.5C20.3 6 21 6.7 21 7.5V8.5C21 10.2 19.7 11.5 18 11.5H17"
        stroke={stroke}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <Line x1="12" y1="15.5" x2="12" y2="19.5" stroke={stroke} strokeWidth="1.7" />
      <Path d="M8.5 19.5H15.5" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
      <Path
        d="M12 7.2L12.75 8.7L14.4 8.95L13.2 10.1L13.48 11.75L12 10.97L10.52 11.75L10.8 10.1L9.6 8.95L11.25 8.7L12 7.2Z"
        fill={accent}
      />
    </Svg>
  );
}

export function GlassMagazineIcon({ size = 24, isDark = true }) {
  const stroke = isDark ? '#FFFFFF' : '#0E1712';
  const accent = '#10B981';
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="3.5" y="4" width="14" height="16" rx="2" stroke={stroke} strokeWidth="1.7" />
      <Path d="M17.5 8H19.5C20.3 8 21 8.7 21 9.5V18C21 19.1 20.1 20 19 20H17.5" stroke={stroke} strokeWidth="1.6" />
      <Rect x="6.5" y="7" width="8" height="2.4" rx="0.8" fill={accent} />
      <Line x1="6.5" y1="12" x2="14.5" y2="12" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
      <Line x1="6.5" y1="15" x2="14.5" y2="15" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
      <Line x1="6.5" y1="17.8" x2="11.5" y2="17.8" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
    </Svg>
  );
}

export function GlassChantsIcon({ size = 24, isDark = true }) {
  const stroke = isDark ? '#FFFFFF' : '#0E1712';
  const accent = '#10B981';
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 11.5L14.5 6.5V17.5L4 12.5V11.5Z"
        stroke={stroke}
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <Path
        d="M7 14L8.2 18.5H10.5L9.5 15"
        stroke={stroke}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M17.5 9.2C18.5 10.2 19 11.1 19 12C19 12.9 18.5 13.8 17.5 14.8"
        stroke={accent}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <Path
        d="M19.8 7.2C21.2 8.7 21.8 10.3 21.8 12C21.8 13.7 21.2 15.3 19.8 16.8"
        stroke={accent}
        strokeWidth="1.7"
        strokeLinecap="round"
        opacity="0.7"
      />
    </Svg>
  );
}

export function RioAveStatsIcon({ size = 28 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      {/* Cartão base */}
      <Rect
        x="10"
        y="12"
        width="44"
        height="40"
        rx="8"
        fill="#FFFFFF"
        stroke="#008751"
        strokeWidth="2.6"
      />
      {/* Faixa superior verde */}
      <Path
        d="M11 20 C11 16.1, 14.1 13, 18 13 H46 C49.9 13, 53 16.1, 53 20 V22 H11 Z"
        fill="#008751"
      />
      {/* Barras de estatística */}
      <Rect x="17" y="34" width="7" height="12" rx="2" fill="#D1F2E0" stroke="#008751" strokeWidth="1.6" />
      <Rect x="28.5" y="28" width="7" height="18" rx="2" fill="#00B368" stroke="#008751" strokeWidth="1.6" />
      <Rect x="40" y="24" width="7" height="22" rx="2" fill="#008751" stroke="#005D35" strokeWidth="1.6" />
      {/* Linha de tendência e destaque dourado */}
      <Path
        d="M18 30 L31 24 L43.5 19.5"
        stroke="#005D35"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="43.5" cy="19.5" r="3" fill="#FACC15" stroke="#005D35" strokeWidth="1.4" />
    </Svg>
  );
}

export function RioAveStaffIcon({ size = 28 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      {/* Prancheta tática */}
      <Rect
        x="12"
        y="13"
        width="40"
        height="42"
        rx="7"
        fill="#FFFFFF"
        stroke="#008751"
        strokeWidth="2.6"
      />
      {/* Clipe superior */}
      <Rect x="23" y="8" width="18" height="8" rx="3" fill="#008751" stroke="#005D35" strokeWidth="2" />
      <Circle cx="32" cy="12" r="1.8" fill="#FACC15" />
      {/* Campo tático verde dentro da prancheta */}
      <Rect x="17" y="20" width="30" height="29" rx="4" fill="#E6F7EE" stroke="#008751" strokeWidth="1.8" />
      <Line x1="17" y1="34.5" x2="47" y2="34.5" stroke="#008751" strokeWidth="1.5" />
      <Circle cx="32" cy="34.5" r="4.5" stroke="#008751" strokeWidth="1.5" fill="none" />
      {/* Símbolos táticos X e O + seta */}
      <Circle cx="24" cy="27" r="2.6" fill="#008751" />
      <Circle cx="40" cy="41.5" r="2.6" fill="#FACC15" stroke="#005D35" strokeWidth="1.3" />
      <Path
        d="M26 28.5 C31 31, 34 35, 37.5 39"
        stroke="#005D35"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeDasharray="2.5 2.5"
      />
    </Svg>
  );
}

export function AppleLogoIcon({ size = 12, color = '#FFFFFF' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z"
        fill={color}
      />
    </Svg>
  );
}
