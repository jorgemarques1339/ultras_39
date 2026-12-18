// Supabase Edge Function: rioave-zerozero
// Obtém em tempo real Plantel, Equipa Técnica, Os Top e Estatísticas
// a partir de https://www.zerozero.pt/equipa/rio-ave/31

const ZEROZERO_URL = 'https://www.zerozero.pt/equipa/rio-ave/31';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, apikey',
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'public, max-age=300',
};

function decodeEntities(str: string): string {
  return String(str || '')
    .replace(/&euro;/gi, '€')
    .replace(/&amp;/gi, '&')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/\s+/g, ' ')
    .trim();
}

function stripTags(html: string): string {
  return decodeEntities(
    String(html || '')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  );
}

function parseTopList(blockHtml: string, unitLabel: string) {
  const items: Array<{ rank: number; name: string; value: string; photo: string | null }> = [];
  if (!blockHtml) return items;

  // Extrair fotos por nome (aria-label="Nome" ... background: url('...'))
  const photoMap = new Map<string, string>();
  for (const m of blockHtml.matchAll(/aria-label="([^"]+)"[^>]*background:\s*url\('([^']+)'\)/gi)) {
    photoMap.set(decodeEntities(m[1]).toLowerCase(), m[2]);
  }

  // Primeiro lugar destacado ("Top Jogos Diogo Bezerra 16 Jogos TOP 1 ...")
  const clean = stripTags(blockHtml);
  const firstRe = new RegExp(`^(?:Top\\s+(?:Jogos|Golos)\\s+)?([A-Za-zÀ-ÿ'’\\-. ]+?)\\s+(\\d+)\\s+${unitLabel}`, 'i');
  const firstMatch = clean.match(firstRe);
  if (firstMatch) {
    const name = firstMatch[1].trim();
    items.push({
      rank: 1,
      name,
      value: `${firstMatch[2]} ${Number(firstMatch[2]) === 1 ? unitLabel.replace(/s$/, '') : unitLabel}`,
      photo: photoMap.get(name.toLowerCase()) || null,
    });
  }

  // Restantes entradas ("1 Jalen Blesa 16 J 3 Tamble Monteiro 15 J ...")
  const shortUnit = unitLabel.startsWith('J') ? 'J' : 'G';
  const restRe = new RegExp(`(?:TOP\\s+)?(\\d+)\\s+([A-Za-zÀ-ÿ'’\\-. ]+?)\\s+(\\d+)\\s+${shortUnit}\\b`, 'g');
  for (const m of clean.matchAll(restRe)) {
    const rank = Number(m[1]);
    const name = m[2].trim();
    const count = Number(m[3]);
    if (!name || items.some((it) => it.name.toLowerCase() === name.toLowerCase())) continue;
    items.push({
      rank,
      name,
      value: `${count} ${count === 1 ? unitLabel.replace(/s$/, '') : unitLabel}`,
      photo: photoMap.get(name.toLowerCase()) || null,
    });
  }

  return items.slice(0, 6);
}

function parseMedias(html: string) {
  const idx = html.indexOf('Médias');
  if (idx === -1) return [];
  const block = stripTags(html.slice(idx, idx + 1200));
  const pairs: Array<{ label: string; value: string }> = [];
  const patterns: Array<[string, RegExp]> = [
    ['Jogadores', /Jogadores\s+(\d+)/i],
    ['Média de Idade', /Média Idade\s+([\d,]+)/i],
    ['Média de Altura', /Média Altura\s+(\d+\s*cm)/i],
    ['Média de Peso', /Média Peso\s+(\d+\s*Kg)/i],
  ];
  for (const [label, re] of patterns) {
    const m = block.match(re);
    if (m) pairs.push({ label, value: m[1].trim() });
  }
  return pairs;
}

