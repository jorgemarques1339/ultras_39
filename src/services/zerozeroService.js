// Serviço de dados Equipa Rio-Ave (ZeroZero.pt + Estatísticas Liga Portugal Betclic)
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../config/supabase';
import {
  fetchRioAveRoster,
  fetchLigaStandings,
  OFFICIAL_PLAYER_PHOTOS,
} from './matchesService';

export const ZEROZERO_TEAM_URL = 'https://www.zerozero.pt/equipa/rio-ave/31';

export const STAFF_PHOTOS = {
  'vasco seabra': 'https://cdn-img.staticzz.com/img/treinadores/841/15841_pri__20260808161906_vasco_seabra.png',
  'augusto gama': 'https://cdn-img.staticzz.com/img/treinadores/756/2756_pri__20251217201821_augusto_gama.jpg',
  'claudio botelho': 'https://cdn-img.staticzz.com/img/treinadores/772/32772_pri__20260808150745_claudio_botelho.png',
  'nuno diogo': 'https://cdn-img.staticzz.com/img/treinadores/824/38824_pri__20260808160042_nuno_diogo.png',
  'miguel matos': 'https://cdn-img.staticzz.com/img/treinadores/748/5748_pri__20260808155833_miguel_matos.png',
  'bruno pereira': 'https://cdn-img.staticzz.com/img/treinadores/526/25526_pri__20260808150141_bruno_pereira.png',
  'joao cancela': 'https://cdn-img.staticzz.com/img/treinadores/989/63989_pri__20260808154921_joao_cancela.png',
};

