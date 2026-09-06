import { ratio } from './format'
import { platformBySlug } from './platforms'
import type { AdSpend, Order, ReportFilters, TrackEvent } from './types'

export interface Metrics {
  // Receita
  grossRevenue: number
  netRevenue: number
  gatewayFees: number
  refundedAmount: number
  chargebackAmount: number
  pendingAmount: number
  // Custo
  adSpend: number
  profit: number
  profitMargin: number
  // Volume
  ordersCount: number
  approvedCount: number
  pendingCount: number
  refusedCount: number
  refundedCount: number
  chargebackCount: number
  uniqueCustomers: number
  // Eficiência
  roas: number
  roi: number
  cpa: number
  ticket: number
  arpu: number
  approvalRate: number
  refundRate: number
  chargebackRate: number
  // Tráfego
  visits: number
  sessions: number
  initiateCheckout: number
  clicks: number
  impressions: number
  cpc: number
  cpm: number
  ctr: number
  checkoutConversion: number
  visitConversion: number
  // Meios de pagamento
  pixGenerated: number
  pixPaid: number
  pixConversion: number
  boletoGenerated: number
  boletoPaid: number
  boletoConversion: number
  cardApproved: number
  cardRefused: number
}

export type MetricFormat = 'currency' | 'number' | 'percent' | 'multiplier'

export interface MetricDefinition {
  key: keyof Metrics
  label: string
  format: MetricFormat
  /** Explicação exibida no glossário e no tooltip do card. */
  help: string
  /** Métricas em que "quanto menor, melhor" (CPA, CPC, taxa de reembolso...). */
  lowerIsBetter?: boolean
  group: 'receita' | 'custo' | 'volume' | 'eficiencia' | 'trafego' | 'pagamento'
}

