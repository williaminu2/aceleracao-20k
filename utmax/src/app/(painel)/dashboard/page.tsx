'use client'

import { useMemo, useState } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'
import { useFilters } from '@/components/FiltersContext'
import { useApi } from '@/components/useReport'
import { PeriodFilter } from '@/components/PeriodFilter'
import { MetricCard } from '@/components/MetricCard'
import { RevenueChart, FunnelChart } from '@/components/Charts'
import { BreakdownTable } from '@/components/BreakdownTable'
import { Card, DemoBanner, SectionTitle, Skeleton } from '@/components/Primitives'
import { DEFAULT_DASHBOARD_METRICS, METRIC_CATALOG, type Metrics } from '@/lib/metrics'
import { useStored, writeStored } from '@/lib/browser'
import type { ReportResponse } from '@/lib/api-types'

const STORAGE_KEY = 'utmax:dashboard-metrics'

function parseStored(raw: string | null): (keyof Metrics)[] {
  if (!raw) return DEFAULT_DASHBOARD_METRICS
  try {
    const parsed = JSON.parse(raw) as (keyof Metrics)[]
    return Array.isArray(parsed) && parsed.length ? parsed : DEFAULT_DASHBOARD_METRICS
  } catch {
    return DEFAULT_DASHBOARD_METRICS
  }
}

const GROUP_LABEL: Record<string, string> = {
  receita: 'Receita',
  custo: 'Custo e lucro',
  volume: 'Volume',
  eficiencia: 'Eficiência',
  trafego: 'Tráfego',
  pagamento: 'Meios de pagamento',
}

export default function DashboardPage() {
  const filters = useFilters()
  const { data, loading, error, reload } = useApi<ReportResponse>(`/api/report?${filters.query}`)
  const [chosen, setChosen] = useState<(keyof Metrics)[] | null>(null)
  const [editing, setEditing] = useState(false)

  // Enquanto o usuário não editar, valem as métricas salvas no navegador.
  const stored = useStored(STORAGE_KEY)
  const selected = chosen ?? parseStored(stored)

  function toggleMetric(key: keyof Metrics) {
    const next = selected.includes(key) ? selected.filter((item) => item !== key) : [...selected, key]
    setChosen(next)
    writeStored(STORAGE_KEY, JSON.stringify(next))
  }

  const cards = useMemo(
    () => selected.map((key) => METRIC_CATALOG.find((metric) => metric.key === key)).filter(Boolean),
    [selected],
  )

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-white">Dashboard</h1>
          <p className="text-xs text-zinc-500">
            {filters.from} até {filters.to}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-zinc-400 transition hover:text-zinc-200"
          >
            <SlidersHorizontal size={13} />
            Editar métricas
          </button>
          <PeriodFilter onRefresh={reload} />
        </div>
      </div>

      <DemoBanner show={Boolean(data?.demo)} />

      {error && (
        <div className="mb-5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">{error}</div>
      )}

      {loading && !data ? (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} className="h-24" />
          ))}
        </div>
      ) : data ? (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {cards.map(
              (definition) =>
                definition && (
                  <MetricCard
                    key={definition.key}
                    definition={definition}
                    metrics={data.metrics}
                    previous={data.previous}
                  />
                ),
            )}
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-3">
            <Card className="p-5 lg:col-span-2">
              <SectionTitle title="Evolução diária" subtitle="Faturamento líquido, investimento e lucro por dia" />
              <RevenueChart data={data.series} />
            </Card>

            <Card className="p-5">
              <SectionTitle title="Funil" subtitle="Do clique no anúncio à venda aprovada" />
              <FunnelChart stages={data.funnel} />
            </Card>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Card>
              <div className="border-b border-zinc-800 px-4 py-3">
                <SectionTitle title="Campanhas" subtitle="Ordenado por faturamento" />
              </div>
              <BreakdownTable rows={data.breakdowns.utm_campaign.slice(0, 8)} labelHeader="Campanha" compact />
            </Card>

            <Card>
              <div className="border-b border-zinc-800 px-4 py-3">
                <SectionTitle title="Origem do tráfego" subtitle="Agrupado por utm_source" />
              </div>
              <BreakdownTable rows={data.breakdowns.utm_source} labelHeader="Origem" compact />
            </Card>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Card>
              <div className="border-b border-zinc-800 px-4 py-3">
                <SectionTitle title="Produtos" subtitle="Faturamento por produto vendido" />
              </div>
              <BreakdownTable rows={data.breakdowns.product} labelHeader="Produto" compact />
            </Card>

            <Card>
              <div className="border-b border-zinc-800 px-4 py-3">
                <SectionTitle title="Plataformas" subtitle="Checkouts e gateways integrados" />
              </div>
              <BreakdownTable rows={data.breakdowns.platform} labelHeader="Plataforma" compact />
            </Card>
          </div>
        </>
      ) : null}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="max-h-[80vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-zinc-800 bg-zinc-950 p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-white">Métricas do dashboard</h2>
                <p className="text-xs text-zinc-500">Escolha os cards que aparecem no topo da página.</p>
              </div>
              <button type="button" onClick={() => setEditing(false)} className="text-zinc-500 hover:text-zinc-300">
                <X size={18} />
              </button>
            </div>

            {Object.entries(GROUP_LABEL).map(([group, label]) => (
              <div key={group} className="mb-4">
                <p className="mb-2 text-[11px] uppercase tracking-wide text-zinc-500">{label}</p>
                <div className="flex flex-wrap gap-2">
                  {METRIC_CATALOG.filter((metric) => metric.group === group).map((metric) => {
                    const active = selected.includes(metric.key)
                    return (
                      <button
                        key={metric.key}
                        type="button"
                        onClick={() => toggleMetric(metric.key)}
                        title={metric.help}
                        className={`rounded-lg border px-3 py-1.5 text-xs transition ${
                          active
                            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                            : 'border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                        }`}
                      >
                        {metric.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
