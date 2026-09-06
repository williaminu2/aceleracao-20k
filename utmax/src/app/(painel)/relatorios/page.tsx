'use client'

import { useState } from 'react'
import { Download } from 'lucide-react'
import { useFilters } from '@/components/FiltersContext'
import { useApi } from '@/components/useReport'
import { PeriodFilter } from '@/components/PeriodFilter'
import { BreakdownTable } from '@/components/BreakdownTable'
import { Card, DemoBanner, Skeleton } from '@/components/Primitives'
import type { ReportResponse } from '@/lib/api-types'
import type { BreakdownRow } from '@/lib/metrics'

const TABS = [
  { key: 'utm_campaign', label: 'Campanhas', header: 'Campanha' },
  { key: 'utm_medium', label: 'Conjuntos', header: 'Conjunto de anúncios' },
  { key: 'utm_content', label: 'Anúncios', header: 'Anúncio' },
  { key: 'utm_source', label: 'Origens', header: 'Origem' },
  { key: 'product', label: 'Produtos', header: 'Produto' },
  { key: 'platform', label: 'Plataformas', header: 'Plataforma' },
] as const

type TabKey = (typeof TABS)[number]['key']

function toCsv(rows: BreakdownRow[], header: string) {
  const head = [header, 'Investimento', 'Faturamento liquido', 'Lucro', 'ROAS', 'Vendas', 'CPA', 'Ticket medio']
  const body = rows.map((row) =>
    [
      `"${row.label.replace(/"/g, '""')}"`,
      (row.metrics.adSpend / 100).toFixed(2),
      (row.metrics.netRevenue / 100).toFixed(2),
      (row.metrics.profit / 100).toFixed(2),
      row.metrics.roas.toFixed(2),
      row.metrics.approvedCount,
      (row.metrics.cpa / 100).toFixed(2),
      (row.metrics.ticket / 100).toFixed(2),
    ].join(','),
  )
  return [head.join(','), ...body].join('\n')
}

export default function RelatoriosPage() {
  const filters = useFilters()
  const { data, loading, reload } = useApi<ReportResponse>(`/api/report?${filters.query}`)
  const [tab, setTab] = useState<TabKey>('utm_campaign')

  const active = TABS.find((item) => item.key === tab)!
  const rows = data?.breakdowns[tab] ?? []

  function exportCsv() {
    const blob = new Blob([toCsv(rows, active.header)], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `utmax-${tab}-${filters.from}-${filters.to}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-white">Relatórios</h1>
          <p className="text-xs text-zinc-500">Desempenho por nível de atribuição, com investimento e lucro.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={exportCsv}
            disabled={!rows.length}
            className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-zinc-400 transition hover:text-zinc-200 disabled:opacity-40"
          >
            <Download size={13} />
            Exportar CSV
          </button>
          <PeriodFilter onRefresh={reload} />
        </div>
      </div>

      <DemoBanner show={Boolean(data?.demo)} />

      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`rounded-lg border px-3 py-1.5 text-xs transition ${
              tab === item.key
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                : 'border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <Card>
        {loading && !data ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <Skeleton key={index} className="h-9" />
            ))}
          </div>
        ) : (
          <BreakdownTable rows={rows} labelHeader={active.header} />
        )}
      </Card>

      <p className="mt-3 text-[11px] text-zinc-600">
        Os níveis seguem o padrão de UTMs do UTM Builder: campanha em <code>utm_campaign</code>, conjunto em{' '}
        <code>utm_medium</code> e anúncio em <code>utm_content</code>. O investimento é cruzado pelo nome e ID vindos das
        contas de anúncio.
      </p>
    </div>
  )
}