export const METRIC_CATALOG: MetricDefinition[] = [
  { key: 'netRevenue', label: 'Faturamento líquido', format: 'currency', group: 'receita', help: 'Soma do valor recebido nas vendas aprovadas, já descontadas as taxas de gateway e as comissões de terceiros.' },
  { key: 'grossRevenue', label: 'Faturamento bruto', format: 'currency', group: 'receita', help: 'Soma do valor total pago pelos clientes nas vendas aprovadas, antes de qualquer taxa.' },
  { key: 'gatewayFees', label: 'Taxas', format: 'currency', group: 'receita', lowerIsBetter: true, help: 'Total de taxas cobradas pelo gateway/plataforma nas vendas aprovadas.' },
  { key: 'pendingAmount', label: 'Valor pendente', format: 'currency', group: 'receita', help: 'Soma dos pedidos aguardando pagamento (Pix e boleto gerados que ainda não foram pagos).' },
  { key: 'refundedAmount', label: 'Reembolsos', format: 'currency', group: 'receita', lowerIsBetter: true, help: 'Valor total dos pedidos reembolsados no período.' },
  { key: 'chargebackAmount', label: 'Chargebacks', format: 'currency', group: 'receita', lowerIsBetter: true, help: 'Valor total dos pedidos com chargeback no período.' },

  { key: 'adSpend', label: 'Investimento', format: 'currency', group: 'custo', lowerIsBetter: true, help: 'Total gasto em anúncios no período, somando todas as contas de anúncio conectadas.' },
  { key: 'profit', label: 'Lucro', format: 'currency', group: 'custo', help: 'Faturamento líquido menos o investimento em anúncios, os reembolsos e os chargebacks do período.' },
  { key: 'profitMargin', label: 'Margem de lucro', format: 'percent', group: 'custo', help: 'Lucro dividido pelo faturamento líquido.' },

  { key: 'approvedCount', label: 'Vendas aprovadas', format: 'number', group: 'volume', help: 'Quantidade de pedidos com pagamento confirmado.' },
  { key: 'ordersCount', label: 'Pedidos', format: 'number', group: 'volume', help: 'Quantidade total de pedidos criados no período, em qualquer status.' },
  { key: 'pendingCount', label: 'Pendentes', format: 'number', group: 'volume', help: 'Pedidos aguardando pagamento.' },
  { key: 'refusedCount', label: 'Recusadas', format: 'number', group: 'volume', lowerIsBetter: true, help: 'Pagamentos recusados pelo emissor ou pelo antifraude.' },
  { key: 'refundedCount', label: 'Reembolsadas', format: 'number', group: 'volume', lowerIsBetter: true, help: 'Pedidos reembolsados no período.' },
  { key: 'chargebackCount', label: 'Chargebacks', format: 'number', group: 'volume', lowerIsBetter: true, help: 'Pedidos contestados pelo cliente junto à operadora do cartão.' },
  { key: 'uniqueCustomers', label: 'Clientes', format: 'number', group: 'volume', help: 'Clientes únicos (por e-mail) com pelo menos uma venda aprovada.' },

  { key: 'roas', label: 'ROAS', format: 'multiplier', group: 'eficiencia', help: 'Faturamento líquido dividido pelo investimento em anúncios. Quanto cada real investido devolveu em receita.' },
  { key: 'roi', label: 'ROI', format: 'percent', group: 'eficiencia', help: 'Lucro dividido pelo investimento em anúncios.' },
  { key: 'cpa', label: 'CPA', format: 'currency', group: 'eficiencia', lowerIsBetter: true, help: 'Custo por aquisição: investimento dividido pelo número de vendas aprovadas.' },
  { key: 'ticket', label: 'Ticket médio', format: 'currency', group: 'eficiencia', help: 'Faturamento bruto dividido pelo número de vendas aprovadas.' },
  { key: 'arpu', label: 'ARPU', format: 'currency', group: 'eficiencia', help: 'Receita líquida média por cliente único.' },
  { key: 'approvalRate', label: 'Taxa de aprovação', format: 'percent', group: 'eficiencia', help: 'Vendas aprovadas dividido por vendas aprovadas mais recusadas.' },
  { key: 'refundRate', label: 'Taxa de reembolso', format: 'percent', group: 'eficiencia', lowerIsBetter: true, help: 'Pedidos reembolsados dividido por vendas aprovadas.' },
  { key: 'chargebackRate', label: 'Taxa de chargeback', format: 'percent', group: 'eficiencia', lowerIsBetter: true, help: 'Pedidos com chargeback dividido por vendas aprovadas.' },

  { key: 'visits', label: 'Visitas', format: 'number', group: 'trafego', help: 'Pageviews registrados pelo script de rastreamento nas suas páginas.' },
  { key: 'sessions', label: 'Sessões', format: 'number', group: 'trafego', help: 'Sessões únicas de visitantes registradas pelo script.' },
  { key: 'initiateCheckout', label: 'Checkouts iniciados', format: 'number', group: 'trafego', help: 'Visitantes que chegaram ao checkout com os parâmetros de rastreamento.' },
  { key: 'clicks', label: 'Cliques', format: 'number', group: 'trafego', help: 'Cliques nos anúncios, importados das contas de anúncio.' },
  { key: 'impressions', label: 'Impressões', format: 'number', group: 'trafego', help: 'Impressões dos anúncios, importadas das contas de anúncio.' },
  { key: 'cpc', label: 'CPC', format: 'currency', group: 'trafego', lowerIsBetter: true, help: 'Custo por clique: investimento dividido pelo número de cliques.' },
  { key: 'cpm', label: 'CPM', format: 'currency', group: 'trafego', lowerIsBetter: true, help: 'Custo por mil impressões.' },
  { key: 'ctr', label: 'CTR', format: 'percent', group: 'trafego', help: 'Cliques dividido por impressões.' },
  { key: 'checkoutConversion', label: 'Conversão do checkout', format: 'percent', group: 'trafego', help: 'Vendas aprovadas dividido por checkouts iniciados.' },
  { key: 'visitConversion', label: 'Conversão da página', format: 'percent', group: 'trafego', help: 'Vendas aprovadas dividido por sessões.' },

  { key: 'pixGenerated', label: 'Pix gerados', format: 'number', group: 'pagamento', help: 'Pedidos criados com Pix como meio de pagamento.' },
  { key: 'pixPaid', label: 'Pix pagos', format: 'number', group: 'pagamento', help: 'Pedidos em Pix com pagamento confirmado.' },
  { key: 'pixConversion', label: 'Conversão do Pix', format: 'percent', group: 'pagamento', help: 'Pix pagos dividido por Pix gerados.' },
  { key: 'boletoGenerated', label: 'Boletos gerados', format: 'number', group: 'pagamento', help: 'Pedidos criados com boleto como meio de pagamento.' },
  { key: 'boletoPaid', label: 'Boletos pagos', format: 'number', group: 'pagamento', help: 'Pedidos em boleto com pagamento confirmado.' },
  { key: 'boletoConversion', label: 'Conversão do boleto', format: 'percent', group: 'pagamento', help: 'Boletos pagos dividido por boletos gerados.' },
  { key: 'cardApproved', label: 'Cartões aprovados', format: 'number', group: 'pagamento', help: 'Pedidos no cartão de crédito com pagamento confirmado.' },
  { key: 'cardRefused', label: 'Cartões recusados', format: 'number', group: 'pagamento', lowerIsBetter: true, help: 'Pedidos no cartão de crédito recusados.' },
]