export function getStaffPhoto(name) {
  const key = String(name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
  return STAFF_PHOTOS[key] || null;
}

// Snapshot verificado de https://www.zerozero.pt/equipa/rio-ave/31 (Época 2026/27)
// Usado como fallback instantâneo caso a Edge Function ainda não esteja publicada ou sem rede.
export const ZEROZERO_FALLBACK = {
  equipaTecnica: [
    { name: 'Vasco Seabra', role: 'Treinador Principal', age: '43 anos', nat: 'Portugal', photo: STAFF_PHOTOS['vasco seabra'] },
    { name: 'Augusto Gama', role: 'Treinador-Adjunto', nat: 'Portugal', photo: STAFF_PHOTOS['augusto gama'] },
    { name: 'Cláudio Botelho', role: 'Treinador-Adjunto', nat: 'Portugal', photo: STAFF_PHOTOS['claudio botelho'] },
    { name: 'Nuno Diogo', role: 'Treinador-Adjunto', nat: 'Portugal', photo: STAFF_PHOTOS['nuno diogo'] },
    { name: 'Miguel Matos', role: 'Treinador de Guarda-Redes', nat: 'Portugal', photo: STAFF_PHOTOS['miguel matos'] },
    { name: 'Bruno Pereira', role: 'Preparador Físico', nat: 'Portugal', photo: STAFF_PHOTOS['bruno pereira'] },
    { name: 'João Cancela', role: 'Analista', nat: 'Portugal', photo: STAFF_PHOTOS['joao cancela'] },
  ],
  osTop: {
    topJogos: [
      {
        rank: 1,
        name: 'Diogo Bezerra',
        value: '16 Jogos',
        photo: OFFICIAL_PLAYER_PHOTOS['diogo bezerra'] || null,
      },
      {
        rank: 1,
        name: 'Jalen Blesa',
        value: '16 Jogos',
        photo: OFFICIAL_PLAYER_PHOTOS['jalen blesa'] || null,
      },
      {
        rank: 3,
        name: 'Tamble Monteiro',
        value: '15 Jogos',
        photo: OFFICIAL_PLAYER_PHOTOS['tamble'] || null,
      },
      {
        rank: 4,
        name: 'Pancho Petrasso',
        value: '14 Jogos',
        photo: OFFICIAL_PLAYER_PHOTOS['francisco petrasso'] || null,
      },
      {
        rank: 5,
        name: 'Georgios Liavas',
        value: '13 Jogos',
        photo: OFFICIAL_PLAYER_PHOTOS['georgios liavas'] || null,
      },
    ],
    topGolos: [
      {
        rank: 1,
        name: 'Jalen Blesa',
        value: '5 Golos',
        photo: OFFICIAL_PLAYER_PHOTOS['jalen blesa'] || null,
      },
      {
        rank: 2,
        name: 'Tamble Monteiro',
        value: '3 Golos',
        photo: OFFICIAL_PLAYER_PHOTOS['tamble'] || null,
      },
      {
        rank: 3,
        name: 'Roland Galcík',
        value: '1 Golo',
        photo: OFFICIAL_PLAYER_PHOTOS['roland galcik'] || null,
      },
      {
        rank: 3,
        name: 'Miguel Patrício',
        value: '1 Golo',
        photo: OFFICIAL_PLAYER_PHOTOS['miguel patricio'] || null,
      },
    ],
  },
  estatistica: {
    medias: [
      { label: 'Jogadores no Plantel', value: '35' },
      { label: 'Média de Idade', value: '24,53 anos' },
      { label: 'Média de Altura', value: '185 cm' },
      { label: 'Média de Peso', value: '77 Kg' },
    ],
    dadosGerais: [
      { label: 'Fundação', value: '18 Jan 1939' },
      { label: 'Estádio', value: 'Estádio dos Arcos' },
      { label: 'Cidade', value: 'Vila do Conde' },
      { label: 'Títulos Nacionais', value: '5 Troféus' },
      { label: 'Presidente', value: 'Alexandrina Cruz' },
      { label: 'Equipamento', value: 'Adidas · Lebull' },
    ],
  },
};

let cachedTeamData = null;
let lastTeamFetchAt = 0;
const TEAM_CACHE_TTL_MS = 5 * 60 * 1000;

async function fetchZeroZeroEdge() {
  if (!SUPABASE_URL) return null;
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 5000) : null;
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/rioave-zerozero`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        ...(SUPABASE_ANON_KEY ? { apikey: SUPABASE_ANON_KEY } : {}),
      },
      cache: 'no-store',
      signal: controller ? controller.signal : undefined,
    });
    if (!res.ok) return null;
    const json = await res.json();
    if (!json || !json.ok) return null;
    return json;
  } catch (_) {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function fetchRioAveZeroZeroData(force = false) {
  const now = Date.now();
  if (!force && cachedTeamData && now - lastTeamFetchAt < TEAM_CACHE_TTL_MS) {
    return cachedTeamData;
  }

  const [zzLive, roster, standings] = await Promise.all([
    fetchZeroZeroEdge(),
    fetchRioAveRoster(force).catch(() => []),
    fetchLigaStandings(force).catch(() => []),
  ]);

  const rioAveStanding = Array.isArray(standings)
    ? standings.find((row) => String(row.team || '').toLowerCase().includes('rio ave')) || null
    : null;

  const normalizedLiga = rioAveStanding
    ? {
        pos: rioAveStanding.pos ?? '—',
        pts: rioAveStanding.pts ?? 0,
        played: rioAveStanding.j ?? rioAveStanding.played ?? 0,
        wins: rioAveStanding.v ?? rioAveStanding.wins ?? 0,
        draws: rioAveStanding.e ?? rioAveStanding.draws ?? 0,
        losses: rioAveStanding.d ?? rioAveStanding.losses ?? 0,
        gf: rioAveStanding.gm ?? rioAveStanding.gf ?? 0,
        ga: rioAveStanding.gs ?? rioAveStanding.ga ?? 0,
        gd: rioAveStanding.dg ?? rioAveStanding.gd ?? '0',
      }
    : null;

  const result = {
    source: ZEROZERO_TEAM_URL,
    isLiveZeroZero: Boolean(zzLive),
    fetchedAt: zzLive?.fetchedAt || new Date().toISOString(),
    plantel:
      Array.isArray(zzLive?.plantel) && zzLive.plantel.length > 0
        ? zzLive.plantel
        : Array.isArray(roster) && roster.length > 0
        ? roster
        : [],
    equipaTecnica: (
      Array.isArray(zzLive?.equipaTecnica) && zzLive.equipaTecnica.length > 0
        ? zzLive.equipaTecnica
        : ZEROZERO_FALLBACK.equipaTecnica
    )
      .filter((st) => !String(st.name || '').toLowerCase().includes('sotiris'))
      .map((st) => ({
        ...st,
        photo: st.photo || getStaffPhoto(st.name),
      })),
    osTop: {
      topJogos:
        Array.isArray(zzLive?.osTop?.topJogos) && zzLive.osTop.topJogos.length > 0
          ? zzLive.osTop.topJogos
          : ZEROZERO_FALLBACK.osTop.topJogos,
      topGolos:
        Array.isArray(zzLive?.osTop?.topGolos) && zzLive.osTop.topGolos.length > 0
          ? zzLive.osTop.topGolos
          : ZEROZERO_FALLBACK.osTop.topGolos,
    },
    estatistica: {
      liga: normalizedLiga,
      medias:
        Array.isArray(zzLive?.estatistica?.medias) && zzLive.estatistica.medias.length > 0
          ? zzLive.estatistica.medias
          : ZEROZERO_FALLBACK.estatistica.medias,
      dadosGerais: ZEROZERO_FALLBACK.estatistica.dadosGerais,
    },
  };

  cachedTeamData = result;
  lastTeamFetchAt = now;
  return result;
}
