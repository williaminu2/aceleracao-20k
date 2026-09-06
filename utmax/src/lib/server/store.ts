// Somente servidor: usa a service role key, que nunca pode chegar ao navegador.
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type {
  AdAccount,
  AdSpend,
  ApiCredential,
  Integration,
  Order,
  OrderPayload,
  ReportFilters,
  TrackEvent,
} from '../types'
import { matchesFilters } from '../metrics'
import {
  DEMO_ACCOUNT_ID,
  DEMO_AD_ACCOUNTS,
  DEMO_CREDENTIALS,
  DEMO_INTEGRATIONS,
  DEMO_PIXEL_ID,
  demoData,
} from '../demo'

/* -------------------------------------------------------------------------- */
/* Conexão                                                                     */
/* -------------------------------------------------------------------------- */

let client: SupabaseClient | null = null

export function isConfigured() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  return Boolean(url && key && url !== 'sua_url_aqui')
}

/**
 * Cliente com service role: os webhooks chegam sem sessão de usuário, então a
 * escrita acontece fora do RLS. Nunca deve ser exposto ao navegador.
 */
function admin(): SupabaseClient {
  if (!isConfigured()) throw new Error('Supabase não configurado para o módulo de rastreamento')
  if (!client) {
    client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL as string,
      process.env.SUPABASE_SERVICE_ROLE_KEY as string,
      { auth: { persistSession: false, autoRefreshToken: false } },
    )
  }
  return client
}

export const DEMO_MODE_MESSAGE =
  'Modo demonstração: configure NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY para gravar dados reais.'

/* -------------------------------------------------------------------------- */
/* Contas                                                                      */
/* -------------------------------------------------------------------------- */

export interface ResolvedAccount {
  accountId: string
  demo: boolean
}

/** Conta do usuário logado, criada na primeira visita ao painel. */
export async function accountForUserToken(accessToken: string | null): Promise<ResolvedAccount> {
  if (!isConfigured() || !accessToken) return { accountId: DEMO_ACCOUNT_ID, demo: true }

  const supabase = admin()
  const { data: userData, error } = await supabase.auth.getUser(accessToken)
  if (error || !userData.user) return { accountId: DEMO_ACCOUNT_ID, demo: true }

  const ownerId = userData.user.id
  const { data: existing } = await supabase
    .from('utmax_accounts')
    .select('id')
    .eq('owner_id', ownerId)
    .maybeSingle()

  if (existing?.id) return { accountId: existing.id, demo: false }

  const { data: created, error: createError } = await supabase
    .from('utmax_accounts')
    .insert({ owner_id: ownerId, name: userData.user.email ?? 'Minha operação' })
    .select('id')
    .single()

  if (createError || !created) return { accountId: DEMO_ACCOUNT_ID, demo: true }
  return { accountId: created.id, demo: false }
}

export interface AccountInfo {
  id: string
  name: string
  pixelId: string
}

export async function getAccountInfo(accountId: string): Promise<AccountInfo> {
  if (!isConfigured() || accountId === DEMO_ACCOUNT_ID) {
    return { id: DEMO_ACCOUNT_ID, name: 'Operação demonstração', pixelId: DEMO_PIXEL_ID }
  }

  const { data } = await admin()
    .from('utmax_accounts')
    .select('id, name, pixel_id')
    .eq('id', accountId)
    .maybeSingle()

  if (!data) return { id: accountId, name: 'Minha operação', pixelId: '' }
  return { id: data.id, name: data.name ?? 'Minha operação', pixelId: data.pixel_id ?? '' }
}

/** Conta dona de um token de API (header x-api-token). */
export async function accountForApiToken(token: string): Promise<string | null> {
  if (!isConfigured()) return token === DEMO_CREDENTIALS[0].token ? DEMO_ACCOUNT_ID : null

  const { data } = await admin()
    .from('utmax_api_credentials')
    .select('id, account_id')
    .eq('token', token)
    .maybeSingle()

  if (!data) return null
  await admin()
    .from('utmax_api_credentials')
    .update({ last_used_at: new Date().toISOString() })
    .eq('id', data.id)
  return data.account_id as string
}