export const DEFAULT_DASHBOARD_METRICS: (keyof Metrics)[] = [
  'netRevenue',
  'adSpend',
  'profit',
  'roas',
  'approvedCount',
  'cpa',
  'ticket',
  'profitMargin',
]

export function metricDefinition(key: keyof Metrics) {
  return METRIC_CATALOG.find((m) => m.key === key)
}

const EMPTY: Metrics = {
  grossRevenue: 0, netRevenue: 0, gatewayFees: 0, refundedAmount: 0, chargebackAmount: 0, pendingAmount: 0,
  adSpend: 0, profit: 0, profitMargin: 0,
  ordersCount: 0, approvedCount: 0, pendingCount: 0, refusedCount: 0, refundedCount: 0, chargebackCount: 0, uniqueCustomers: 0,
  roas: 0, roi: 0, cpa: 0, ticket: 0, arpu: 0, approvalRate: 0, refundRate: 0, chargebackRate: 0,
  visits: 0, sessions: 0, initiateCheckout: 0, clicks: 0, impressions: 0, cpc: 0, cpm: 0, ctr: 0,
  checkoutConversion: 0, visitConversion: 0,
  pixGenerated: 0, pixPaid: 0, pixConversion: 0, boletoGenerated: 0, boletoPaid: 0, boletoConversion: 0,
  cardApproved: 0, cardRefused: 0,
}

