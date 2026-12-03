-- Estado e Cron de 1 em 1 minuto para Notificações de Jogo em Direto (Grupo 39)
-- Executa no SQL Editor do Supabase após fazeres deploy da Edge Function `live-match-push`.

create table if not exists public.match_push_state (
  match_id text primary key,
  last_phase text not null default 'none',
  last_score text not null default '0-0',
  last_minute text not null default '',
  pre_notified_at timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.match_push_state enable row level security;

-- Ativar extensões para agendamento de 1 em 1 minuto
create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Remove job anterior se existir
select cron.unschedule('grupo39-live-match-push')
where exists (select 1 from cron.job where jobname = 'grupo39-live-match-push');

-- Corre a cada 1 minuto (* * * * *) e chama a Edge Function `live-match-push`
select cron.schedule(
  'grupo39-live-match-push',
  '* * * * *',
  $$
  select net.http_post(
    url := 'https://hhmjagzoahlwuodoykyr.supabase.co/functions/v1/live-match-push',
    headers := '{"Content-Type": "application/json"}'::jsonb,
    body := '{}'::jsonb
  );
  $$
);
