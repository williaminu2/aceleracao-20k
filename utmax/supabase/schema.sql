-- ---------------------------------------------------------------------------
-- UTMax — rastreamento de vendas por UTM
-- Rode este arquivo no SQL Editor do Supabase.
-- ---------------------------------------------------------------------------

create extension if not exists pgcrypto;

-- Conta/operação. Cada usuário tem uma, criada no primeiro acesso ao painel.
create table if not exists utmax_accounts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  name text not null default 'Minha operação',
  pixel_id text not null unique default 'px_' || encode(gen_random_bytes(9), 'hex'),
  created_at timestamptz not null default now(),
  unique (owner_id)
);

-- Credenciais da API pública de vendas (header x-api-token).
create table if not exists utmax_api_credentials (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references utmax_accounts (id) on delete cascade,
  name text not null,
  token text not null unique,
  created_at timestamptz not null default now(),
  last_used_at timestamptz
);

-- Webhooks por plataforma de checkout.
create table if not exists utmax_integrations (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references utmax_accounts (id) on delete cascade,
  platform text not null,
  token text not null unique,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  last_event_at timestamptz,
  unique (account_id, platform)
);

-- Pedidos normalizados. O mesmo pedido é atualizado a cada mudança de status.
create table if not exists utmax_orders (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references utmax_accounts (id) on delete cascade,
  order_id text not null,
  platform text not null,
  payment_method text not null,
  status text not null check (status in ('waiting_payment', 'paid', 'refused', 'refunded', 'chargedback')),
  created_at_platform timestamptz not null,
  approved_at timestamptz,
  refunded_at timestamptz,
  customer_name text,
  customer_email text,
  customer_phone text,
  customer_document text,
  customer_country text default 'BR',
  customer_ip text,
  products jsonb not null default '[]'::jsonb,
  utm_source text,
  utm_campaign text,
  utm_medium text,
  utm_content text,
  utm_term text,
  src text,
  sck text,
  total_price_cents integer not null default 0,
  gateway_fee_cents integer not null default 0,
  user_commission_cents integer not null default 0,
  currency text not null default 'BRL',
  is_test boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (account_id, platform, order_id)
);

create index if not exists utmax_orders_account_date_idx
  on utmax_orders (account_id, created_at_platform desc);
create index if not exists utmax_orders_campaign_idx
  on utmax_orders (account_id, utm_campaign);
create index if not exists utmax_orders_status_idx
  on utmax_orders (account_id, status);

-- Eventos de tráfego enviados pelo script (utmax.js).
create table if not exists utmax_events (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references utmax_accounts (id) on delete cascade,
  type text not null check (type in ('pageview', 'view_content', 'initiate_checkout', 'lead', 'click')),
  visitor_id text not null,
  session_id text not null,
  url text,
  referrer text,
  utm_source text,
  utm_campaign text,
  utm_medium text,
  utm_content text,
  utm_term text,
  src text,
  sck text,
  fbclid text,
  gclid text,
  ttclid text,
  created_at timestamptz not null default now()
);

create index if not exists utmax_events_account_date_idx
  on utmax_events (account_id, created_at desc);

-- Contas de anúncio conectadas.
create table if not exists utmax_ad_accounts (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references utmax_accounts (id) on delete cascade,
  provider text not null check (provider in ('facebook', 'google', 'tiktok', 'kwai', 'outro')),
  external_id text not null,
  name text not null,
  currency text not null default 'BRL',
  status text not null default 'active' check (status in ('active', 'paused', 'disconnected')),
  created_at timestamptz not null default now(),
  unique (account_id, provider, external_id)
);

-- Investimento diário por campanha/conjunto/anúncio.
create table if not exists utmax_ad_spend (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references utmax_accounts (id) on delete cascade,
  provider text not null,
  ad_account_id text not null,
  date date not null,
  campaign_id text,
  campaign_name text,
  adset_id text,
  adset_name text,
  ad_id text,
  ad_name text,
  spend_cents integer not null default 0,
  impressions integer not null default 0,
  clicks integer not null default 0,
  created_at timestamptz not null default now()
);

-- Índice único usado pelo upsert (colunas nulas viram string vazia).
create unique index if not exists utmax_ad_spend_unique_idx on utmax_ad_spend (
  account_id,
  ad_account_id,
  date,
  coalesce(campaign_id, ''),
  coalesce(adset_id, ''),
  coalesce(ad_id, '')
);

create index if not exists utmax_ad_spend_account_date_idx on utmax_ad_spend (account_id, date desc);

-- Dashboards personalizados (quais métricas aparecem em cada painel).
create table if not exists utmax_dashboards (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references utmax_accounts (id) on delete cascade,
  name text not null,
  metrics jsonb not null default '[]'::jsonb,
  filters jsonb not null default '{}'::jsonb,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- RLS: o usuário só enxerga os dados da própria conta.
-- A escrita dos webhooks acontece pela service role, que ignora estas regras.
-- ---------------------------------------------------------------------------

alter table utmax_accounts enable row level security;
alter table utmax_api_credentials enable row level security;
alter table utmax_integrations enable row level security;
alter table utmax_orders enable row level security;
alter table utmax_events enable row level security;
alter table utmax_ad_accounts enable row level security;
alter table utmax_ad_spend enable row level security;
alter table utmax_dashboards enable row level security;

drop policy if exists "utmax_accounts_owner" on utmax_accounts;
create policy "utmax_accounts_owner" on utmax_accounts
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

do $$
declare
  child text;
begin
  foreach child in array array[
    'utmax_api_credentials',
    'utmax_integrations',
    'utmax_orders',
    'utmax_events',
    'utmax_ad_accounts',
    'utmax_ad_spend',
    'utmax_dashboards'
  ] loop
    execute format('drop policy if exists "%s_owner" on %I', child, child);
    execute format(
      'create policy "%s_owner" on %I for all using (exists (select 1 from utmax_accounts a where a.id = %I.account_id and a.owner_id = auth.uid())) with check (exists (select 1 from utmax_accounts a where a.id = %I.account_id and a.owner_id = auth.uid()))',
      child, child, child, child
    );
  end loop;
end $$;
