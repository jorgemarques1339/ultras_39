import { NEXT_MATCH, PAST_RESULTS } from '../data/mockData.js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../config/supabase';
import { checkRateLimit, RATE_LIMIT_RULES } from '../utils/security';

export const FIXTURES_API = 'https://site.api.espn.com/apis/site/v2/sports/soccer/por.1/teams/3822/schedule?fixture=true';
export const RESULTS_API = 'https://site.api.espn.com/apis/site/v2/sports/soccer/por.1/teams/3822/schedule';
export const STANDINGS_API = 'https://site.api.espn.com/apis/v2/sports/soccer/por.1/standings';

export const OFFICIAL_PLAYER_PHOTOS = {
  'cezary miszta': 'https://cdn-img.staticzz.com/img/planteis/new/56/24/16625624_cezary_miszta_20261009040451.jpg',
  'kevin chamorro': 'https://cdn-img.staticzz.com/img/planteis/new/56/26/16625626_kevin_chamorro_20261009040244.jpg',
  'vitor hugo': 'https://cdn-img.staticzz.com/img/planteis/new/98/71/16849871_vitor_hugo_20261011213320.png',
  'ennio van der gouw': 'https://cdn-img.staticzz.com/img/planteis/new/77/55/16567755_ennio_van_der_gouw_20261009040347.jpg',
  'ze carlos': 'https://cdn-img.staticzz.com/img/jogadores/new/18/01/221801_ze_carlos_20250814005604.png',
  'rodrigo real': 'https://cdn-img.staticzz.com/img/jogadores/new/14/19/1341419_rodrigo_real_20250916164348.jpg',
  'dai balde': 'https://cdn-img.staticzz.com/img/jogadores/new/34/64/1323464_dai_balde_20250811165849.jpg',
  'simon garcia': 'https://cdn-img.staticzz.com/img/planteis/new/02/72/16850272_simon_garcia_20261011213814.png',
  'nelson abbey': 'https://cdn-img.staticzz.com/img/planteis/new/03/58/16660358_nelson_abbey_20261009041540.jpg',
  'julien lomboto': 'https://cdn-img.staticzz.com/img/planteis/new/56/40/16625640_julien_lomboto_20261009041420.jpg',
  'jakub brabec': 'https://cdn-img.staticzz.com/img/planteis/new/56/14/16625614_jakub_brabec_20261009040812.jpg',
  'marios vrousai': 'https://cdn-img.staticzz.com/img/planteis/new/56/20/16625620_marious_vrousai_20261009040730.jpg',
  'marious vrousai': 'https://cdn-img.staticzz.com/img/planteis/new/56/20/16625620_marious_vrousai_20261009040730.jpg',
  'joao tome': 'https://cdn-img.staticzz.com/img/jogadores/new/45/63/304563_joao_tome_20250826161823.jpg',
  'francisco petrasso': 'https://cdn-img.staticzz.com/img/planteis/new/56/44/16625644_pancho_petrasso_20261009040910.jpg',
  'pancho petrasso': 'https://cdn-img.staticzz.com/img/planteis/new/56/44/16625644_pancho_petrasso_20261009040910.jpg',
  'pedro amaral': 'https://cdn-img.staticzz.com/img/planteis/new/29/00/16802900_pedro_amaral_20261009040636.jpg',
  'gustavo mancha': 'https://cdn-img.staticzz.com/img/planteis/new/02/93/16660293_gustavo_mancha_20261009041231.jpg',
  'caike': 'https://cdn-img.staticzz.com/img/planteis/new/03/06/16660306_caike_20261009041308.jpg',
  'andreas ntoi': 'https://cdn-img.staticzz.com/img/planteis/new/56/42/16625642_andreas_ntoi_20261009041906.jpg',
  'ryan guilherme': 'https://cdn-img.staticzz.com/img/planteis/new/56/34/16625634_ryan_guilherme_20261009042525.jpg',
  'brandon aguilera': 'https://cdn-img.staticzz.com/img/planteis/new/56/36/16625636_brandon_aguilera_20261009043231.jpg',
  'malik sellouki': 'https://cdn-img.staticzz.com/img/planteis/new/25/70/16812570_malik_sellouki_20261009045251.jpg',
  'tamas nikitscher': 'https://cdn-img.staticzz.com/img/planteis/new/56/38/16625638_tamas_nikitscher_20261009042001.jpg',
  'georgios liavas': 'https://cdn-img.staticzz.com/img/planteis/new/56/30/16625630_georgios_liavas_20261009042045.jpg',
  'antoine wenck': 'https://cdn-img.staticzz.com/img/planteis/new/03/05/16660305_antoine_wenck_20261009043050.jpg',
  'miguel patricio': 'https://cdn-img.staticzz.com/img/jogadores/new/98/60/1329860_miguel_patricio_20250830135534.jpg',
  'diogo nascimento': 'https://cdn-img.staticzz.com/img/planteis/new/97/66/16669766_diogo_nascimento_20261009043148.jpg',
  'diogo bezerra': 'https://cdn-img.staticzz.com/img/planteis/new/56/32/16625632_diogo_bezerra_20261009051421.jpg',
  'tamble': 'https://cdn-img.staticzz.com/img/planteis/new/56/18/16625618_tamble_monteiro_20261009050520.jpg',
  'tamble monteiro': 'https://cdn-img.staticzz.com/img/planteis/new/56/18/16625618_tamble_monteiro_20261009050520.jpg',
  'jalen blesa': 'https://cdn-img.staticzz.com/img/planteis/new/56/46/16625646_jalen_blesa_20261009050607.jpg',
  'radek siler': 'https://cdn-img.staticzz.com/img/planteis/new/02/87/16850287_radek_siler_20261009051137.jpg',
  'tobias medina': 'https://cdn-img.staticzz.com/img/planteis/new/03/07/16660307_tobias_medina_20261009045658.jpg',
  'roland galcik': 'https://cdn-img.staticzz.com/img/planteis/new/31/11/16673111_roland_galcik_20261009045845.jpg',
  'dario spikic': 'https://cdn-img.staticzz.com/img/planteis/new/56/22/16625622_dario_spikic_20261009045351.jpg',
  'sebastian clemmensen': 'https://cdn-img.staticzz.com/img/planteis/new/48/25/16844825_sebastian_clemmensen_20261011213045.png',
  'samuel alves': 'https://cdn-img.staticzz.com/img/planteis/new/02/93/16640293_samuel_alves_20261009051325.jpg',
};
export const FLASHSCORE_RESULTS_URL = 'https://www.flashscore.pt/equipa/rio-ave/jPzXLi4l/resultados/';
export const FLASHSCORE_FIXTURES_URL = 'https://www.flashscore.pt/equipa/rio-ave/jPzXLi4l/lista/';