export function computeMetrics(orders: Order[], spend: AdSpend[], events: TrackEvent[] = []): Metrics {
  const m: Metrics = { ...EMPTY }
  const customers = new Set<string>()
  const sessions = new Set<string>()

  for (const o of orders) {
    m.ordersCount++
    const net = o.userCommissionInCents

    if (o.paymentMethod === 'pix') m.pixGenerated++
    if (o.paymentMethod === 'boleto') m.boletoGenerated++

    switch (o.status) {
      case 'paid':
        m.approvedCount++
        m.grossRevenue += o.totalPriceInCents
        m.netRevenue += net
        m.gatewayFees += o.gatewayFeeInCents
        if (o.customer.email) customers.add(o.customer.email.toLowerCase())
        if (o.paymentMethod === 'pix') m.pixPaid++
        if (o.paymentMethod === 'boleto') m.boletoPaid++
        if (o.paymentMethod === 'credit_card') m.cardApproved++
        break
      case 'waiting_payment':
        m.pendingCount++
        m.pendingAmount += o.totalPriceInCents
        break
      case 'refused':
        m.refusedCount++
        if (o.paymentMethod === 'credit_card') m.cardRefused++
        break
      case 'refunded':
        m.refundedCount++
        m.refundedAmount += o.totalPriceInCents
        break
      case 'chargedback':
        m.chargebackCount++
        m.chargebackAmount += o.totalPriceInCents
        break
    }
  }

  for (const s of spend) {
    m.adSpend += s.spendInCents
    m.clicks += s.clicks
    m.impressions += s.impressions
  }

  for (const e of events) {
    if (e.type === 'pageview') m.visits++
    if (e.type === 'initiate_checkout') m.initiateCheckout++
    sessions.add(e.sessionId)
  }

  m.sessions = sessions.size
  m.uniqueCustomers = customers.size
  m.profit = m.netRevenue - m.adSpend - m.refundedAmount - m.chargebackAmount
  m.profitMargin = ratio(m.profit, m.netRevenue)
  m.roas = ratio(m.netRevenue, m.adSpend)
  m.roi = ratio(m.profit, m.adSpend)
  m.cpa = ratio(m.adSpend, m.approvedCount)
  m.ticket = ratio(m.grossRevenue, m.approvedCount)
  m.arpu = ratio(m.netRevenue, m.uniqueCustomers)
  m.approvalRate = ratio(m.approvedCount, m.approvedCount + m.refusedCount)
  m.refundRate = ratio(m.refundedCount, m.approvedCount)
  m.chargebackRate = ratio(m.chargebackCount, m.approvedCount)
  m.pixConversion = ratio(m.pixPaid, m.pixGenerated)
  m.boletoConversion = ratio(m.boletoPaid, m.boletoGenerated)
  m.cpc = ratio(m.adSpend, m.clicks)
  m.cpm = ratio(m.adSpend * 1000, m.impressions)
  m.ctr = ratio(m.clicks, m.impressions)
  m.checkoutConversion = ratio(m.approvedCount, m.initiateCheckout)
  m.visitConversion = ratio(m.approvedCount, m.sessions)

  return m
}

export interface SeriesPoint {
  date: string
  netRevenue: number
  adSpend: number
  profit: number
  approvedCount: number
}

export function buildSeries(
  orders: Order[],
  spend: AdSpend[],
  from: string,
  to: string,
): SeriesPoint[] {
  const days = new Map<string, SeriesPoint>()
  const start = new Date(from)
  const end = new Date(to)

  for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    const key = d.toISOString().slice(0, 10)
    days.set(key, { date: key, netRevenue: 0, adSpend: 0, profit: 0, approvedCount: 0 })
  }

  for (const o of orders) {
    const key = (o.approvedAt ?? o.createdAt).slice(0, 10)
    const point = days.get(key)
    if (!point) continue
    if (o.status === 'paid') {
      point.netRevenue += o.userCommissionInCents
      point.approvedCount++
    }
    if (o.status === 'refunded' || o.status === 'chargedback') {
      point.netRevenue -= o.totalPriceInCents
    }
  }

  for (const s of spend) {
    const point = days.get(s.date)
    if (point) point.adSpend += s.spendInCents
  }

  for (const point of days.values()) point.profit = point.netRevenue - point.adSpend

  return [...days.values()].sort((a, b) => a.date.localeCompare(b.date))
}

export type BreakdownDimension =
  | 'utm_source'
  | 'utm_campaign'
  | 'utm_medium'
  | 'utm_content'
  | 'utm_term'
  | 'platform'
  | 'product'

export interface BreakdownRow {
  key: string
  label: string
  metrics: Metrics
}

/**
 * As macros das plataformas entregam "nome|id" — e o nome pode conter "|".
 * O id é sempre o último trecho.
 */
export function utmLabel(raw: string | null | undefined) {
  if (!raw) return 'Sem atribuição'
  const cut = raw.lastIndexOf('|')
  const name = cut === -1 ? raw : raw.slice(0, cut)
  return name.trim() || raw
}

export function utmId(raw: string | null | undefined) {
  if (!raw) return null
  const cut = raw.lastIndexOf('|')
  if (cut === -1) return null
  return raw.slice(cut + 1).trim() || null
}

function orderKeys(order: Order, dimension: BreakdownDimension): string[] {
  switch (dimension) {
    case 'platform':
      return [order.platform]
    case 'product':
      return order.products.length ? order.products.map((p) => p.name) : ['Sem produto']
    default:
      return [order.tracking[dimension] ?? '']
  }
}

