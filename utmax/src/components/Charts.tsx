'use client'

import { useState } from 'react'
import { brlCompact, brl, num, shortDate } from '@/lib/format'
import type { FunnelStage, SeriesPoint } from '@/lib/metrics'

const SERIES_META = {
  netRevenue: { label: 'Faturamento', color: '#34d399' },
  adSpend: { label: 'Investimento', color: '#f97316' },
  profit: { label: 'Lucro', color: '#60a5fa' },
} as const

type SeriesKey = keyof typeof SERIES_META

/** Gráfico de linhas em SVG puro — sem dependência extra de charting. */
export function RevenueChart({ data }: { data: SeriesPoint[] }) {
  const [hidden, setHidden] = useState<SeriesKey[]>([])
  const [hover, setHover] = useState<number | null>(null)

  const keys = (Object.keys(SERIES_META) as SeriesKey[]).filter((key) => !hidden.includes(key))
  const width = 900
  const height = 260
  const padding = { top: 16, right: 16, bottom: 28, left: 56 }

  const values = data.flatMap((point) => keys.map((key) => point[key]))
  const max = Math.max(...values, 1)
  const min = Math.min(...values, 0)
  const span = max - min || 1

  const x = (index: number) =>
    padding.left + (index * (width - padding.left - padding.right)) / Math.max(data.length - 1, 1)
  const y = (value: number) =>
    padding.top + ((max - value) / span) * (height - padding.top - padding.bottom)

  const line = (key: SeriesKey) =>
    data.map((point, index) => `${index === 0 ? 'M' : 'L'} ${x(index)} ${y(point[key])}`).join(' ')

  const gridValues = [0, 0.25, 0.5, 0.75, 1].map((step) => min + step * span)
  const active = hover !== null ? data[hover] : null

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        {(Object.keys(SERIES_META) as SeriesKey[]).map((key) => {
          const off = hidden.includes(key)
          return (
            <button
              key={key}
              type="button"
              onClick={() => setHidden((prev) => (off ? prev.filter((k) => k !== key) : [...prev, key]))}
              className={`flex items-center gap-1.5 text-xs transition ${off ? 'text-zinc-600' : 'text-zinc-300'}`}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: off ? '#3f3f46' : SERIES_META[key].color }}
              />
              {SERIES_META[key].label}
            </button>
          )
        })}
      </div>

      <div className="relative">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label="Evolução diária">
          {gridValues.map((value) => (
            <g key={value}>
              <line
                x1={padding.left}
                x2={width - padding.right}
                y1={y(value)}
                y2={y(value)}
                stroke="#27272a"
                strokeWidth={1}
              />
              <text x={8} y={y(value) + 4} fill="#71717a" fontSize={10}>
                {brlCompact(value)}
              </text>
            </g>
          ))}

          {keys.map((key) => (
            <path
              key={key}
              d={line(key)}
              fill="none"
              stroke={SERIES_META[key].color}
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ))}

          {data.map((point, index) => (
            <rect
              key={point.date}
              x={x(index) - 6}
              y={padding.top}
              width={12}
              height={height - padding.top - padding.bottom}
              fill="transparent"
              onMouseEnter={() => setHover(index)}
              onMouseLeave={() => setHover(null)}
            />
          ))}

          {hover !== null && (
            <line
              x1={x(hover)}
              x2={x(hover)}
              y1={padding.top}
              y2={height - padding.bottom}
              stroke="#52525b"
              strokeDasharray="3 3"
            />
          )}

          {data.map((point, index) =>
            index % Math.ceil(data.length / 10 || 1) === 0 ? (
              <text key={point.date} x={x(index)} y={height - 8} fill="#71717a" fontSize={10} textAnchor="middle">
                {shortDate(point.date)}
              </text>
            ) : null,
          )}
        </svg>

        {active && (
          <div className="pointer-events-none absolute right-2 top-2 rounded-lg border border-zinc-800 bg-zinc-950/95 px-3 py-2 text-xs">
            <p className="mb-1 font-medium text-zinc-300">{shortDate(active.date)}</p>
            {(Object.keys(SERIES_META) as SeriesKey[]).map((key) => (
              <p key={key} className="flex items-center gap-2 text-zinc-400">
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: SERIES_META[key].color }} />
                {SERIES_META[key].label}: <span className="text-zinc-200">{brl(active[key])}</span>
              </p>
            ))}
            <p className="mt-1 text-zinc-500">{num(active.approvedCount)} vendas aprovadas</p>
          </div>
        )}
      </div>
    </div>
  )
}

export function FunnelChart({ stages }: { stages: FunnelStage[] }) {
  const top = Math.max(...stages.map((stage) => stage.value), 1)

  return (
    <div className="space-y-3">
      {stages.map((stage, index) => {
        const previous = index === 0 ? stage.value : stages[index - 1].value
        const rate = previous ? stage.value / previous : 0
        return (
          <div key={stage.label}>
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="text-zinc-400">{stage.label}</span>
              <span className="tabular-nums text-zinc-300">
                {num(stage.value)}
                {index > 0 && <span className="ml-2 text-zinc-600">{(rate * 100).toFixed(1)}%</span>}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-300"
                style={{ width: `${Math.max((stage.value / top) * 100, 1)}%` }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
