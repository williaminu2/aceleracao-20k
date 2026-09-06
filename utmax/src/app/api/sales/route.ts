import type { NextRequest } from 'next/server'
import { json, parseFilters, resolveAccount } from '@/lib/server/request'
import { listOrders } from '@/lib/server/store'
import { computeMetrics } from '@/lib/metrics'

export const dynamic = 'force-dynamic'

const PAGE_SIZE = 50

/** Lista de vendas com busca por cliente/pedido e paginação. */
export async function GET(request: NextRequest) {
  const { accountId, demo } = await resolveAccount(request)
  const params = request.nextUrl.searchParams
  const filters = parseFilters(params)
  const page = Math.max(Number(params.get('page') ?? '1'), 1)
  const search = (params.get('q') ?? '').trim().toLowerCase()

  const all = await listOrders(accountId, filters)
  const filtered = search
    ? all.filter((order) =>
        [order.orderId, order.customer.name, order.customer.email, ...order.products.map((p) => p.name)]
          .filter(Boolean)
          .some((field) => String(field).toLowerCase().includes(search)),
      )
    : all

  const sorted = [...filtered].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const start = (page - 1) * PAGE_SIZE

  return json({
    demo,
    total: sorted.length,
    page,
    pageSize: PAGE_SIZE,
    pages: Math.max(Math.ceil(sorted.length / PAGE_SIZE), 1),
    summary: computeMetrics(filtered, []),
    orders: sorted.slice(start, start + PAGE_SIZE),
  })
}
