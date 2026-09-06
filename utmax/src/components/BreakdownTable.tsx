'use client'

import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { brl, multiplier, num, percent } from '@/lib/format'
import type { BreakdownRow } from '@/lib/metrics'

type SortKey = 'netRevenue' | 'adSpend' | 'profit' | 'roas' | 'approvedCount' | 'cpa' | 'ticket'

// Sem investimento atribuído não existe ROAS nem CPA — melhor mostrar "—" do que zero.
const COLUMNS: { key: SortKey; label: string; render: (row: BreakdownRow) => string }[] = [
  { key: 'adSpend', label: 'Investimento', render: (row) => (row.metrics.adSpend ? brl(row.metrics.adSpend) : '—') },
  { key: 'netRevenue', label: 'Faturamento', render: (row) => brl(row.metrics.netRevenue) },
  { key: 'profit', label: 'Lucro', render: (row) => brl(row.metrics.profit) },
  { key: 'roas', label: 'ROAS', render: (row) => (row.metrics.adSpend ? multiplier(row.metrics.roas) : '—') },
  { key: 'approvedCount', label: 'Vendas', render: (row) => num(row.metrics.approvedCount) },
  { key: 'cpa', label: 'CPA', render: (row) => (row.metrics.adSpend ? brl(row.metrics.cpa) : '—') },
  { key: 'ticket', label: 'Ticket', render: (row) => brl(row.metrics.ticket) },
]

/** Nos cards de duas colunas do dashboard cabem menos métricas por linha. */
const COMPACT_KEYS: SortKey[] = ['adSpend', 'netRevenue', 'roas']

export function BreakdownTable({
  rows,
  labelHeader,
  emptyMessage = 'Nenhum dado com atribuição neste período.',
  compact = false,
}: {
  rows: BreakdownRow[]
  labelHeader: string
  emptyMessage?: string
  compact?: boolean
}) {
  const [sort, setSort] = useState<SortKey>('netRevenue')
  const [desc, setDesc] = useState(true)
  const columns = compact ? COLUMNS.filter((column) => COMPACT_KEYS.includes(column.key)) : COLUMNS

  const sorted = useMemo(
    () => [...rows].sort((a, b) => (desc ? b.metrics[sort] - a.metrics[sort] : a.metrics[sort] - b.metrics[sort])),
    [rows, sort, desc],
  )

  if (!rows.length) {
    return <p className="px-4 py-8 text-center text-xs text-zinc-500">{emptyMessage}</p>
  }

  return (
    <div className="overflow-x-auto">
      <table className={`w-full text-sm ${compact ? 'min-w-[420px]' : 'min-w-[820px]'}`}>
        <thead>
          <tr className="border-b border-zinc-800 text-[11px] uppercase tracking-wide text-zinc-500">
            <th className="px-4 py-2 text-left font-medium">{labelHeader}</th>
            {columns.map((column) => (
              <th key={column.key} className="px-4 py-2 text-right font-medium">
                <button
                  type="button"
                  className="ml-auto flex items-center gap-1 hover:text-zinc-300"
                  onClick={() => {
                    if (sort === column.key) setDesc((value) => !value)
                    else {
                      setSort(column.key)
                      setDesc(true)
                    }
                  }}
                >
                  {column.label}
                  {sort === column.key && (desc ? <ArrowDown size={11} /> : <ArrowUp size={11} />)}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row) => (
            <tr key={row.key || row.label} className="border-b border-zinc-900 last:border-0 hover:bg-zinc-900/40">
              <td
                className={`truncate px-4 py-2.5 text-zinc-200 ${compact ? 'max-w-[150px]' : 'max-w-[280px]'}`}
                title={row.label}
              >
                {row.label}
                {!compact && row.metrics.roas > 0 && (
                  <span
                    className={`ml-2 rounded px-1.5 py-0.5 text-[10px] ${
                      row.metrics.profit >= 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                    }`}
                  >
                    {percent(row.metrics.profitMargin, 0)}
                  </span>
                )}
              </td>
              {columns.map((column) => (
                <td
                  key={column.key}
                  className={`px-4 py-2.5 text-right tabular-nums ${
                    column.key === 'profit'
                      ? row.metrics.profit >= 0
                        ? 'text-emerald-400'
                        : 'text-red-400'
                      : 'text-zinc-300'
                  }`}
                >
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