/** Conta dona de um pixel (script de rastreamento nas páginas de venda). */
export async function accountForPixelId(pixelId: string): Promise<string | null> {
  if (!isConfigured()) return pixelId === DEMO_PIXEL_ID ? DEMO_ACCOUNT_ID : null

  const { data } = await admin()
    .from('utmax_accounts')
    .select('id')
    .eq('pixel_id', pixelId)
    .maybeSingle()

  return (data?.id as string) ?? null
}

/** Conta dona de um token de webhook (último segmento da URL). */
export async function accountForWebhookToken(platform: string, token: string): Promise<string | null> {
  if (!isConfigured()) {
    return DEMO_INTEGRATIONS.some((i) => i.platform === platform && i.token === token)
      ? DEMO_ACCOUNT_ID
      : null
  }

  const { data } = await admin()
    .from('utmax_integrations')
    .select('id, account_id, enabled')
    .eq('platform', platform)
    .eq('token', token)
    .maybeSingle()

  if (!data || data.enabled === false) return null
  await admin()
    .from('utmax_integrations')
    .update({ last_event_at: new Date().toISOString() })
    .eq('id', data.id)
  return data.account_id as string
}

/* -------------------------------------------------------------------------- */
/* Escrita                                                                     */
/* -------------------------------------------------------------------------- */

/** Grava (ou atualiza) um pedido. O mesmo pedido chega várias vezes conforme o status muda. */
export async function saveOrder(accountId: string, payload: OrderPayload) {
  if (!isConfigured()) return { stored: false, reason: DEMO_MODE_MESSAGE }

  const row = {
    account_id: accountId,
    order_id: payload.orderId,
    platform: payload.platform,
    payment_method: payload.paymentMethod,
    status: payload.status,
    created_at_platform: payload.createdAt,
    approved_at: payload.approvedDate ?? null,
    refunded_at: payload.refundedAt ?? null,
    customer_name: payload.customer.name,
    customer_email: payload.customer.email,
    customer_phone: payload.customer.phone,
    customer_document: payload.customer.document,
    customer_country: payload.customer.country ?? 'BR',
    customer_ip: payload.customer.ip,
    products: payload.products,
    utm_source: payload.trackingParameters.utm_source,
    utm_campaign: payload.trackingParameters.utm_campaign,
    utm_medium: payload.trackingParameters.utm_medium,
    utm_content: payload.trackingParameters.utm_content,
    utm_term: payload.trackingParameters.utm_term,
    src: payload.trackingParameters.src,
    sck: payload.trackingParameters.sck,
    total_price_cents: payload.commission.totalPriceInCents,
    gateway_fee_cents: payload.commission.gatewayFeeInCents,
    user_commission_cents: payload.commission.userCommissionInCents,
    currency: payload.commission.currency,
    is_test: payload.isTest ?? false,
    updated_at: new Date().toISOString(),
  }

  const { error } = await admin()
    .from('utmax_orders')
    .upsert(row, { onConflict: 'account_id,platform,order_id' })

  if (error) throw new Error(error.message)
  return { stored: true }
}

export async function saveEvent(accountId: string, event: Omit<TrackEvent, 'id' | 'accountId'>) {
  if (!isConfigured()) return { stored: false, reason: DEMO_MODE_MESSAGE }

  const { error } = await admin().from('utmax_events').insert({
    account_id: accountId,
    type: event.type,
    visitor_id: event.visitorId,
    session_id: event.sessionId,
    url: event.url,
    referrer: event.referrer,
    utm_source: event.tracking.utm_source,
    utm_campaign: event.tracking.utm_campaign,
    utm_medium: event.tracking.utm_medium,
    utm_content: event.tracking.utm_content,
    utm_term: event.tracking.utm_term,
    src: event.tracking.src,
    sck: event.tracking.sck,
    fbclid: event.fbclid,
    gclid: event.gclid,
    ttclid: event.ttclid,
    created_at: event.createdAt,
  })

  if (error) throw new Error(error.message)
  return { stored: true }
}