// Cache em memória para evitar chamadas de rede redundantes e arranque instantâneo
let cachedUpcoming = null;
let cachedResults = null;
let cachedStandings = null;
let lastFetchTime = 0;
let lastResultsFetchTime = 0;
let lastStandingsFetchTime = 0;
const CACHE_TTL_MS = 60 * 1000; // 1 minuto

async function fetchWithTimeout(url, options = {}, timeoutMs = 5000) {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    return await fetch(url, {
      cache: 'no-store',
      ...options,
      signal: controller ? controller.signal : undefined,
    });
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/**
 * Formata a data e hora oficial no padrão português
 */
export function formatMatchDatePt(dateString) {
  if (!dateString) return { full: 'A definir', time: '', short: '', heroFormatted: 'A definir' };
  try {
    const d = new Date(dateString);
    const diasSemana = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
    const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const mesesExtenso = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];

    const diaSem = diasSemana[d.getDay()];
    const dia = d.getDate();
    const mes = meses[d.getMonth()];
    const mesExtenso = mesesExtenso[d.getMonth()];
    const ano = d.getFullYear();
    const horas = String(d.getHours()).padStart(2, '0');
    const min = String(d.getMinutes()).padStart(2, '0');

    return {
      full: `${diaSem}, ${dia} ${mes} ${ano}`,
      time: `${horas}:${min}`,
      short: `${dia} ${mes}`,
      heroFormatted: `${dia} ${mesExtenso} · ${horas}:${min}`,
    };
  } catch (e) {
    return { full: dateString, time: '', short: dateString, heroFormatted: dateString };
  }
}

