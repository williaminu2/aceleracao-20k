'use client'

import { useState } from 'react'
import { Plus, Upload } from 'lucide-react'
import { useFilters } from '@/components/FiltersContext'
import { useApi } from '@/components/useReport'
import { PeriodFilter } from '@/components/PeriodFilter'
import { Card, DemoBanner, SectionTitle, Skeleton } from '@/components/Primitives'
import { apiPost } from '@/lib/client'
import { brl, num } from '@/lib/format'
import type { AdSpendResponse, SettingsResponse } from '@/lib/api-types'
import type { AdProvider } from '@/lib/types'

const PROVIDER_LABEL: Record<AdProvider, string> = {
  facebook: 'Meta Ads',
  google: 'Google Ads',
  tiktok: 'TikTok Ads',
  kwai: 'Kwai Ads',
  outro: 'Outro',
}

const today = () => new Date().toISOString().slice(0, 10)

export default function ContasDeAnuncioPage() {
  const filters = useFilters()
  const spend = useApi<AdSpendResponse>(`/api/ad-spend?${filters.query}`)
  const settings = useApi<SettingsResponse>('/api/settings')

  const [form, setForm] = useState({
    provider: 'facebook' as AdProvider,
    date: today(),
    campaignName: '',
    adsetName: '',
    adName: '',
    amount: '',
    clicks: '',
    impressions: '',
  })
  const [csv, setCsv] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function submitManual(event: React.FormEvent) {
    event.preventDefault()
    setSaving(true)
    setMessage(null)
    try {
      const response = await apiPost<{ stored: boolean; reason?: string }>('/api/ad-spend', {
        entries: [
          {
            provider: form.provider,
            date: form.date,
            campaignName: form.campaignName || null,
            adsetName: form.adsetName || null,
            adName: form.adName || null,
            spendInCents: Math.round(Number(form.amount.replace(',', '.')) * 100),
            clicks: Number(form.clicks || 0),
            impressions: Number(form.impressions || 0),
          },
        ],
      })
      setMessage(response.stored ? 'Investimento lançado.' : (response.reason ?? 'Lançamento validado em modo demonstração.'))
      spend.reload()
    } catch (error) {
      setMessage((error as Error).message)
    } finally {
      setSaving(false)
    }
  }

  /** CSV: data;plataforma;campanha;conjunto;anuncio;gasto;cliques;impressoes */
  async function submitCsv(event: React.FormEvent) {
    event.preventDefault()
    setSaving(true)
    setMessage(null)
    try {
      const entries = csv
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line && !line.toLowerCase().startsWith('data'))
        .map((line) => {
          const [date, provider, campaignName, adsetName, adName, amount, clicks, impressions] = line
            .split(/[;,\t]/)
            .map((cell) => cell.trim())
          return {
            date,
            provider: (provider || 'outro') as AdProvider,
            campaignName: campaignName || null,
            adsetName: adsetName || null,
            adName: adName || null,
            spendInCents: Math.round(Number((amount || '0').replace(',', '.')) * 100),
            clicks: Number(clicks || 0),
            impressions: Number(impressions || 0),
          }
        })

      const response = await apiPost<{ stored: boolean; count?: number; reason?: string }>('/api/ad-spend', { entries })
      setMessage(
        response.stored
          ? `${response.count ?? entries.length} lançamentos importados.`
          : (response.reason ?? 'Importação validada em modo demonstração.'),
      )
      setCsv('')
      spend.reload()
    } catch (error) {
      setMessage((error as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-white">Contas de anúncio</h1>
          <p className="text-xs text-zinc-500">O investimento cruzado com as UTMs é o que gera ROAS, CPA e lucro.</p>
        </div>
        <PeriodFilter onRefresh={spend.reload} />
      </div>

      <DemoBanner show={Boolean(spend.data?.demo)} />

      <div className="mb-4 grid gap-3 md:grid-cols-3">
        {settings.data?.adAccounts.map((account) => (
          <Card key={account.id} className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-white">{account.name}</p>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] ${
                  account.status === 'active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-zinc-700/40 text-zinc-400'
                }`}
              >
                {account.status === 'active' ? 'Ativa' : account.status === 'paused' ? 'Pausada' : 'Desconectada'}
              </span>
            </div>
            <p className="mt-1 text-xs text-zinc-500">
              {PROVIDER_LABEL[account.provider]} · {account.externalId}
            </p>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <SectionTitle title="Lançar investimento" subtitle="Use o mesmo nome de campanha usado nas UTMs" />
          <form onSubmit={submitManual} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1 block text-[11px] text-zinc-500">Plataforma</span>
                <select
                  value={form.provider}
                  onChange={(event) => setForm({ ...form, provider: event.target.value as AdProvider })}
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-zinc-200"
                >
                  {(Object.keys(PROVIDER_LABEL) as AdProvider[]).map((provider) => (
                    <option key={provider} value={provider}>
                      {PROVIDER_LABEL[provider]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] text-zinc-500">Data</span>
                <input
                  type="date"
                  required
                  value={form.date}
                  onChange={(event) => setForm({ ...form, date: event.target.value })}
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-zinc-200"
                />
              </label>
            </div>

            <Input label="Campanha" value={form.campaignName} onChange={(value) => setForm({ ...form, campaignName: value })} />
            <Input label="Conjunto" value={form.adsetName} onChange={(value) => setForm({ ...form, adsetName: value })} />
            <Input label="Anúncio" value={form.adName} onChange={(value) => setForm({ ...form, adName: value })} />

            <div className="grid grid-cols-3 gap-3">
              <Input label="Gasto (R$)" value={form.amount} onChange={(value) => setForm({ ...form, amount: value })} required />
              <Input label="Cliques" value={form.clicks} onChange={(value) => setForm({ ...form, clicks: value })} />
              <Input label="Impressões" value={form.impressions} onChange={(value) => setForm({ ...form, impressions: value })} />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-semibold text-black transition hover:bg-emerald-400 disabled:opacity-50"
            >
              <Plus size={13} />
              Lançar
            </button>
          </form>
        </Card>

        <Card className="p-5">
          <SectionTitle
            title="Importar em lote"
            subtitle="Cole o relatório exportado do gerenciador de anúncios"
          />
          <form onSubmit={submitCsv} className="space-y-3">
            <textarea
              value={csv}
              onChange={(event) => setCsv(event.target.value)}
              rows={9}
              placeholder={'data;plataforma;campanha;conjunto;anuncio;gasto;cliques;impressoes\n2026-09-01;facebook;ADQ | 20K;LAL 1%;VSL 03;450,00;312;18400'}
              className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 font-mono text-[11px] text-zinc-200 outline-none focus:border-zinc-700"
            />
            <button
              type="submit"
              disabled={saving || !csv.trim()}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-2 text-xs text-zinc-200 transition hover:bg-zinc-900 disabled:opacity-40"
            >
              <Upload size={13} />
              Importar
            </button>
          </form>
        </Card>
      </div>

      {message && (
        <p className="mt-3 rounded-lg border border-zinc-800 bg-zinc-900/60 px-4 py-2 text-xs text-zinc-300">{message}</p>
      )}

      <Card className="mt-4">
        <div className="border-b border-zinc-800 px-4 py-3">
          <h2 className="text-sm font-semibold text-white">Lançamentos do período</h2>
        </div>
        {spend.loading && !spend.data ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-8" />
            ))}
          </div>
        ) : !spend.data?.entries.length ? (
          <p className="px-4 py-8 text-center text-xs text-zinc-500">Nenhum investimento lançado neste período.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b border-zinc-800 text-[11px] uppercase tracking-wide text-zinc-500">
                  <th className="px-4 py-2 text-left font-medium">Data</th>
                  <th className="px-4 py-2 text-left font-medium">Plataforma</th>
                  <th className="px-4 py-2 text-left font-medium">Campanha</th>
                  <th className="px-4 py-2 text-left font-medium">Anúncio</th>
                  <th className="px-4 py-2 text-right font-medium">Cliques</th>
                  <th className="px-4 py-2 text-right font-medium">Gasto</th>
                </tr>
              </thead>
              <tbody>
                {spend.data.entries.slice(0, 100).map((entry) => (
                  <tr key={entry.id} className="border-b border-zinc-900 last:border-0">
                    <td className="px-4 py-2 text-xs text-zinc-400">{entry.date}</td>
                    <td className="px-4 py-2 text-xs text-zinc-400">{PROVIDER_LABEL[entry.provider] ?? entry.provider}</td>
                    <td className="max-w-[220px] truncate px-4 py-2 text-zinc-300">{entry.campaignName ?? '—'}</td>
                    <td className="max-w-[200px] truncate px-4 py-2 text-zinc-400">{entry.adName ?? '—'}</td>
                    <td className="px-4 py-2 text-right tabular-nums text-zinc-400">{num(entry.clicks)}</td>
                    <td className="px-4 py-2 text-right tabular-nums text-zinc-200">{brl(entry.spendInCents)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-zinc-800">
                  <td colSpan={5} className="px-4 py-2 text-right text-xs text-zinc-500">
                    Total no período
                  </td>
                  <td className="px-4 py-2 text-right font-semibold tabular-nums text-white">
                    {brl(spend.data.total)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}

function Input({
  label,
  value,
  onChange,
  required,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  required?: boolean
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] text-zinc-500">{label}</span>
      <input
        value={value}
        required={required}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-zinc-200 outline-none focus:border-zinc-700"
      />
    </label>
  )
}
