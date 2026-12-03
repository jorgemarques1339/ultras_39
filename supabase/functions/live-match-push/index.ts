// Supabase Edge Function: live-match-push
// Executada de 1 em 1 minuto via pg_cron.
// Envia/atualiza a notificação Push 1h antes do jogo (contagem decrescente em minutos),
// no início, a cada minuto ao vivo (resultado + tempo) e no fim do jogo.
//
// Secrets necessários (os mesmos de send-alert-push):
// - VAPID_PUBLIC_KEY
// - VAPID_PRIVATE_KEY
// - VAPID_SUBJECT

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

const ESPN_SCHEDULE_URL =
  'https://site.api.espn.com/apis/site/v2/sports/soccer/por.1/teams/3822/schedule';

Deno.serve(async (req) => {
  try {
    const bodyJson = await req.json().catch(() => ({}));
    const isTestMode = Boolean(bodyJson?.test);

    const vapidPublic = Deno.env.get('VAPID_PUBLIC_KEY') ?? '';
    const vapidPrivate = Deno.env.get('VAPID_PRIVATE_KEY') ?? '';
    const vapidSubject = Deno.env.get('VAPID_SUBJECT') ?? 'mailto:grupo39@rioavefc.pt';

    if (!vapidPublic || !vapidPrivate) {
      return new Response(JSON.stringify({ error: 'VAPID keys em falta' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    webpush.setVapidDetails(vapidSubject, vapidPublic, vapidPrivate);

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    if (isTestMode) {
      const { data: subs } = await supabase
        .from('push_subscriptions')
        .select('id, endpoint, p256dh, auth')
        .eq('ativo', true);

      const testPayload = JSON.stringify({
        title: "🟢⚪ AO VIVO (38') · Rio Ave 1 - 0 Marítimo",
        body: 'Teste de jogo em direto · Atualiza a cada minuto',
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-192.png',
        tag: 'grupo39-live-match',
        renotify: true,
        silent: false,
        url: '/',
      });

      let sent = 0;
      await Promise.all(
        (subs ?? []).map(async (sub) => {
          try {
            await webpush.sendNotification(
              { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
              testPayload
            );
            sent += 1;
          } catch (_) {}
        })
      );

      return new Response(JSON.stringify({ ok: true, test: true, sent }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const espnRes = await fetch(ESPN_SCHEDULE_URL);
    if (!espnRes.ok) {
      return new Response(JSON.stringify({ ok: false, status: espnRes.status }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const espnData = await espnRes.json();
    const events = Array.isArray(espnData?.events) ? espnData.events : [];
    const nowMs = Date.now();

    // Procurar jogo a decorrer ('in'), a < 60 min ('pre'), ou acabado recentemente ('post')
    let targetEvent: any = null;
    for (const ev of events) {
      const comp = ev?.competitions?.[0];
      const state = comp?.status?.type?.state;
      const startMs = new Date(ev?.date).getTime();
      const diffMins = (startMs - nowMs) / 60000;

      if (state === 'in') {
        targetEvent = ev;
        break;
      }
      if (state === 'pre' && diffMins > 0 && diffMins <= 60) {
        targetEvent = ev;
        break;
      }
      if (state === 'post' && nowMs - startMs < 4 * 60 * 60 * 1000) {
        targetEvent = ev;
      }
    }

    if (!targetEvent) {
      return new Response(JSON.stringify({ ok: true, skipped: 'no_active_match' }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const matchId = String(targetEvent.id);
    const comp = targetEvent.competitions[0];
    const state = comp.status?.type?.state || 'pre';
    const clock = comp.status?.displayClock || "0'";
    const competitors = comp.competitors || [];
    const homeComp = competitors.find((c: any) => c.homeAway === 'home') || competitors[0];
    const awayComp = competitors.find((c: any) => c.homeAway === 'away') || competitors[1];

    const homeName = homeComp?.team?.shortDisplayName || homeComp?.team?.displayName || 'Casa';
    const awayName = awayComp?.team?.shortDisplayName || awayComp?.team?.displayName || 'Fora';
    const homeScore = Number(homeComp?.score?.value ?? homeComp?.score ?? 0);
    const awayScore = Number(awayComp?.score?.value ?? awayComp?.score ?? 0);
    const scoreKey = `${homeScore}-${awayScore}`;

    const { data: prevState } = await supabase
      .from('match_push_state')
      .select('*')
      .eq('match_id', matchId)
      .maybeSingle();

    let title = '';
    let body = '';
    let renotify = false;
    let silent = true;

    if (state === 'pre') {
      const startMs = new Date(targetEvent.date).getTime();
      const minsLeft = Math.max(1, Math.ceil((startMs - nowMs) / 60000));
      const isFirstPre = !prevState || prevState.last_phase !== 'pre';
      title = `⏳ Falta${minsLeft === 1 ? '' : 'm'} ${minsLeft} min para o jogo!`;
      body = `${homeName} vs ${awayName} · Prepara o cachecol 🟢⚪`;
      renotify = isFirstPre;
      silent = !isFirstPre;
    } else if (state === 'in') {
      const isKickoff = !prevState || prevState.last_phase !== 'in';
      const isGoal = prevState && prevState.last_phase === 'in' && prevState.last_score !== scoreKey;
      title = isGoal
        ? `⚽ GOLO! ${homeName} ${homeScore} - ${awayScore} ${awayName}`
        : `🟢⚪ AO VIVO (${clock}) · ${homeName} ${homeScore} - ${awayScore} ${awayName}`;
      body = isKickoff
        ? `Começou o encontro! Acompanha na app Grupo 39.`
        : `Tempo de jogo: ${clock} · Atualiza a cada minuto`;
      renotify = isKickoff || isGoal;
      silent = !(isKickoff || isGoal);
    } else if (state === 'post') {
      if (!prevState || prevState.last_phase !== 'in') {
        return new Response(JSON.stringify({ ok: true, skipped: 'post_already_handled' }), {
          headers: { 'Content-Type': 'application/json' },
        });
      }
      title = `🏁 Final: ${homeName} ${homeScore} - ${awayScore} ${awayName}`;
      body = `Fim do encontro · Força Rio Ave FC! 🟢⚪`;
      renotify = true;
      silent = false;
    }

    await supabase.from('match_push_state').upsert({
      match_id: matchId,
      last_phase: state,
      last_score: scoreKey,
      last_minute: clock,
      pre_notified_at: prevState?.pre_notified_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });

    const { data: subs } = await supabase
      .from('push_subscriptions')
      .select('id, endpoint, p256dh, auth')
      .eq('ativo', true);

    const payload = JSON.stringify({
      title,
      body,
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      tag: 'grupo39-live-match',
      renotify,
      silent,
      url: '/',
    });

    const expiredIds: string[] = [];
    let sent = 0;

    await Promise.all(
      (subs ?? []).map(async (sub) => {
        try {
          await webpush.sendNotification(
            { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
            payload
          );
          sent += 1;
        } catch (err: any) {
          if (err?.statusCode === 404 || err?.statusCode === 410) {
            expiredIds.push(sub.id);
          }
        }
      })
    );

    if (expiredIds.length > 0) {
      await supabase
        .from('push_subscriptions')
        .update({ ativo: false, updated_at: new Date().toISOString() })
        .in('id', expiredIds);
    }

    return new Response(JSON.stringify({ ok: true, state, clock, scoreKey, sent }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err?.message || 'Erro' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