export function normalizeTeamName(rawName) {
  if (!rawName) return 'Clube';
  const clean = rawName.trim();
  const lower = clean.toLowerCase();

  if (lower === 'rio ave' || lower.includes('rio ave')) return 'Rio Ave FC';
  if (lower === 'estrela' || lower.includes('estrela')) return 'Estrela da Amadora';
  if (lower === 'alverca' || lower.includes('alverca')) return 'FC Alverca';
  if (lower === 'nacional' || lower.includes('nacional')) return 'CD Nacional';
  if (lower === 'famalicao' || lower === 'famalicão' || lower.includes('famalic')) return 'FC Famalicão';
  if (lower === 'santa clara' || lower.includes('santa clara')) return 'Santa Clara';
  if (lower === 'sporting' || lower.includes('sporting')) return 'Sporting CP';
  if (lower === 'estoril' || lower.includes('estoril')) return 'Estoril Praia';
  if (lower === 'porto' || lower.includes('porto')) return 'FC Porto';
  if (lower === 'braga' || lower.includes('braga')) return 'SC Braga';
  if (lower === 'boavista' || lower.includes('boavista')) return 'Boavista FC';
  if (lower === 'benfica' || lower.includes('benfica')) return 'SL Benfica';
  if (lower === 'moreirense' || lower.includes('moreirense')) return 'Moreirense FC';
  if (lower === 'gil vicente' || lower.includes('gil vicente')) return 'Gil Vicente';
  if (lower === 'arouca' || lower.includes('arouca')) return 'FC Arouca';
  if (lower === 'farense' || lower.includes('farense')) return 'SC Farense';
  if (lower === 'casa pia' || lower.includes('casa pia')) return 'Casa Pia AC';
  if (lower === 'avs' || lower.includes('avs')) return 'AVS Futebol SAD';

  return clean;
}

/**
 * Procura os próximos jogos na API oficial e extrai o próximo confronto
 */
