import type { NextRequest } from 'next/server'
import { json, parseFilters, resolveAccount } from '@/lib/server/request'
import { listSpend, saveAdSpend } from '@/lib/server/store'
import type { AdProvider, AdSpend } from '@/lib/types'

export const dynamic = 'force-dynamic'

const PROVIDERS: AdProvider[] = ['facebook', 'google', 'tiktok', 'kwai', 'outro']

export async function GET(request: NextRequest) {
  const { accountId, demo } = await resolveAccount(request)
  const filters = parseFilters(request.nextUrl.searchParams)
  const spend = await listSpend(accountId, filters.from, filters.to)

  const byDay = new Map<string, number>()
  for (const entry of spend) {
    byDay.set(entry.date, (byDay.get(entry.date) ?? 0) + entry.spendInCents)
  }

  return json({
    demo,
    filters,
    entries: [...spend].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 500),
    total: spend.reduce((sum, e) => sum + e.spendInCents, 0),
    byDay: [...byDay.entries()].map(([date, spendInCents]) => ({ date, spendInCents })).sort((a, b) => a.date.localeCompare(b.date)),
  })
}

/**
 * Lançamento de investimento em anúncios (manual ou importação em lote).
 * Aceita `{ entries: [...] }` no formato de AdSpend sem id/accountId.
 */
export async function POST(request: NextRequest) {
  const { accountId, demo } = await resolveAccount(request)

  let body: { entries?: Partial<AdSpend>[] }
  try {
    body = await request.json()
  } catch {
    return json({ message: 'JSON inválido.' }, 400)
  }

  if (!Array.isArray(body.entries) || body.entries.length === 0) {
    return json({ message: 'Envie ao menos um lançamento em "entries".' }, 422)
  }

  const errors: string[] = []
  const entries = body.entries.map((entry, index) => {
    if (!entry.date || !/^\d{4}-\d{2}-\d{2}$/.test(entry.date)) {
      errors.push(`Lançamento ${index + 1}: data inválida (use YYYY-MM-DD).`)
    }
    if (entry.spendInCents === undefined || Number.isNaN(Number(entry.spendInCents))) {
      errors.push(`Lançamento ${index + 1}: spendInCents é obrigatório.`)
    }
    const provider = PROVIDERS.includes(entry.provider as AdProvider) ? (entry.provider as AdProvider) : 'outro'

    return {
      provider,
      adAccountId: entry.adAccountId ?? `manual-${provider}`,
      date: entry.date as string,
      campaignId: entry.campaignId ?? null,
      campaignName: entry.campaignName ?? null,
      adsetId: entry.adsetId ?? null,
      adsetName: entry.adsetName ?? null,
      adId: entry.adId ?? null,
      adName: entry.adName ?? null,
      spendInCents: Math.round(Number(entry.spendInCents ?? 0)),
      impressions: Number(entry.impressions ?? 0),
      clicks: Number(entry.clicks ?? 0),
    }
  })

  if (errors.length) return json({ message: 'Lançamentos inválidos.', errors }, 422)

  const result = await saveAdSpend(accountId, entries)
  return json({ demo, ...result })
}
