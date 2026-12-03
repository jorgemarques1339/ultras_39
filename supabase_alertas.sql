-- Tabela de Alertas & Comunicados Oficiais do Grupo 39 (Supabase)
-- Executa este script no SQL Editor do teu projeto Supabase (hhmjagzoahlwuodoykyr).

create table if not exists public.alertas (
  id text primary key,
  categoria text not null default 'jogo' check (categoria in ('jogo', 'bancada', 'quota', 'loja')),
  prioridade text not null default 'normal' check (prioridade in ('urgent', 'high', 'normal')),
  badge text not null default 'AVISO',
  banner_title text,
  banner_subtitle text,
  titulo text not null,
  resumo text,
  descricao text,
  time_label text default 'Agora',
  pinned boolean not null default false,
  ativo boolean not null default true,
  popup_automatico boolean not null default false,
  action_type text,
  action_label text,
  created_at timestamptz not null default now()
);

-- Ativar RLS com leitura pública apenas para alertas ativos
alter table public.alertas enable row level security;

drop policy if exists "Leitura pública de alertas ativos" on public.alertas;
create policy "Leitura pública de alertas ativos"
  on public.alertas
  for select
  to anon, authenticated
  using (ativo = true);

-- Dados iniciais de exemplo
insert into public.alertas (
  id, categoria, prioridade, badge, banner_title, banner_subtitle,
  titulo, resumo, descricao, time_label, pinned, ativo, popup_automatico,
  action_type, action_label
) values
  (
    'alert-concentracao-arcos',
    'jogo',
    'urgent',
    'JOGO',
    'Concentração 12:30 · Arcos',
    'Convívio da claque · Ver mapa',
    'Concentração às 12:30 no Estádio dos Arcos',
    'Convívio da claque antes do jogo · Vê a localização no mapa',
    'A concentração oficial do Grupo 39 realiza-se às 12:30 junto ao Estádio dos Arcos. Junta-te à família verde e branca antes da entrada na Bancada Poente para apoiarmos o Rio Ave FC desde o primeiro minuto.',
    'Hoje · 10:30',
    true,
    true,
    true,
    'open_map',
    'Abrir Estádio dos Arcos no Mapa'
  ),
  (
    'alert-bancada-poente',
    'bancada',
    'high',
    'BANCADA',
    'Apoio Máximo · Porta 4',
    'Traz cachecol e apoia os 90m',
    'Apoio Máximo nos 90 Minutos · Porta 4',
    'Traz cachecol e adereços verdes e brancos para a bancada',
    'No Estádio dos Arcos, o acesso ao setor da claque faz-se pela Porta 4. Pedimos a todos os membros que compareçam com adereços verdes e brancos, cachecol bem visível e apoio contínuo ao ritmo da bateria.',
    'Hoje · 09:00',
    false,
    true,
    false,
    'open_chants',
    'Abrir Cânticos G39'
  ),
  (
    'alert-quotas-2627',
    'quota',
    'normal',
    'QUOTAS',
    'Quota Anual · 12,00 €',
    'Regulariza via MB WAY',
    'Quota Anual Grupo 39 (12,00 €)',
    'Regulariza via MB WAY em segundos e mantém o cartão ativo',
    'A quota anual de 12,00 € é essencial para sustentar o material de bancada e as iniciativas da claque. Mantém o teu cartão digital de sócio ativo e acede ao Apoio oficial do Grupo 39.',
    'Ontem',
    false,
    true,
    false,
    'pay_quota',
    'Regularizar Quota via MB WAY'
  ),
  (
    'alert-loja-online',
    'loja',
    'normal',
    'LOJA',
    'Loja G39 já na App',
    'Cachecóis e vestuário oficial',
    'Nova Loja Online G39 já disponível na App',
    'Cachecóis, vestuário e material oficial sem sair da aplicação',
    'A Loja Oficial do Grupo 39 está agora integrada diretamente na aplicação. Explora os novos cachecóis, t-shirts e acessórios oficiais na aba Loja.',
    'Há 2 dias',
    false,
    true,
    false,
    'open_store',
    'Visitar Loja Oficial G39'
  )
on conflict (id) do nothing;

-- =====================================================================
-- Trigger automático de Web Push (INSERT ativo = true OU UPDATE false -> true)
-- Executa este bloco no SQL Editor do Supabase para disparar a Edge Function
-- `send-alert-push` sempre que criares um alerta ativo ou reativares um existente.
-- =====================================================================
create extension if not exists pg_net;

create or replace function public.notify_alertas_push()
returns trigger
language plpgsql
security definer
as $$
begin
  if (
    (tg_op = 'INSERT' and new.ativo = true)
    or (tg_op = 'UPDATE' and coalesce(old.ativo, false) = false and new.ativo = true)
  ) then
    perform net.http_post(
      url := 'https://hhmjagzoahlwuodoykyr.supabase.co/functions/v1/send-alert-push',
      headers := '{"Content-Type": "application/json"}'::jsonb,
      body := jsonb_build_object(
        'type', tg_op,
        'table', tg_table_name,
        'schema', tg_table_schema,
        'record', to_jsonb(new),
        'old_record', case when tg_op = 'UPDATE' then to_jsonb(old) else null end
      )
    );
  end if;
  return new;
end;
$$;

drop trigger if exists trigger_alertas_send_push on public.alertas;
create trigger trigger_alertas_send_push
  after insert or update on public.alertas
  for each row
  execute function public.notify_alertas_push();
