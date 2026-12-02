-- Tabela de subscrições Web Push (PWA Android & iOS) do Grupo 39
-- Executa este script no SQL Editor do teu projeto Supabase (hhmjagzoahlwuodoykyr).

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  endpoint text unique not null,
  p256dh text not null,
  auth text not null,
  socio_id text,
  user_agent text,
  ativo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.push_subscriptions enable row level security;

-- Permite registar/atualizar a subscrição do dispositivo a partir da app
drop policy if exists "Inserir subscricao push" on public.push_subscriptions;
create policy "Inserir subscricao push"
  on public.push_subscriptions
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Ler subscricao push" on public.push_subscriptions;
create policy "Ler subscricao push"
  on public.push_subscriptions
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Atualizar subscricao push" on public.push_subscriptions;
create policy "Atualizar subscricao push"
  on public.push_subscriptions
  for update
  to anon, authenticated
  using (true)
  with check (true);
