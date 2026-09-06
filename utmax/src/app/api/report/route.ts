import type { NextRequest } from 'next/server'
import { json, parseFilters, resolveAccount } from '@/lib/server/request'
import { listEvents, listOrders, listSpend } from '@/lib/server/store'
import { buildBreakdown, buildFunnel, buildSeries, computeMetrics } from '@/lib/metrics'

export const dynamic = 'force-dynamic'

/** Painel: métricas agregadas, série temporal, funil e quebras por UTM. */
export async function GET(request: NextRequest) {
  const { accountId, demo } = await resolveAccount(request)
  const filters = parseFilters(request.nextUrl.searchParams)

  const [orders, spend, events] = await Promise.all([
    listOrders(accountId, filters),
    listSpend(accountId, filters.from, filters.to),
    listEvents(accountId, filters.from, filters.to),
  ])

  // Período imediatamente anterior, do mesmo tamanho, para a variação percentual.
  const spanMs = new Date(filters.to).getTime() - new Date(filters.from).getTime()
  const previousTo = new Date(new Date(filters.from).getTime() - 1).toISOString()
  const previousFrom = new Date(new Date(filters.from).getTime() - spanMs - 1).toISOString()
  const previousFilters = { ...filters, from: previousFrom, to: previousTo }

  const [previousOrders, previousSpend, previousEvents] = await Promise.all([
    listOrders(accountId, previousFilters),
    listSpend(accountId, previousFrom, previousTo),
    listEvents(accountId, previousFrom, previousTo),
  ])

  const metrics = computeMetrics(orders, spend, events)
  const previous = computeMetrics(previousOrders, previousSpend, previousEvents)

  const unique = (values: (string | null)[]) =>
    [...new Set(values.filter((v): v is string => Boolean(v)))].sort()

  return json({
    demo,
    filters,
    metrics,
    previous,
    series: buildSeries(orders, spend, filters.from, filters.to),
    funnel: buildFunnel(metrics),
    breakdowns: {
      utm_source: buildBreakdown(orders, spend, 'utm_source'),
      utm_campaign: buildBreakdown(orders, spend, 'utm_campaign'),
      utm_medium: buildBreakdown(orders, spend, 'utm_medium'),
      utm_content: buildBreakdown(orders, spend, 'utm_content'),
      platform: buildBreakdown(orders, spend, 'platform'),
      product: buildBreakdown(orders, spend, 'product'),
    },
    options: {
      platforms: unique(orders.map((o) => o.platform)),
      products: unique(orders.flatMap((o) => o.products.map((p) => p.name))),
      sources: unique(orders.map((o) => o.tracking.utm_source)),
      campaigns: unique(orders.map((o) => o.tracking.utm_campaign)),
    },
  })
}