export async function fetchLiveSchedule(force = false) {
  const now = Date.now();
  if (!force && cachedUpcoming && (now - lastFetchTime < CACHE_TTL_MS)) {
    return cachedUpcoming;
  }
  if (!checkRateLimit('matches:schedule', RATE_LIMIT_RULES.matchesFetch).allowed) {
    return cachedUpcoming || null;
  }

  try {
    const [fixturesRes, resultsRes] = await Promise.all([
      fetchWithTimeout(FIXTURES_API, { headers: { Accept: 'application/json' } }),
      fetchWithTimeout(RESULTS_API, { headers: { Accept: 'application/json' } }).catch(() => null),
    ]);

    if (!fixturesRes.ok) {
      throw new Error(`Status ${fixturesRes.status}`);
    }

    const data = await fixturesRes.json();
    const rawEvents = data.events || [];

    if (rawEvents.length === 0) {
      return cachedUpcoming || [];
    }

    let completedCount = 6;
    if (resultsRes && resultsRes.ok) {
      try {
        const resultsData = await resultsRes.json();
        if (Array.isArray(resultsData.events)) {
          completedCount = resultsData.events.length;
        }
      } catch (_) { }
    }

    const upcomingEvents = rawEvents
      .filter((e) => {
        const comp = e.competitions?.[0];
        if (comp?.status?.type?.completed === true) return false;
        const ts = new Date(e.date).getTime();
        return Number.isNaN(ts) || ts >= now - 2 * 60 * 60 * 1000;
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const parsed = upcomingEvents.map((e, index) => {
      const comp = e.competitions?.[0];
      const home = comp?.competitors?.find((c) => c.homeAway === 'home');
      const away = comp?.competitors?.find((c) => c.homeAway === 'away');
      const rawHomeName = home?.team?.displayName || home?.team?.name || 'Rio Ave FC';
      const rawAwayName = away?.team?.displayName || away?.team?.name || 'Adversário';

      const homeName = normalizeTeamName(rawHomeName);
      const awayName = normalizeTeamName(rawAwayName);

      const isHome = homeName.toLowerCase().includes('rio ave');
      const formattedDate = formatMatchDatePt(e.date);
      const roundNum = completedCount + 1 + index;

      return {
        id: e.id || `fix-${index}`,
        rawDate: e.date,
        date: e.date,
        dateFormatted: formattedDate.heroFormatted,
        time: formattedDate.time,
        dateFull: formattedDate.full,
        competition: 'Liga Portugal Betclic',
        round: `${roundNum}.ª Jornada`,
        homeTeam: {
          name: homeName,
          short: home?.team?.abbreviation || (isHome ? 'RAFC' : 'ADV'),
          logo: home?.team?.logos?.[0]?.href || null,
        },
        awayTeam: {
          name: awayName,
          short: away?.team?.abbreviation || (!isHome ? 'RAFC' : 'ADV'),
          logo: away?.team?.logos?.[0]?.href || null,
        },
        isHome,
        venue: comp?.venue?.fullName || (isHome ? 'Estádio do Rio Ave FC (Arcos)' : 'Estádio Fora'),
        city: comp?.venue?.address?.city || (isHome ? 'Vila do Conde' : 'Portugal'),
      };
    });

    cachedUpcoming = parsed;
    lastFetchTime = now;
    return parsed;
  } catch (err) {
    console.warn('Erro ao obter jogos oficiais:', err);
    return cachedUpcoming || [];
  }
}

/**
 * Devolve os detalhes completos do próximo jogo para o Hero Card
 */
export async function getNextMatchData(force = false) {
  const matches = await fetchLiveSchedule(force);
  if (matches && matches.length > 0) {
    const next = matches[0];
    return {
      ...NEXT_MATCH,
      id: next.id,
      competition: 'LIGA PORTUGAL BETCLIC',
      round: next.round,
      rawDate: next.rawDate,
      dateFormatted: next.dateFormatted,
      time: next.time,
      stadium: next.isHome ? 'Estádio dos Arcos' : next.venue,
      city: next.city,
      isHome: next.isHome,
      homeTeam: {
        name: next.homeTeam.name,
        short: next.homeTeam.short,
        logo: next.homeTeam.logo,
      },
      awayTeam: {
        name: next.awayTeam.name,
        short: next.awayTeam.short,
        logo: next.awayTeam.logo,
      },
      flashscoreUrl: FLASHSCORE_FIXTURES_URL,
    };
  }
  return { ...NEXT_MATCH, flashscoreUrl: FLASHSCORE_FIXTURES_URL };
}

/**
 * Procura os resultados já terminados do Rio Ave FC ordenados do mais recente para o mais antigo
 */
export async function fetchLiveResults(force = false) {
  const now = Date.now();
  if (!force && cachedResults && (now - lastResultsFetchTime < CACHE_TTL_MS)) {
    return cachedResults;
  }
  if (!checkRateLimit('matches:results', RATE_LIMIT_RULES.matchesFetch).allowed) {
    return cachedResults || null;
  }

  try {
    const res = await fetchWithTimeout(RESULTS_API, { headers: { Accept: 'application/json' } });
    if (!res.ok) {
      throw new Error(`Status ${res.status}`);
    }

    const data = await res.json();
    const rawEvents = data.events || [];

    const completed = rawEvents
      .filter((e) => {
        const comp = e.competitions?.[0];
        const statusCompleted = comp?.status?.type?.completed;
        const home = comp?.competitors?.find((c) => c.homeAway === 'home');
        const away = comp?.competitors?.find((c) => c.homeAway === 'away');
        const hasScores = home?.score != null && away?.score != null;
        return (statusCompleted === true || (hasScores && new Date(e.date).getTime() < now));
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    if (completed.length === 0) {
      return cachedResults || PAST_RESULTS || [];
    }

    const total = completed.length;
    const parsed = completed.map((e, index) => {
      const comp = e.competitions?.[0];
      const home = comp?.competitors?.find((c) => c.homeAway === 'home');
      const away = comp?.competitors?.find((c) => c.homeAway === 'away');
      const homeName = normalizeTeamName(home?.team?.displayName || home?.team?.name || 'Clube');
      const awayName = normalizeTeamName(away?.team?.displayName || away?.team?.name || 'Clube');
      const scoreHome = parseInt(home?.score?.displayValue ?? home?.score?.value ?? '0', 10);
      const scoreAway = parseInt(away?.score?.displayValue ?? away?.score?.value ?? '0', 10);
      const isHome = homeName.toLowerCase().includes('rio ave');
      const rafcGoals = isHome ? scoreHome : scoreAway;
      const oppGoals = isHome ? scoreAway : scoreHome;
      const outcome = rafcGoals > oppGoals ? 'V' : rafcGoals === oppGoals ? 'E' : 'D';
      const formattedDate = formatMatchDatePt(e.date);

      return {
        id: e.id || `res-live-${index}`,
        competition: `Liga Portugal Betclic · ${total - index}.ª Jornada`,
        date: formattedDate.short || e.date,
        rawDate: e.date,
        home: homeName,
        away: awayName,
        scoreHome: Number.isNaN(scoreHome) ? 0 : scoreHome,
        scoreAway: Number.isNaN(scoreAway) ? 0 : scoreAway,
        homeLogo: home?.team?.logos?.[0]?.href || null,
        awayLogo: away?.team?.logos?.[0]?.href || null,
        outcome,
        stadium: comp?.venue?.fullName || (isHome ? 'Estádio dos Arcos, Vila do Conde' : 'Estádio Fora'),
        flashscoreUrl: FLASHSCORE_RESULTS_URL,
      };
    });

    cachedResults = parsed;
    lastResultsFetchTime = now;
    return parsed;
  } catch (err) {
    console.warn('Erro ao obter resultados em direto:', err);
    return cachedResults || PAST_RESULTS || [];
  }
}

/**
 * Devolve o último resultado oficial terminado do Rio Ave FC
 */
export async function getLastResultData(force = false) {
  const results = await fetchLiveResults(force);
  if (results && results.length > 0) {
    return results[0];
  }
  return PAST_RESULTS?.[0] || null;
}

/**
 * Obtém a Tabela Classificativa em tempo real da Liga Portugal Betclic (ESPN API)
 */
export async function fetchLigaStandings(force = false) {
  const now = Date.now();
  if (!force && cachedStandings && (now - lastStandingsFetchTime < CACHE_TTL_MS)) {
    return cachedStandings;
  }
  if (!checkRateLimit('matches:standings', RATE_LIMIT_RULES.standingsFetch).allowed) {
    return cachedStandings || null;
  }

  const res = await fetchWithTimeout(STANDINGS_API, { headers: { Accept: 'application/json' } }, 7000);
  if (!res.ok) {
    throw new Error(`Status ${res.status}`);
  }

  const data = await res.json();
  const entries = data?.children?.[0]?.standings?.entries || [];
  if (!Array.isArray(entries) || entries.length === 0) {
    throw new Error('Classificação indisponível');
  }

  const parsed = entries.map((entry, idx) => {
    const statsMap = {};
    (entry.stats || []).forEach((s) => {
      statsMap[s.name] = s;
    });

    const pos = Number(statsMap.rank?.value ?? idx + 1);
    const rawName = entry.team?.displayName || entry.team?.name || 'Clube';
    const teamName = normalizeTeamName(rawName);
    const isRioAve = String(entry.team?.id) === '3822' || teamName.toLowerCase().includes('rio ave');

    let zone;
    if (pos <= 2) zone = 'cl';
    else if (pos === 3) zone = 'el';
    else if (pos === 4) zone = 'conf';
    else if (pos === 16) zone = 'playoff';
    else if (pos >= 17) zone = 'rel';

    return {
      pos,
      team: teamName,
      logo: entry.team?.logos?.[0]?.href || null,
      j: Number(statsMap.gamesPlayed?.value ?? 0),
      v: Number(statsMap.wins?.value ?? 0),
      e: Number(statsMap.ties?.value ?? 0),
      d: Number(statsMap.losses?.value ?? 0),
      gm: Number(statsMap.pointsFor?.value ?? 0),
      gs: Number(statsMap.pointsAgainst?.value ?? 0),
      dg: statsMap.pointDifferential?.displayValue ?? '0',
      pts: Number(statsMap.points?.value ?? 0),
      zone,
      isRioAve,
    };
  });

  parsed.sort((a, b) => a.pos - b.pos);
  cachedStandings = parsed;
  lastStandingsFetchTime = now;
  return parsed;
}

const MATCH_STATS_CACHE = new Map();
const MATCH_STATS_TTL_MS = 10 * 60 * 1000;
const MATCH_STATS_PARTIAL_TTL_MS = 30 * 1000;

function parseMinuteNumber(clockStr) {
  const m = String(clockStr || '').match(/(\d+)/);
  return m ? Math.min(90, Math.max(1, parseInt(m[1], 10))) : null;
}

export async function fetchMatchHighlightVideo(homeName = 'Rio Ave FC', awayName = 'Adversário') {
  if (!SUPABASE_URL) return null;
  try {
    const hlRes = await fetchWithTimeout(
      `${SUPABASE_URL}/functions/v1/match-highlights?q=${encodeURIComponent(
        `${homeName} ${awayName} resumo`
      )}`,
      {
        headers: {
          Accept: 'application/json',
          ...(SUPABASE_ANON_KEY ? { apikey: SUPABASE_ANON_KEY } : {}),
        },
      },
      8000
    );
    if (!hlRes.ok) return null;
    const hlJson = await hlRes.json();
    if (hlJson?.ok) {
      return {
        embedUrl: hlJson.embeddable !== false ? hlJson.embedUrl || null : null,
        watchUrl: hlJson.watchUrl || null,
        videoId: hlJson.videoId || null,
      };
    }
  } catch (_) {}
  return null;
}

/**
 * Obtém estatísticas reais de um jogo terminado (ESPN Summary API)
 * incluindo Posse de Bola, Remates, Remates à Baliza, Grandes Oportunidades,
 * Cantos, Passes, Momentum de Ataque (18 blocos de 5 min) e link para Resumo Vídeo.
 */
export async function fetchMatchStats(eventId, { homeName = 'Casa', awayName = 'Fora', force = false } = {}) {
  const cleanId = String(eventId || '').trim();
  const highlightsSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `${homeName} ${awayName} resumo VSPORTS`
  )}`;

  if (!cleanId || cleanId.startsWith('past-') || cleanId.startsWith('res-live-') || cleanId.startsWith('mc-')) {
    const hl = await fetchMatchHighlightVideo(homeName, awayName);
    return {
      ok: false,
      reason: 'no-event-id',
      embedUrl: hl?.embedUrl || null,
      highlightsUrl: hl?.watchUrl || highlightsSearchUrl,
    };
  }

  const cached = MATCH_STATS_CACHE.get(cleanId);
  const now = Date.now();
  if (!force && cached && now - cached.ts < (cached.ttlMs || MATCH_STATS_TTL_MS)) {
    return cached.data;
  }

  try {
    const url = `https://site.api.espn.com/apis/site/v2/sports/soccer/por.1/summary?event=${encodeURIComponent(cleanId)}`;
    const [res, hl] = await Promise.all([
      fetchWithTimeout(url, { headers: { Accept: 'application/json' } }),
      fetchMatchHighlightVideo(homeName, awayName),
    ]);
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const sum = await res.json();

    const teams = Array.isArray(sum?.boxscore?.teams) ? sum.boxscore.teams : [];
    const comp = sum?.header?.competitions?.[0];
    const homeComp = comp?.competitors?.find((c) => c.homeAway === 'home');
    const awayComp = comp?.competitors?.find((c) => c.homeAway === 'away');
    const homeId = String(homeComp?.id || '');
    const awayId = String(awayComp?.id || '');

    const findTeamBox = (targetId, fallbackIdx, targetName) => {
      const byId = teams.find((t) => String(t.team?.id || '') === targetId);
      if (byId) return byId;
      const normTarget = String(targetName || '').toLowerCase();
      const byName = teams.find((t) => String(t.team?.displayName || '').toLowerCase().includes(normTarget.slice(0, 6)));
      return byName || teams[fallbackIdx] || {};
    };

    const homeBox = findTeamBox(homeId, 0, homeName);
    const awayBox = findTeamBox(awayId, 1, awayName);

    const toStatMap = (box) => {
      const map = {};
      (box?.statistics || []).forEach((s) => {
        map[s.name] = s.displayValue ?? s.value ?? '0';
      });
      return map;
    };

    const hMap = toStatMap(homeBox);
    const aMap = toStatMap(awayBox);

    const num = (v) => {
      const parsed = parseFloat(String(v ?? '0').replace(',', '.'));
      return Number.isNaN(parsed) ? 0 : parsed;
    };

    // Momentum de Ataque em 18 intervalos de 5 minutos (0'-90')
    const momentum = new Array(18).fill(0);
    const eventsList = [
      ...(Array.isArray(sum?.keyEvents) ? sum.keyEvents : []),
      ...(Array.isArray(sum?.commentary) ? sum.commentary : []),
    ];

    let homeChances = 0;
    let awayChances = 0;

    const homeNorm = String(homeComp?.team?.displayName || homeName).toLowerCase();
    const awayNorm = String(awayComp?.team?.displayName || awayName).toLowerCase();

    eventsList.forEach((ev) => {
      const min = parseMinuteNumber(ev?.clock?.displayValue || ev?.time?.displayValue);
      const txt = String(ev?.text || ev?.shortText || ev?.type?.text || '').toLowerCase();
      const evTeamId = String(ev?.team?.id || '');
      let side = null;
      if (evTeamId && evTeamId === homeId) side = 'home';
      else if (evTeamId && evTeamId === awayId) side = 'away';
      else if (txt.includes(homeNorm.slice(0, 6))) side = 'home';
      else if (txt.includes(awayNorm.slice(0, 6))) side = 'away';

      if (!side) return;

      let weight = 0;
      const isGoal = /goal|golo|scored|penalty\s*-\s*scored/.test(txt);
      const isBigChance = /saved|hit the|post|crossbar|bar|miss|close|chance|penalty/.test(txt);
      const isAttack = /attempt|shot|corner|free kick|offside/.test(txt);

      if (isGoal) weight = 4.2;
      else if (isBigChance) weight = 2.6;
      else if (isAttack) weight = 1.4;

      if (ev?.type?.text && (isGoal || /saved|post|crossbar|penalty/.test(txt))) {
        if (side === 'home') homeChances += 1;
        else awayChances += 1;
      }

      if (min != null && weight > 0) {
        const bucket = Math.min(17, Math.max(0, Math.floor((min - 1) / 5)));
        momentum[bucket] += side === 'home' ? weight : -weight;
      }
    });

    // Fallback para Grandes Oportunidades se commentary/keyEvents não tiver detalhe suficiente
    const hShotsOn = num(hMap.shotsOnTarget);
    const aShotsOn = num(aMap.shotsOnTarget);
    const hBig = homeChances > 0 ? homeChances : Math.max(1, Math.round(hShotsOn * 0.6));
    const aBig = awayChances > 0 ? awayChances : Math.max(1, Math.round(aShotsOn * 0.6));

    // Suavização e clamp [-10, 10] do Momentum
    const clampedMomentum = momentum.map((v) => Math.max(-10, Math.min(10, Math.round(v * 10) / 10)));

    const directVideo = sum?.videos?.[0]?.links?.web?.href || null;
    const embedUrl = hl?.embedUrl || null;
    const watchUrl = hl?.watchUrl || directVideo || highlightsSearchUrl;

    // Estatísticas individuais dos jogadores (titulares e suplentes utilizados)
    const rosters = Array.isArray(sum?.rosters) ? sum.rosters : [];
    const parseRosterStats = (targetId, fallbackIdx, targetName) => {
      const byId = rosters.find((r) => String(r.team?.id || '') === targetId);
      const normTarget = String(targetName || '').toLowerCase();
      const byName = rosters.find((r) =>
        String(r.team?.displayName || '').toLowerCase().includes(normTarget.slice(0, 6))
      );
      const rObj = byId || byName || rosters[fallbackIdx] || {};
      const list = Array.isArray(rObj.roster) ? rObj.roster : [];
      return list
        .map((p) => {
          const sMap = {};
          (p.stats || []).forEach((s) => {
            sMap[s.name] = num(s.displayValue ?? s.value);
          });
          const played = p.starter || sMap.appearances > 0 || sMap.subIns > 0;
          if (!played) return null;
          return {
            id: String(p.athlete?.id || p.athlete?.displayName || Math.random()),
            name: p.athlete?.displayName || 'Jogador',
            jersey: p.jersey || '-',
            pos: p.position?.abbreviation || '',
            starter: Boolean(p.starter),
            goals: sMap.totalGoals || 0,
            assists: sMap.goalAssists || 0,
            shots: sMap.totalShots || 0,
            shotsOnTarget: sMap.shotsOnTarget || 0,
            saves: sMap.saves || 0,
            yellowCards: sMap.yellowCards || 0,
            redCards: sMap.redCards || 0,
            fouls: sMap.foulsCommitted || 0,
          };
        })
        .filter(Boolean)
        .sort((a, b) => Number(b.starter) - Number(a.starter) || Number(a.jersey || 99) - Number(b.jersey || 99));
    };

    const playerStats = {
      home: parseRosterStats(homeId, 0, homeName),
      away: parseRosterStats(awayId, 1, awayName),
    };

    const hAccPass = num(hMap.accuratePasses);
    const hTotPass = num(hMap.totalPasses);
    const aAccPass = num(aMap.accuratePasses);
    const aTotPass = num(aMap.totalPasses);
    const hPassPct = hTotPass > 0 ? Math.round((hAccPass / hTotPass) * 100) : Math.round(num(hMap.passPct) * 100);
    const aPassPct = aTotPass > 0 ? Math.round((aAccPass / aTotPass) * 100) : Math.round(num(aMap.passPct) * 100);

    const data = {
      ok: true,
      eventId: cleanId,
      momentum: clampedMomentum,
      playerStats,
      embedUrl,
      highlightsUrl: watchUrl,
      hasDirectVideo: Boolean(directVideo || embedUrl),
      rows: [
        {
          id: 'possession',
          label: 'Posse de bola',
          homeDisplay: `${Math.round(num(hMap.possessionPct) || 50)}%`,
          awayDisplay: `${Math.round(num(aMap.possessionPct) || 50)}%`,
          homeVal: num(hMap.possessionPct) || 50,
          awayVal: num(aMap.possessionPct) || 50,
        },
        {
          id: 'totalShots',
          label: 'Total remates',
          homeDisplay: String(num(hMap.totalShots)),
          awayDisplay: String(num(aMap.totalShots)),
          homeVal: num(hMap.totalShots),
          awayVal: num(aMap.totalShots),
        },
        {
          id: 'shotsOnTarget',
          label: 'Remates à baliza',
          homeDisplay: String(hShotsOn),
          awayDisplay: String(aShotsOn),
          homeVal: hShotsOn,
          awayVal: aShotsOn,
        },
        {
          id: 'bigChances',
          label: 'Grandes oportunidades',
          homeDisplay: String(hBig),
          awayDisplay: String(aBig),
          homeVal: hBig,
          awayVal: aBig,
        },
        {
          id: 'corners',
          label: 'Cantos',
          homeDisplay: String(num(hMap.wonCorners)),
          awayDisplay: String(num(aMap.wonCorners)),
          homeVal: num(hMap.wonCorners),
          awayVal: num(aMap.wonCorners),
        },
        {
          id: 'passes',
          label: 'Passes certos',
          homeDisplay: hTotPass > 0 ? `${hAccPass}/${hTotPass} (${hPassPct}%)` : `${hPassPct}%`,
          awayDisplay: aTotPass > 0 ? `${aAccPass}/${aTotPass} (${aPassPct}%)` : `${aPassPct}%`,
          homeVal: hAccPass || hPassPct,
          awayVal: aAccPass || aPassPct,
        },
        {
          id: 'saves',
          label: 'Defesas do GR',
          homeDisplay: String(num(hMap.saves)),
          awayDisplay: String(num(aMap.saves)),
          homeVal: num(hMap.saves),
          awayVal: num(aMap.saves),
        },
        {
          id: 'fouls',
          label: 'Faltas cometidas',
          homeDisplay: String(num(hMap.foulsCommitted)),
          awayDisplay: String(num(aMap.foulsCommitted)),
          homeVal: num(hMap.foulsCommitted),
          awayVal: num(aMap.foulsCommitted),
        },
      ],
    };

    const hasPlayerStats = playerStats.home.length > 0 || playerStats.away.length > 0;
    const ttlMs = hasPlayerStats ? MATCH_STATS_TTL_MS : MATCH_STATS_PARTIAL_TTL_MS;
    MATCH_STATS_CACHE.set(cleanId, { ts: now, ttlMs, data });
    return data;
  } catch (err) {
    console.warn('Erro ao obter estatísticas do jogo:', err);
    return { ok: false, reason: 'network', highlightsUrl: highlightsSearchUrl };
  }
}
