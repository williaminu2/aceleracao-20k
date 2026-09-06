'use client'

import { useState, type ReactNode } from 'react'
import { Check, Copy, Info } from 'lucide-react'
import type { OrderStatus } from '@/lib/types'

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-zinc-800 bg-zinc-900/60 ${className}`}>{children}</div>
  )
}

export function SectionTitle({
  title,
  subtitle,
  action,
}: {
  title: string
  subtitle?: string
  action?: ReactNode
}) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-base font-semibold text-white">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-zinc-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

const STATUS_STYLE: Record<OrderStatus, { label: string; className: string }> = {
  paid: { label: 'Aprovada', className: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
  waiting_payment: { label: 'Aguardando', className: 'bg-amber-500/15 text-amber-400 border-amber-500/30' },
  refused: { label: 'Recusada', className: 'bg-zinc-500/15 text-zinc-400 border-zinc-500/30' },
  refunded: { label: 'Reembolsada', className: 'bg-orange-500/15 text-orange-400 border-orange-500/30' },
  chargedback: { label: 'Chargeback', className: 'bg-red-500/15 text-red-400 border-red-500/30' },
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  const style = STATUS_STYLE[status] ?? STATUS_STYLE.waiting_payment
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${style.className}`}>
      {style.label}
    </span>
  )
}

export function CopyField({ label, value, hint }: { label: string; value: string; hint?: string }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* clipboard bloqueado */
    }
  }

  return (
    <div>
      <p className="mb-1 text-[11px] font-medium uppercase tracking-wide text-zinc-500">{label}</p>
      <div className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2">
        <code className="flex-1 truncate font-mono text-xs text-zinc-300">{value}</code>
        <button
          type="button"
          onClick={copy}
          className="flex items-center gap-1 rounded-md bg-zinc-800 px-2 py-1 text-[11px] text-zinc-300 transition hover:bg-zinc-700"
        >
          {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
          {copied ? 'Copiado' : 'Copiar'}
        </button>
      </div>
      {hint && <p className="mt-1 text-[11px] text-zinc-600">{hint}</p>}
    </div>
  )
}

export function DemoBanner({ show }: { show: boolean }) {
  if (!show) return null
  return (
    <div className="mb-5 flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-300">
      <Info size={14} className="mt-0.5 flex-shrink-0" />
      <p>
        <strong className="font-semibold">Modo demonstração.</strong> Os números abaixo vêm de um conjunto de dados de
        exemplo. Rode <code className="rounded bg-black/30 px-1">supabase/schema.sql</code> e configure{' '}
        <code className="rounded bg-black/30 px-1">SUPABASE_SERVICE_ROLE_KEY</code> para gravar vendas reais.
      </p>
    </div>
  )
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 px-6 py-12 text-center">
      <p className="text-sm font-medium text-zinc-300">{title}</p>
      <p className="mt-1 max-w-md text-xs text-zinc-500">{description}</p>
    </div>
  )
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-zinc-800/60 ${className}`} />
}
