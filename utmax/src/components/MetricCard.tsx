'use client'

import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import { formatMetricValue, percent, variation } from '@/lib/format'
import type { MetricDefinition, Metrics } from '@/lib/metrics'

export function MetricCard({
  definition,
  metrics,
  previous,
}: {
  definition: MetricDefinition
  metrics: Metrics
  previous?: Metrics
}) {
  const value = metrics[definition.key]
  const delta = previous ? variation(value, previous[definition.key]) : null
  const positive = delta === null ? null : definition.lowerIsBetter ? delta < 0 : delta > 0
  const negativeValue = definition.format === 'currency' && value < 0

  return (
    <div className="group relative rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 transition hover:border-zinc-700">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">{definition.label}</p>
        {delta !== null && (
          <span
            className={`flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
              positive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
            }`}
          >
            {delta === 0 ? <Minus size={10} /> : delta > 0 ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
            {percent(Math.abs(delta), 1)}
          </span>
        )}
      </div>

      <p className={`mt-2 text-xl font-semibold tabular-nums ${negativeValue ? 'text-red-400' : 'text-white'}`}>
        {formatMetricValue(value, definition.format)}
      </p>

      <p className="pointer-events-none absolute inset-x-0 -bottom-1 z-10 translate-y-full rounded-lg border border-zinc-800 bg-zinc-950 p-2 text-[11px] leading-snug text-zinc-400 opacity-0 shadow-xl transition group-hover:opacity-100">
        {definition.help}
      </p>
    </div>
  )
}
