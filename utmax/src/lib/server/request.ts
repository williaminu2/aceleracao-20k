import type { NextRequest } from 'next/server'
import type { ReportFilters } from '../types'
import { accountForUserToken, type ResolvedAccount } from './store'

/** Painel: o cliente envia o access token do Supabase; sem token cai na conta demo. */
export async function resolveAccount(request: NextRequest): Promise<ResolvedAccount> {
  const header = request.headers.get('authorization')
  const token = header?.toLowerCase().startsWith('bearer ') ? header.slice(7).trim() : null
  return accountForUserToken(token)
}

const DEFAULT_DAYS = 30

export function parseFilters(searchParams: URLSearchParams): ReportFilters {
  const now = new Date()
  const to = searchParams.get('to')
    ? new Date(`${searchParams.get('to')}T23:59:59.999Z`)
    : new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 23, 59, 59, 999))

  const fromParam = searchParams.get('from')
  const from = fromParam
    ? new Date(`${fromParam}T00:00:00.000Z`)
    : new Date(Date.UTC(to.getUTCFullYear(), to.getUTCMonth(), to.getUTCDate() - (DEFAULT_DAYS - 1), 0, 0, 0, 0))

  const value = (key: string) => searchParams.get(key)?.trim() || undefined

  return {
    from: from.toISOString(),
    to: to.toISOString(),
    platform: value('platform'),
    product: value('product'),
    utmSource: value('utm_source'),
    utmCampaign: value('utm_campaign'),
    utmMedium: value('utm_medium'),
    utmContent: value('utm_content'),
    status: value('status') as ReportFilters['status'],
    includeTest: searchParams.get('includeTest') === 'true',
  }
}

export function json(data: unknown, status = 200) {
  return Response.json(data, { status })
}

export const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, x-api-token',
  'Access-Control-Max-Age': '86400',
}