export async function saveAdSpend(accountId: string, entries: Omit<AdSpend, 'id' | 'accountId'>[]) {
  if (!isConfigured()) return { stored: false, reason: DEMO_MODE_MESSAGE }

  const rows = entries.map((e) => ({
    account_id: accountId,
    provider: e.provider,
    ad_account_id: e.adAccountId,
    date: e.date,
    campaign_id: e.campaignId,
    campaign_name: e.campaignName,
    adset_id: e.adsetId,
    adset_name: e.adsetName,
    ad_id: e.adId,
    ad_name: e.adName,
    spend_cents: e.spendInCents,
    impressions: e.impressions,
    clicks: e.clicks,
  }))

  const { error } = await admin()
    .from('utmax_ad_spend')
    .upsert(rows, { onConflict: 'account_id,ad_account_id,date,campaign_id,adset_id,ad_id' })

  if (error) throw new Error(error.message)
  return { stored: true, count: rows.length }
}

/* -------------------------------------------------------------------------- */
/* Leitura                                                                     */
/* -------------------------------------------------------------------------- */

/* eslint-disable @typescript-eslint/no-explicit-any */
function rowToOrder(row: any): Order {
  return {
    id: row.id,
    accountId: row.account_id,
    orderId: row.order_id,
    platform: row.platform,
    paymentMethod: row.payment_method,
    status: row.status,
    createdAt: row.created_at_platform,
    approvedAt: row.approved_at,
    refundedAt: row.refunded_at,
    customer: {
      name: row.customer_name,
      email: row.customer_email,
      phone: row.customer_phone,
      document: row.customer_document,
      country: row.customer_country,
      ip: row.customer_ip,
    },
    products: row.products ?? [],
    tracking: {
      src: row.src,
      sck: row.sck,
      utm_source: row.utm_source,
      utm_campaign: row.utm_campaign,
      utm_medium: row.utm_medium,
      utm_content: row.utm_content,
      utm_term: row.utm_term,
    },
    totalPriceInCents: row.total_price_cents,
    gatewayFeeInCents: row.gateway_fee_cents,
    userCommissionInCents: row.user_commission_cents,
    currency: row.currency,
    isTest: row.is_test,
  }
}

function rowToSpend(row: any): AdSpend {
  return {
    id: row.id,
    accountId: row.account_id,
    provider: row.provider,
    adAccountId: row.ad_account_id,
    date: row.date,
    campaignId: row.campaign_id,
    campaignName: row.campaign_name,
    adsetId: row.adset_id,
    adsetName: row.adset_name,
    adId: row.ad_id,
    adName: row.ad_name,
    spendInCents: row.spend_cents,
    impressions: row.impressions ?? 0,
    clicks: row.clicks ?? 0,
  }
}

