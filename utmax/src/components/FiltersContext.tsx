'use client'

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { useStored, writeStored } from '@/lib/browser'

export interface PeriodPreset {
  id: string
  label: string
  resolve: () => { from: string; to: string }
}

function iso(date: Date) {
  return date.toISOString().slice(0, 10)
}

function daysAgo(days: number) {
  const d = new Date()
  d.setUTCDate(d.getUTCDate() - days)
  return d
}

export const PERIOD_PRESETS: PeriodPreset[] = [
  { id: 'today', label: 'Hoje', resolve: () => ({ from: iso(new Date()), to: iso(new Date()) }) },
  { id: 'yesterday', label: 'Ontem', resolve: () => ({ from: iso(daysAgo(1)), to: iso(daysAgo(1)) }) },
  { id: '7d', label: 'Últimos 7 dias', resolve: () => ({ from: iso(daysAgo(6)), to: iso(new Date()) }) },
  { id: '14d', label: 'Últimos 14 dias', resolve: () => ({ from: iso(daysAgo(13)), to: iso(new Date()) }) },
  { id: '30d', label: 'Últimos 30 dias', resolve: () => ({ from: iso(daysAgo(29)), to: iso(new Date()) }) },
  {
    id: 'month',
    label: 'Este mês',
    resolve: () => {
      const now = new Date()
      return { from: iso(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))), to: iso(now) }
    },
  },
  {
    id: 'last-month',
    label: 'Mês passado',
    resolve: () => {
      const now = new Date()
      const first = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1))
      const last = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 0))
      return { from: iso(first), to: iso(last) }
    },
  },
]

interface FiltersValue {
  from: string
  to: string
  presetId: string
  platform: string
  product: string
  utmSource: string
  setPreset: (id: string) => void
  setRange: (from: string, to: string) => void
  setPlatform: (value: string) => void
  setProduct: (value: string) => void
  setUtmSource: (value: string) => void
  /** Query string pronta para as rotas de API. */
  query: string
}

const FiltersContext = createContext<FiltersValue | null>(null)

const STORAGE_KEY = 'utmax:filters'

interface Period {
  presetId: string
  from: string
  to: string
}

const DEFAULT_PERIOD: Period = { presetId: '30d', ...PERIOD_PRESETS[4].resolve() }

/** Converte o que está salvo no navegador em um período válido de hoje. */
function periodFromStorage(raw: string | null): Period {
  if (!raw) return DEFAULT_PERIOD
  try {
    const saved = JSON.parse(raw) as Partial<Period>
    if (saved.presetId && saved.presetId !== 'custom') {
      const preset = PERIOD_PRESETS.find((p) => p.id === saved.presetId)
      if (preset) return { presetId: preset.id, ...preset.resolve() }
    }
    if (saved.from && saved.to) return { presetId: 'custom', from: saved.from, to: saved.to }
  } catch {
    /* valor corrompido */
  }
  return DEFAULT_PERIOD
}

export function FiltersProvider({ children }: { children: ReactNode }) {
  // Antes de o usuário mexer nos filtros, vale o período salvo no navegador.
  const stored = useStored(STORAGE_KEY)
  const [chosen, setChosen] = useState<Period | null>(null)
  const [platform, setPlatform] = useState('')
  const [product, setProduct] = useState('')
  const [utmSource, setUtmSource] = useState('')

  const { presetId, from, to } = chosen ?? periodFromStorage(stored)

  const choose = useCallback((period: Period) => {
    setChosen(period)
    writeStored(STORAGE_KEY, JSON.stringify(period))
  }, [])

  const value = useMemo<FiltersValue>(() => {
    const params = new URLSearchParams({ from, to })
    if (platform) params.set('platform', platform)
    if (product) params.set('product', product)
    if (utmSource) params.set('utm_source', utmSource)

    return {
      from,
      to,
      presetId,
      platform,
      product,
      utmSource,
      setPreset: (id: string) => {
        const preset = PERIOD_PRESETS.find((p) => p.id === id)
        if (!preset) return
        choose({ presetId: id, ...preset.resolve() })
      },
      setRange: (nextFrom: string, nextTo: string) => {
        choose({ presetId: 'custom', from: nextFrom, to: nextTo })
      },
      setPlatform,
      setProduct,
      setUtmSource,
      query: params.toString(),
    }
  }, [from, to, presetId, platform, product, utmSource, choose])

  return <FiltersContext.Provider value={value}>{children}</FiltersContext.Provider>
}

export function useFilters() {
  const context = useContext(FiltersContext)
  if (!context) throw new Error('useFilters precisa estar dentro de FiltersProvider')
  return context
}
