'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react'
import { useFilters } from '@/components/FiltersContext'
import { useApi } from '@/components/useReport'
import { PeriodFilter } from '@/components/PeriodFilter'
import { Card, DemoBanner, StatusBadge, Skeleton } from '@/components/Primitives'
import { brl, dateTime, num } from '@/lib/format'
import { utmLabel } from '@/lib/metrics'
import type { SalesResponse } from '@/lib/api-types'
import type { Order, OrderStatus } from '@/lib/types'

const STATUS_OPTIONS: { value: OrderStatus | ''; label: string }[] = [
  { value: '', label: 'Todos os status' },
  { value: 'paid', label: 'Aprovadas' },
  { value: 'waiting_payment', label: 'Aguardando pagamento' },
  { value: 'refused', label: 'Recusadas' },
  { value: 'refunded', label: 'Reembolsadas' },
  { value: 'chargedback', label: 'Chargebacks' },
]

const PAYMENT_LABEL: Record<string, string> = {
  credit_card: 'Cartão',
  pix: 'Pix',
  boleto: 'Boleto',
  paypal: 'PayPal',
  free_price: 'Gratuito',
}

export default function VendasPage() {
  const filters = useFilters()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<OrderStatus | ''>('')
  const [selected, setSelected] = useState<Order | null>(null)

  const params = new URLSearchParams(filters.query)
  params.set('page', String(page))
  if (search) params.set('q', search)
  if (status) params.set('status', status)

  const { data, loading, reload } = useApi<SalesResponse>(`/api/sales?${params.toString()}`)

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-white">Vendas</h1>
          <p className="text-xs text-zinc-500">Todos os pedidos recebidos pelos webhooks e pela API.</p>
        </div>
        <PeriodFilter onRefresh={reload} />
      </div>

      <DemoBanner show={Boolean(data?.demo)} />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 md:max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" />
          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder="Buscar por cliente, e-mail, pedido ou produto"
            className="w-full rounded-lg border border-zinc-800 bg-zinc-900 py-2 pl-9 pr-3 text-xs text-zinc-200 outline-none placeholder:text-zinc-600 focus:border-zinc-700"
          />
        </div>
        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value as OrderStatus | '')
            setPage(1)
          }}
          className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-zinc-300 outline-none"
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {data && (
        <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <SummaryTile label="Pedidos" value={num(data.total)} />
          <SummaryTile label="Aprovadas" value={num(data.summary.approvedCount)} />
          <SummaryTile label="Faturamento líquido" value={brl(data.summary.netRevenue)} />
          <SummaryTile label="Ticket médio" value={brl(data.summary.ticket)} />
        </div>
      )}

      <Card>
        {loading && !data ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 10 }).map((_, index) => (
              <Skeleton key={index} className="h-9" />
            ))}
          </div>
        ) : !data?.orders.length ? (
          <p className="px-4 py-10 text-center text-xs text-zinc-500">Nenhuma venda encontrada nesse período.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-sm">
              <thead>
                <tr className="border-b border-zinc-800 text-[11px] uppercase tracking-wide text-zinc-500">
                  <th className="px-4 py-2 text-left font-medium">Data</th>
                  <th className="px-4 py-2 text-left font-medium">Cliente</th>
                  <th className="px-4 py-2 text-left font-medium">Produto</th>
                  <th className="px-4 py-2 text-left font-medium">Campanha</th>
                  <th className="px-4 py-2 text-left font-medium">Pagamento</th>
                  <th className="px-4 py-2 text-left font-medium">Status</th>
                  <th className="px-4 py-2 text-right font-medium">Valor</th>
                </tr>
              </thead>
              <tbody>
                {data.orders.map((order) => (
                  <tr
                    key={`${order.platform}-${order.orderId}`}
                    onClick={() => setSelected(order)}
                    className="cursor-pointer border-b border-zinc-900 last:border-0 hover:bg-zinc-900/40"
                  >
                    <td className="whitespace-nowrap px-4 py-2.5 text-xs text-zinc-400">{dateTime(order.createdAt)}</td>
                    <td className="max-w-[180px] truncate px-4 py-2.5 text-zinc-200">{order.customer.name ?? '—'}</td>
                    <td className="max-w-[200px] truncate px-4 py-2.5 text-zinc-400">
                      {order.products[0]?.name ?? '—'}
                    </td>
                    <td className="max-w-[200px] truncate px-4 py-2.5 text-zinc-400">
                      {utmLabel(order.tracking.utm_campaign)}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-zinc-400">
                      {PAYMENT_LABEL[order.paymentMethod] ?? order.paymentMethod}
                    </td>
                    <td className="px-4 py-2.5">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-zinc-200">{brl(order.totalPriceInCents)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {data && data.pages > 1 && (
        <div className="mt-4 flex items-center justify-between text-xs text-zinc-500">
          <span>
            Página {data.page} de {data.pages} · {num(data.total)} pedidos
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((value) => value - 1)}
              className="flex items-center gap-1 rounded-lg border border-zinc-800 px-3 py-1.5 disabled:opacity-40"
            >
              <ChevronLeft size={13} /> Anterior
            </button>
            <button
              type="button"
              disabled={page >= data.pages}
              onClick={() => setPage((value) => value + 1)}
              className="flex items-center gap-1 rounded-lg border border-zinc-800 px-3 py-1.5 disabled:opacity-40"
            >
              Próxima <ChevronRight size={13} />
            </button>
          </div>
        </div>
      )}

      {selected && <OrderDrawer order={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}

function SummaryTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
      <p className="text-[11px] uppercase tracking-wide text-zinc-500">{label}</p>
      <p className="mt-1 text-lg font-semibold tabular-nums text-white">{value}</p>
    </div>
  )
}