function rowToEvent(row: any): TrackEvent {
  return {
    id: row.id,
    accountId: row.account_id,
    type: row.type,
    visitorId: row.visitor_id,
    sessionId: row.session_id,
    url: row.url,
    referrer: row.referrer,
    tracking: {
      src: row.src,
      sck: row.sck,
      utm_source: row.utm_source,
      utm_campaign: row.utm_campaign,
      utm_medium: row.utm_medium,
      utm_content: row.utm_content,
      utm_term: row.utm_term,
    },
    fbclid: row.fbclid,
    gclid: row.gclid,
    ttclid: row.ttclid,
    createdAt: row.created_at,
  }
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export async function listOrders(accountId: string, filters: ReportFilters): Promise<Order[]> {
  if (!isConfigured() || accountId === DEMO_ACCOUNT_ID) {
    return demoData().orders.filter((o) => matchesFilters(o, filters))
  }

  const { data, error } = await admin()
    .from('utmax_orders')
    .select('*')
    .eq('account_id', accountId)
    .gte('created_at_platform', filters.from)
    .lte('created_at_platform', filters.to)
    .order('created_at_platform', { ascending: false })
    .limit(20000)

  if (error) throw new Error(error.message)
  return (data ?? []).map(rowToOrder).filter((o) => matchesFilters(o, filters))
}

export async function listSpend(accountId: string, from: string, to: string): Promise<AdSpend[]> {
  if (!isConfigured() || accountId === DEMO_ACCOUNT_ID) {
    return demoData().spend.filter((s) => s.date >= from.slice(0, 10) && s.date <= to.slice(0, 10))
  }

  const { data, error } = await admin()
    .from('utmax_ad_spend')
    .select('*')
    .eq('account_id', accountId)
    .gte('date', from.slice(0, 10))
    .lte('date', to.slice(0, 10))
    .limit(20000)

  if (error) throw new Error(error.message)
  return (data ?? []).map(rowToSpend)
}

export async function listEvents(accountId: string, from: string, to: string): Promise<TrackEvent[]> {
  if (!isConfigured() || accountId === DEMO_ACCOUNT_ID) {
    return demoData().events.filter((e) => e.createdAt >= from && e.createdAt <= to)
  }

  const { data, error } = await admin()
    .from('utmax_events')
    .select('*')
    .eq('account_id', accountId)
    .gte('created_at', from)
    .lte('created_at', to)
    .limit(50000)

  if (error) throw new Error(error.message)
  return (data ?? []).map(rowToEvent)
}

export async function listIntegrations(accountId: string): Promise<Integration[]> {
  if (!isConfigured() || accountId === DEMO_ACCOUNT_ID) return DEMO_INTEGRATIONS

  const { data, error } = await admin()
    .from('utmax_integrations')
    .select('*')
    .eq('account_id', accountId)

  if (error) throw new Error(error.message)
  /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
  return (data ?? []).map((row: any) => ({
    id: row.id,
    accountId: row.account_id,
    platform: row.platform,
    token: row.token,
    enabled: row.enabled,
    createdAt: row.created_at,
    lastEventAt: row.last_event_at,
  }))
}

export async function listCredentials(accountId: string): Promise<ApiCredential[]> {
  if (!isConfigured() || accountId === DEMO_ACCOUNT_ID) return DEMO_CREDENTIALS

  const { data, error } = await admin()
    .from('utmax_api_credentials')
    .select('*')
    .eq('account_id', accountId)

  if (error) throw new Error(error.message)
  /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
  return (data ?? []).map((row: any) => ({
    id: row.id,
    accountId: row.account_id,
    name: row.name,
    token: row.token,
    createdAt: row.created_at,
    lastUsedAt: row.last_used_at,
  }))
}

export async function listAdAccounts(accountId: string): Promise<AdAccount[]> {
  if (!isConfigured() || accountId === DEMO_ACCOUNT_ID) return DEMO_AD_ACCOUNTS

  const { data, error } = await admin()
    .from('utmax_ad_accounts')
    .select('*')
    .eq('account_id', accountId)

  if (error) throw new Error(error.message)
  /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
  return (data ?? []).map((row: any) => ({
    id: row.id,
    accountId: row.account_id,
    provider: row.provider,
    externalId: row.external_id,
    name: row.name,
    currency: row.currency,
    status: row.status,
  }))
}

export function newToken(prefix: string) {
  const bytes = new Uint8Array(18)
  crypto.getRandomValues(bytes)
  const body = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  return `${prefix}_${body}`
}

export async function createIntegration(accountId: string, platform: string): Promise<Integration> {
  const token = newToken('whk')
  if (!isConfigured() || accountId === DEMO_ACCOUNT_ID) {
    return {
      id: `demo-${platform}`,
      accountId,
      platform,
      token,
      enabled: true,
      createdAt: new Date().toISOString(),
      lastEventAt: null,
    }
  }

  const { data, error } = await admin()
    .from('utmax_integrations')
    .insert({ account_id: accountId, platform, token, enabled: true })
    .select('*')
    .single()

  if (error) throw new Error(error.message)
  return {
    id: data.id,
    accountId: data.account_id,
    platform: data.platform,
    token: data.token,
    enabled: data.enabled,
    createdAt: data.created_at,
    lastEventAt: data.last_event_at,
  }
}

export async function createCredential(accountId: string, name: string): Promise<ApiCredential> {
  const token = newToken('utmax')
  if (!isConfigured() || accountId === DEMO_ACCOUNT_ID) {
    return { id: 'demo-cred', accountId, name, token, createdAt: new Date().toISOString(), lastUsedAt: null }
  }

  const { data, error } = await admin()
    .from('utmax_api_credentials')
    .insert({ account_id: accountId, name, token })
    .select('*')
    .single()

  if (error) throw new Error(error.message)
  return {
    id: data.id,
    accountId: data.account_id,
    name: data.name,
    token: data.token,
    createdAt: data.created_at,
    lastUsedAt: data.last_used_at,
  }
}
