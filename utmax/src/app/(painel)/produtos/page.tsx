'use client'

import { useFilters } from '@/components/FiltersContext'
import { useApi } from '@/components/useReport'
import { PeriodFilter } from '@/components/PeriodFilter'
import { BreakdownTable } from '@/components/BreakdownTable'
import { Card, DemoBanner, Skeleton } from '@/components/Primitives'
import { brl, num, percent } from '@/lib/format'
import type { ReportResponse } from '@/lib/api-types'

export default function ProdutosPage() {
  const filters = useFilters()
  const { data, loading, reload } = useApi<ReportResponse>(`/api/report?${filters.query}`)
  const products = data?.breakdowns.product ?? []

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-white">Produtos</h1>
          <p className="text-xs text-zinc-500">Faturamento, lucro e conversão de cada produto vendido.</p>
        </div>
        <PeriodFilter onRefresh={reload} />
      </div>

      <DemoBanner show={Boolean(data?.demo)} />

      {loading && !data ? (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-32" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <Card key={product.key} className="p-4">
                <p className="truncate text-sm font-medium text-white" title={product.label}>
                  {product.label}
                </p>
                <p className="mt-3 text-xl font-semibold tabular-nums text-white">{brl(product.metrics.netRevenue)}</p>
                <p className="text-[11px] text-zinc-500">Faturamento líquido</p>

                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-zinc-800 pt-3 text-xs">
                  <Stat label="Vendas" value={num(product.metrics.approvedCount)} />
                  <Stat label="Ticket" value={brl(product.metrics.ticket)} />
                  <Stat label="Reembolso" value={percent(product.metrics.refundRate, 1)} />
                  <Stat label="Aprovação" value={percent(product.metrics.approvalRate, 1)} />
                </div>
              </Card>
            ))}
          </div>

          <Card className="mt-4">
            <div className="border-b border-zinc-800 px-4 py-3">
              <h2 className="text-sm font-semibold text-white">Detalhamento</h2>
            </div>
            <BreakdownTable rows={products} labelHeader="Produto" emptyMessage="Nenhuma venda registrada no período." />
          </Card>
        </>
      )}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[11px] text-zinc-500">{label}</p>
      <p className="tabular-nums text-zinc-200">{value}</p>
    </div>
  )
}
