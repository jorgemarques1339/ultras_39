// Serviço de dados Equipa Rio-Ave (ZeroZero.pt + Estatísticas Liga Portugal Betclic)
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../config/supabase';
import { checkRateLimit, RATE_LIMIT_RULES } from '../utils/security';
import {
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

export function getZeroZeroPlayerPhoto(name) {
  const key = String(name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
  return OFFICIAL_PLAYER_PHOTOS[key] || null;
}

// Snapshot verificado de https://www.zerozero.pt/equipa/rio-ave/31 (Época 2026/27)
// Usado como fallback instantâneo caso a Edge Function ainda não esteja publicada ou sem rede.
export const ZEROZERO_FALLBACK = {
  plantel: [
    {
      group: 'Guarda-Redes',
      players: [
        { id: '1', number: 1, name: 'Cezary Miszta', nat: 'Polónia', age: '25 anos', pos: 'GR', photo: getZeroZeroPlayerPhoto('Cezary Miszta') },
        { id: '22', number: 22, name: 'Kevin Chamorro', nat: 'Costa Rica', age: '26 anos', pos: 'GR', photo: getZeroZeroPlayerPhoto('Kevin Chamorro') },
        { id: '32', number: 32, name: 'Vitor Hugo', nat: 'Brasil', age: '25 anos', pos: 'GR', photo: getZeroZeroPlayerPhoto('Vitor Hugo') },
        { id: '98', number: 98, name: 'Rodrigo Real', nat: 'Portugal', age: '18 anos', pos: 'GR', photo: getZeroZeroPlayerPhoto('Rodrigo Real') },
        { id: '99', number: 99, name: 'Ennio van der Gouw', nat: 'Países Baixos', age: '26 anos', pos: 'GR', photo: getZeroZeroPlayerPhoto('Ennio van der Gouw') },
      ],
    },
    {
      group: 'Defesas',
      players: [
        { id: '2', number: 2, name: 'Zé Carlos', nat: 'Portugal', age: '28 anos', pos: 'DEF', photo: getZeroZeroPlayerPhoto('Zé Carlos') },
        { id: '3', number: 3, name: 'Simon Garcia', nat: 'Colômbia', age: '21 anos', pos: 'DEF', photo: getZeroZeroPlayerPhoto('Simon Garcia') },
        { id: '5', number: 5, name: 'Andreas Ntoi', nat: 'Grécia', age: '23 anos', pos: 'DEF', photo: getZeroZeroPlayerPhoto('Andreas Ntoi') },
        { id: '6', number: 6, name: 'Nelson Abbey', nat: 'Inglaterra', age: '23 anos', pos: 'DEF', photo: getZeroZeroPlayerPhoto('Nelson Abbey') },
        { id: '13', number: 13, name: 'Julien Lomboto', nat: 'França', age: '24 anos', pos: 'DEF', photo: getZeroZeroPlayerPhoto('Julien Lomboto') },
        { id: '14', number: 14, name: 'Jakub Brabec', nat: 'Chéquia', age: '34 anos', pos: 'DEF', photo: getZeroZeroPlayerPhoto('Jakub Brabec') },
        { id: '17', number: 17, name: 'Marious Vrousai', nat: 'Grécia', age: '28 anos', pos: 'DEF', photo: getZeroZeroPlayerPhoto('Marious Vrousai') },
        { id: '20', number: 20, name: 'João Tomé', nat: 'Portugal', age: '23 anos', pos: 'DEF', photo: getZeroZeroPlayerPhoto('João Tomé') },
        { id: '23', number: 23, name: 'Pancho Petrasso', nat: 'Argentina', age: '24 anos', pos: 'DEF', photo: getZeroZeroPlayerPhoto('Pancho Petrasso') },
        { id: '24', number: 24, name: 'Pedro Amaral', nat: 'Portugal', age: '29 anos', pos: 'DEF', photo: getZeroZeroPlayerPhoto('Pedro Amaral') },
        { id: '39', number: 39, name: 'Gustavo Mancha', nat: 'Brasil', age: '22 anos', pos: 'DEF', photo: getZeroZeroPlayerPhoto('Gustavo Mancha') },
        { id: '68', number: 68, name: 'Caike', nat: 'Brasil', age: '21 anos', pos: 'DEF', photo: getZeroZeroPlayerPhoto('Caike') },
      ],
    },
    {
      group: 'Médios',
      players: [
        { id: '8', number: 8, name: 'Ryan Guilherme', nat: 'Brasil', age: '24 anos', pos: 'MED', photo: getZeroZeroPlayerPhoto('Ryan Guilherme') },
        { id: '10', number: 10, name: 'Brandon Aguilera', nat: 'Costa Rica', age: '23 anos', pos: 'MED', photo: getZeroZeroPlayerPhoto('Brandon Aguilera') },
        { id: '19', number: 19, name: 'Malik Sellouki', nat: 'França', age: '26 anos', pos: 'MED', photo: getZeroZeroPlayerPhoto('Malik Sellouki') },
        { id: '44', number: 44, name: 'Tamás Nikitscher', nat: 'Hungria', age: '27 anos', pos: 'MED', photo: getZeroZeroPlayerPhoto('Tamás Nikitscher') },
        { id: '54', number: 54, name: 'Georgios Liavas', nat: 'Grécia', age: '25 anos', pos: 'MED', photo: getZeroZeroPlayerPhoto('Georgios Liavas') },
        { id: '70', number: 70, name: 'Antoine Wenck', nat: 'Senegal', age: '20 anos', pos: 'MED', photo: getZeroZeroPlayerPhoto('Antoine Wenck') },
        { id: '79', number: 79, name: 'Miguel Patrício', nat: 'Portugal', age: '19 anos', pos: 'MED', photo: getZeroZeroPlayerPhoto('Miguel Patrício') },
        { id: '83', number: 83, name: 'Dai Baldé', nat: 'Portugal', age: '20 anos', pos: 'MED', photo: getZeroZeroPlayerPhoto('Dai Baldé') },
        { id: '90', number: 90, name: 'Diogo Nascimento', nat: 'Portugal', age: '24 anos', pos: 'MED', photo: getZeroZeroPlayerPhoto('Diogo Nascimento') },
      ],
    },
    {
      group: 'Avançados',
      players: [
        { id: '7', number: 7, name: 'Diogo Bezerra', nat: 'Brasil', age: '24 anos', pos: 'AVA', photo: getZeroZeroPlayerPhoto('Diogo Bezerra') },
        { id: '9', number: 9, name: 'Tamble Monteiro', nat: 'Guiné-Bissau', age: '26 anos', pos: 'AVA', photo: getZeroZeroPlayerPhoto('Tamble Monteiro') },
        { id: '11', number: 11, name: 'Jalen Blesa', nat: 'Espanha', age: '25 anos', pos: 'AVA', photo: getZeroZeroPlayerPhoto('Jalen Blesa') },
        { id: '21', number: 21, name: 'Radek Siler', nat: 'Chéquia', age: '22 anos', pos: 'AVA', photo: getZeroZeroPlayerPhoto('Radek Siler') },
        { id: '27', number: 27, name: 'Tobías Medina', nat: 'Argentina', age: '22 anos', pos: 'AVA', photo: getZeroZeroPlayerPhoto('Tobías Medina') },
        { id: '30', number: 30, name: 'Roland Galcík', nat: 'Eslováquia', age: '25 anos', pos: 'AVA', photo: getZeroZeroPlayerPhoto('Roland Galcík') },
        { id: '67', number: 67, name: 'Samuel Alves', nat: 'Brasil', age: '18 anos', pos: 'AVA', photo: getZeroZeroPlayerPhoto('Samuel Alves') },
        { id: '77', number: 77, name: 'Dario Spikic', nat: 'Croácia', age: '27 anos', pos: 'AVA', photo: getZeroZeroPlayerPhoto('Dario Spikic') },
        { id: '80', number: 80, name: 'Sebastian Clemmensen', nat: 'Dinamarca', age: '23 anos', pos: 'AVA', photo: getZeroZeroPlayerPhoto('Sebastian Clemmensen') },
      ],
    },
  ],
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
      { label: 'Aniversário', value: '10 de maio 1939' },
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
  if (!checkRateLimit('zerozero:squad', RATE_LIMIT_RULES.squadFetch).allowed) {
    return cachedTeamData || ZEROZERO_FALLBACK;
  }

  const [zzLive, standings] = await Promise.all([
    fetchZeroZeroEdge(),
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

  const rawPlantel =
    Array.isArray(zzLive?.plantel) && zzLive.plantel.length > 0
      ? zzLive.plantel
      : ZEROZERO_FALLBACK.plantel;

  const normalizedPlantel = rawPlantel.map((group) => ({
    ...group,
    players: (group.players || []).map((p) => ({
      ...p,
      photo: p.photo || getZeroZeroPlayerPhoto(p.name),
    })),
  }));

  const allPlayersFlat = normalizedPlantel.flatMap((g) => g.players || []);
  const ages = allPlayersFlat
    .map((p) => parseInt(String(p.age || '').match(/\d+/)?.[0] || '', 10))
    .filter((n) => !Number.isNaN(n) && n > 14 && n < 50);
  const avgAgeStr =
    ages.length > 0
      ? `${(ages.reduce((s, a) => s + a, 0) / ages.length).toFixed(2).replace('.', ',')} anos`
      : '24,53 anos';

  const computedMedias = [
    { label: 'Jogadores no Plantel', value: String(allPlayersFlat.length) },
    { label: 'Média de Idade', value: avgAgeStr },
    { label: 'Média de Altura', value: '185 cm' },
    { label: 'Média de Peso', value: '77 Kg' },
  ];

  const result = {
    source: ZEROZERO_TEAM_URL,
    isLiveZeroZero: Boolean(zzLive),
    fetchedAt: zzLive?.fetchedAt || new Date().toISOString(),
    plantel: normalizedPlantel,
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
          : computedMedias,
      dadosGerais: ZEROZERO_FALLBACK.estatistica.dadosGerais,
    },
  };

  cachedTeamData = result;
  lastTeamFetchAt = now;
  return result;
}
