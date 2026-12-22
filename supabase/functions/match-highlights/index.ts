const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, apikey',
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'public, max-age=3600',
};

const HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Accept-Language': 'pt-PT,pt;q=0.9,en;q=0.8',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  try {
    const url = new URL(req.url);
    const q = (url.searchParams.get('q') || '').trim();
    if (!q) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Missing query parameter q' }),
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const ytUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
    const res = await fetch(ytUrl, { headers: HEADERS });
    if (!res.ok) {
      return new Response(
        JSON.stringify({ ok: false, error: `YouTube HTTP ${res.status}` }),
        { status: 502, headers: CORS_HEADERS }
      );
    }

    const html = await res.text();
    const re = /"videoId":"([a-zA-Z0-9_-]{11})"/g;
    const seen = new Set();
    const uniqueIds = [];
    let m = re.exec(html);
    while (m && uniqueIds.length < 6) {
      if (!seen.has(m[1])) {
        seen.add(m[1]);
        uniqueIds.push(m[1]);
      }
      m = re.exec(html);
    }

    if (uniqueIds.length === 0) {
      return new Response(
        JSON.stringify({ ok: false, error: 'No video found' }),
        { status: 404, headers: CORS_HEADERS }
      );
    }

    const checks = await Promise.all(
      uniqueIds.map((id) =>
        fetch(`https://www.youtube.com/watch?v=${id}`, { headers: HEADERS })
          .then((r) => (r.ok ? r.text() : ''))
          .then((t) => t.includes('"playableInEmbed":true'))
          .catch(() => false)
      )
    );

    const idx = checks.findIndex(Boolean);
    if (idx !== -1) {
      const videoId = uniqueIds[idx];
      return new Response(
        JSON.stringify({
          ok: true,
          embeddable: true,
          videoId,
          embedUrl: `https://www.youtube.com/embed/${videoId}?rel=0&playsinline=1`,
          watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
        }),
        { status: 200, headers: CORS_HEADERS }
      );
    }

    const fallbackId = uniqueIds[0];
    return new Response(
      JSON.stringify({
        ok: true,
        embeddable: false,
        videoId: fallbackId,
        embedUrl: null,
        watchUrl: `https://www.youtube.com/watch?v=${fallbackId}`,
      }),
      { status: 200, headers: CORS_HEADERS }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ ok: false, error: String((err && err.message) || err) }),
      { status: 500, headers: CORS_HEADERS }
    );
  }
});
