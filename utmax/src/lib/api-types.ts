import type { BreakdownRow, FunnelStage, Metrics, SeriesPoint } from './metrics'
import type { AdAccount, AdSpend, ApiCredential, Integration, Order, ReportFilters } from './types'
import type { PlatformDefinition } from './platforms'

export interface ReportResponse {
  demo: boolean
  filters: ReportFilters
  metrics: Metrics
  previous: Metrics
  series: SeriesPoint[]
  funnel: FunnelStage[]
  breakdowns: {
    utm_source: BreakdownRow[]
    utm_campaign: BreakdownRow[]
    utm_medium: BreakdownRow[]
    utm_content: BreakdownRow[]
    platform: BreakdownRow[]
    product: BreakdownRow[]
  }
  options: {
    platforms: string[]
    products: string[]
    sources: string[]
    campaigns: string[]
  }
}

export interface SalesResponse {
  demo: boolean
  total: number
  page: number
  pageSize: number
  pages: number
  summary: Metrics
  orders: Order[]
}

export interface SettingsResponse {
  demo: boolean
  persistence: boolean
  account: { id: string; name: string; pixelId: string }
  integrations: Integration[]
  credentials: ApiCredential[]
  adAccounts: AdAccount[]
  platforms: PlatformDefinition[]
}

export interface AdSpendResponse {
  demo: boolean
  filters: ReportFilters
  entries: AdSpend[]
  total: number
  byDay: { date: string; spendInCents: number }[]
}
