'use client'

import { useState } from 'react'
import { CalendarDays, RefreshCw } from 'lucide-react'
import { PERIOD_PRESETS, useFilters } from './FiltersContext'

export function PeriodFilter({ onRefresh }: { onRefresh?: () => void }) {
  const filters = useFilters()
  const [open, setOpen] = useState(false)

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-zinc-300 transition hover:border-zinc-700"
        >
          <CalendarDays size={14} />
          {PERIOD_PRESETS.find((p) => p.id === filters.presetId)?.label ?? `${filters.from} → ${filters.to}`}
        </button>

        {open && (
          <div className="absolute right-0 z-30 mt-2 w-64 rounded-xl border border-zinc-800 bg-zinc-950 p-2 shadow-2xl">
            {PERIOD_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  filters.setPreset(preset.id)
                  setOpen(false)
                }}
                className={`block w-full rounded-lg px-3 py-2 text-left text-xs transition ${
                  filters.presetId === preset.id ? 'bg-emerald-500/15 text-emerald-400' : 'text-zinc-300 hover:bg-zinc-900'
                }`}
              >
                {preset.label}
              </button>
            ))}

            <div className="mt-2 space-y-2 border-t border-zinc-800 pt-2">
              <p className="px-3 text-[11px] uppercase tracking-wide text-zinc-500">Personalizado</p>
              <div className="flex items-center gap-2 px-3 pb-1">
                <input
                  type="date"
                  value={filters.from}
                  onChange={(event) => filters.setRange(event.target.value, filters.to)}
                  className="w-full rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1 text-xs text-zinc-200"
                />
                <input
                  type="date"
                  value={filters.to}
                  onChange={(event) => filters.setRange(filters.from, event.target.value)}
                  className="w-full rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1 text-xs text-zinc-200"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {onRefresh && (
        <button
          type="button"
          onClick={onRefresh}
          className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-zinc-400 transition hover:text-zinc-200"
        >
          <RefreshCw size={13} />
          Atualizar
        </button>
      )}
    </div>
  )
}