function spendKey(entry: AdSpend, dimension: BreakdownDimension): string {
  switch (dimension) {
    case 'utm_source':
      return providerToSource(entry.provider)
    case 'utm_campaign':
      return entry.campaignName ? `${entry.campaignName}|${entry.campaignId ?? ''}` : ''
    case 'utm_medium':
      return entry.adsetName ? `${entry.adsetName}|${entry.adsetId ?? ''}` : ''
    case 'utm_content':
      return entry.adName ? `${entry.adName}|${entry.adId ?? ''}` : ''
    default:
      return ''
  }
}

export function providerToSource(provider: string) {
  switch (provider) {
    case 'facebook':
      return 'FB'
    case 'google':
      return 'GOOGLE'
    case 'tiktok':
      return 'TIKTOK'
    case 'kwai':
      return 'KWAI'
    default:
      return provider.toUpperCase()
  }
}

/**
 * Chave de agrupamento. Nas dimensões de UTM o id manda: assim o gasto continua
 * casando com as vendas mesmo depois de renomear a campanha no gerenciador.
 */
function groupKey(raw: string, dimension: BreakdownDimension) {
  if (!dimension.startsWith('utm')) return raw
  return utmId(raw) ?? utmLabel(raw)
}

export function buildBreakdown(
  orders: Order[],
  spend: AdSpend[],
  dimension: BreakdownDimension,
): BreakdownRow[] {
  const groups = new Map<string, { label: string; orders: Order[]; spend: AdSpend[] }>()

  const group = (raw: string) => {
    const key = groupKey(raw, dimension)
    let entry = groups.get(key)
    if (!entry) {
      entry = {
        label: dimension.startsWith('utm')
          ? utmLabel(raw)
          : dimension === 'platform'
            ? (platformBySlug(raw)?.name ?? raw)
            : raw || 'Sem atribuição',
        orders: [],
        spend: [],
      }
      groups.set(key, entry)
    }
    return entry
  }

  for (const order of orders) {
    for (const raw of orderKeys(order, dimension)) group(raw).orders.push(order)
  }

  for (const entry of spend) {
    // O investimento só é atribuível às dimensões de UTM: produto e plataforma
    // de checkout não existem no gerenciador de anúncios.
    const raw = spendKey(entry, dimension)
    if (!raw) continue
    group(raw).spend.push(entry)
  }

  return [...groups.entries()]
    .map(([key, entry]) => ({
      key,
      label: entry.label,
      metrics: computeMetrics(entry.orders, entry.spend),
    }))
    .sort((a, b) => b.metrics.netRevenue - a.metrics.netRevenue)
}

export interface FunnelStage {
  label: string
  value: number
}

export function buildFunnel(metrics: Metrics): FunnelStage[] {
  return [
    { label: 'Cliques no anúncio', value: metrics.clicks },
    { label: 'Visitas na página', value: metrics.visits },
    { label: 'Checkouts iniciados', value: metrics.initiateCheckout },
    { label: 'Pedidos gerados', value: metrics.ordersCount },
    { label: 'Vendas aprovadas', value: metrics.approvedCount },
  ]
}

export function matchesFilters(order: Order, filters: ReportFilters) {
  if (!filters.includeTest && order.isTest) return false
  if (filters.platform && order.platform !== filters.platform) return false
  if (filters.status && order.status !== filters.status) return false
  if (filters.utmSource && order.tracking.utm_source !== filters.utmSource) return false
  if (filters.utmCampaign && order.tracking.utm_campaign !== filters.utmCampaign) return false
  if (filters.utmMedium && order.tracking.utm_medium !== filters.utmMedium) return false
  if (filters.utmContent && order.tracking.utm_content !== filters.utmContent) return false
  if (filters.product && !order.products.some((p) => p.name === filters.product)) return false

  const reference = order.approvedAt ?? order.createdAt
  if (reference < filters.from || reference > filters.to) return false
  return true
}