function OrderDrawer({ order, onClose }: { order: Order; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60" onClick={onClose}>
      <div
        className="h-full w-full max-w-md overflow-y-auto border-l border-zinc-800 bg-zinc-950 p-5"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between">
          <div>
            <p className="text-sm font-semibold text-white">Pedido {order.orderId}</p>
            <p className="text-xs text-zinc-500">
              {order.platform} · {dateTime(order.createdAt)}
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-zinc-500 hover:text-zinc-300">
            <X size={18} />
          </button>
        </div>

        <StatusBadge status={order.status} />

        <Field label="Cliente" value={order.customer.name ?? '—'} />
        <Field label="E-mail" value={order.customer.email ?? '—'} />
        <Field label="Telefone" value={order.customer.phone ?? '—'} />

        <p className="mt-5 text-[11px] uppercase tracking-wide text-zinc-500">Produtos</p>
        {order.products.map((product) => (
          <div key={product.id} className="mt-2 rounded-lg border border-zinc-800 p-3">
            <p className="text-sm text-zinc-200">{product.name}</p>
            <p className="text-xs text-zinc-500">
              {product.planName ?? 'Plano único'} · {product.quantity}x · {brl(product.priceInCents)}
            </p>
          </div>
        ))}

        <p className="mt-5 text-[11px] uppercase tracking-wide text-zinc-500">Valores</p>
        <Field label="Total" value={brl(order.totalPriceInCents)} />
        <Field label="Taxa" value={brl(order.gatewayFeeInCents)} />
        <Field label="Líquido" value={brl(order.userCommissionInCents)} />

        <p className="mt-5 text-[11px] uppercase tracking-wide text-zinc-500">Rastreamento</p>
        {(Object.keys(order.tracking) as (keyof typeof order.tracking)[]).map((key) => (
          <Field key={key} label={key} value={order.tracking[key] ?? '—'} />
        ))}
      </div>
    </div>
  )
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="mt-2 flex items-start justify-between gap-4 border-b border-zinc-900 pb-2">
      <span className="text-xs text-zinc-500">{label}</span>
      <span className="max-w-[60%] truncate text-right text-xs text-zinc-300" title={value}>
        {value}
      </span>
    </div>
  )
}