function parseEquipaTecnica(html: string) {
  const idx = html.indexOf('equipa técnica');
  if (idx === -1) return [];
  const endIdx = html.indexOf('outros departamentos', idx);
  const slice = html.slice(idx, endIdx !== -1 ? endIdx : idx + 5000);
  const staff: Array<{ name: string; role: string; photo: string | null }> = [];

  for (const m of slice.matchAll(/<a[^>]*href="\/treinador\/[^"]+"[^>]*>([\s\S]*?)<\/a>/gi)) {
    const rawName = stripTags(m[1]);
    if (
      rawName &&
      rawName.length > 2 &&
      !/sotiris/i.test(rawName) &&
      !staff.some((s) => s.name === rawName)
    ) {
      const ctx = stripTags(slice.slice(Math.max(0, (m.index || 0) - 40), (m.index || 0) + 220));
      let role = 'Equipa Técnica';
      if (/Treinador guarda-redes/i.test(ctx)) role = 'Treinador de Guarda-Redes';
      else if (/Treinador-adjunto/i.test(ctx)) role = 'Treinador-Adjunto';
      else if (/Preparador Físico/i.test(ctx)) role = 'Preparador Físico';
      else if (/Analista/i.test(ctx)) role = 'Analista';
      else if (/Treinador/i.test(ctx)) role = 'Treinador Principal';
      staff.push({ name: rawName, role, photo: null });
    }
  }
  return staff.slice(0, 12);
}

function parseSquad(html: string) {
  const sections: Array<[string, string, string]> = [
    ['Guarda Redes', 'Guarda-Redes', 'GR'],
    ['Defesa', 'Defesas', 'DEF'],
    ['Médio', 'Médios', 'MED'],
    ['Avançado', 'Avançados', 'AVA'],
  ];

  const grouped: Array<{ group: string; players: any[] }> = [];

  for (let i = 0; i < sections.length; i += 1) {
    const [heading, groupLabel, posCode] = sections[i];
    const start = html.indexOf(`${heading}</div>`);
    if (start === -1) continue;
    const nextHeading =
      i + 1 < sections.length
        ? html.indexOf(`${sections[i + 1][0]}</div>`, start + 10)
        : html.indexOf('Top Jogos', start);
    const block = html.slice(start, nextHeading !== -1 ? nextHeading : start + 30000);
    const chunks = block.split('<div class="staff">').slice(1);
    const players = chunks
      .map((chunk) => {
        const numM = chunk.match(/<div class="number">([^<]*)<\/div>/i);
        const photoM = chunk.match(/background-image:\s*url\('([^']+)'\)/i);
        const natM = chunk.match(/<a title="([^"]+)" href="\/pais\//i);
        const nameM = chunk.match(/<a href="\/jogador\/[^"]+">([^<]+)<\/a>/i);
        const ageM = chunk.match(/<span>(\d{2}\s+anos[^<]*)<\/span>/i);
        if (!nameM) return null;
        const name = decodeEntities(nameM[1]);
        return {
          id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          number: numM && numM[1].trim() ? numM[1].trim() : '-',
          name,
          nat: natM ? decodeEntities(natM[1]) : 'Portugal',
          age: ageM ? decodeEntities(ageM[1]).split('-')[0].trim() : '',
          marketValue:
            ageM && ageM[1].includes('-')
              ? decodeEntities(ageM[1].split('-').slice(1).join('-'))
              : '',
          pos: posCode,
          photo: photoM ? photoM[1] : null,
        };
      })
      .filter(Boolean);

    if (players.length > 0) {
      grouped.push({ group: groupLabel, players });
    }
  }

  return grouped;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  try {
    const res = await fetch(ZEROZERO_URL, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml',
        'Accept-Language': 'pt-PT,pt;q=0.9',
      },
    });

    if (!res.ok) {
      return new Response(
        JSON.stringify({ ok: false, error: `ZeroZero HTTP ${res.status}` }),
        { status: 502, headers: CORS_HEADERS }
      );
    }

    const html = await res.text();
    const tjIdx = html.indexOf('Top Jogos');
    const tgIdx = html.indexOf('Top Golos');
    const muIdx = html.indexOf('MAIS UTILIZADOS');

    const topJogos =
      tjIdx !== -1 && tgIdx !== -1 ? parseTopList(html.slice(tjIdx, tgIdx), 'Jogos') : [];
    const topGolos =
      tgIdx !== -1 ? parseTopList(html.slice(tgIdx, muIdx !== -1 ? muIdx : tgIdx + 3500), 'Golos') : [];

    const payload = {
      ok: true,
      source: ZEROZERO_URL,
      fetchedAt: new Date().toISOString(),
      plantel: parseSquad(html),
      equipaTecnica: parseEquipaTecnica(html),
      osTop: {
        topJogos,
        topGolos,
      },
      estatistica: {
        medias: parseMedias(html),
      },
    };

    return new Response(JSON.stringify(payload), { headers: CORS_HEADERS });
  } catch (err: any) {
    return new Response(
      JSON.stringify({ ok: false, error: err?.message || 'Erro ao consultar ZeroZero' }),
      { status: 500, headers: CORS_HEADERS }
    );
  }
});
