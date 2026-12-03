// Supabase Edge Function: send-alert-push
// Dispara notificações Web Push para todos os dispositivos subscritos
// quando é inserido um novo alerta ativo OU quando `ativo` muda de FALSE para TRUE
// na tabela `public.alertas`.
//
// Variáveis de ambiente necessárias na Edge Function (Supabase Dashboard -> Edge Functions -> Secrets):
// - VAPID_PUBLIC_KEY
// - VAPID_PRIVATE_KEY
// - VAPID_SUBJECT (ex: mailto:grupo39@rioavefc.pt)
// - SUPABASE_URL (fornecida automaticamente)
// - SUPABASE_SERVICE_ROLE_KEY (fornecida automaticamente)

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

Deno.serve(async (req) => {
  try {
    const payload = await req.json();
    const eventType = String(payload?.type || '').toUpperCase();
    const record = payload?.record;
    const oldRecord = payload?.old_record;

    if (!record || record.ativo !== true) {
      return new Response(
        JSON.stringify({ ok: true, skipped: true, reason: 'inactive_or_missing' }),
        { headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Em UPDATE, só dispara se `ativo` tiver mudado explicitamente de FALSE para TRUE
    if (eventType === 'UPDATE' && oldRecord?.ativo !== false) {
      return new Response(
        JSON.stringify({ ok: true, skipped: true, reason: 'not_reactivated' }),
        { headers: { 'Content-Type': 'application/json' } }
      );
    }

    const vapidPublic = Deno.env.get('VAPID_PUBLIC_KEY') ?? '';
    const vapidPrivate = Deno.env.get('VAPID_PRIVATE_KEY') ?? '';
    const vapidSubject = Deno.env.get('VAPID_SUBJECT') ?? 'mailto:grupo39@rioavefc.pt';

    if (!vapidPublic || !vapidPrivate) {
      return new Response(
        JSON.stringify({ error: 'VAPID keys não configuradas nos Secrets.' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    webpush.setVapidDetails(vapidSubject, vapidPublic, vapidPrivate);

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { data: subs, error } = await supabase
      .from('push_subscriptions')
      .select('id, endpoint, p256dh, auth')
      .eq('ativo', true);

    if (error) {
      throw error;
    }

    const notificationPayload = JSON.stringify({
      title: `Grupo 39 · ${record.badge || 'Alerta'}`,
      body: record.titulo || record.banner_title || 'Novo comunicado oficial da claque!',
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      tag: `grupo39-alert-${record.id || 'msg'}-${Date.now()}`,
      renotify: true,
      url: '/',
    });

    const expiredIds: string[] = [];
    let sent = 0;

    await Promise.all(
      (subs ?? []).map(async (sub) => {
        try {
          await webpush.sendNotification(
            {
              endpoint: sub.endpoint,
              keys: { p256dh: sub.p256dh, auth: sub.auth },
            },
            notificationPayload,
            {
              urgency: 'high',
              TTL: 86400,
            }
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

    return new Response(
      JSON.stringify({ ok: true, sent, deactivated: expiredIds.length }),
      { headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err?.message || 'Erro ao enviar push' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});
