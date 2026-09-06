import type { OrderPayload, OrderProduct } from './types'
import { emptyTracking, mapPaymentMethod, mapStatus, toCents, toIso } from './platforms'

const STATUSES = ['waiting_payment', 'paid', 'refused', 'refunded', 'chargedback']
const METHODS = ['credit_card', 'boleto', 'pix', 'paypal', 'free_price']

export interface ValidationResult {
  ok: boolean
  errors: string[]
  payload?: OrderPayload
}

/* eslint-disable @typescript-eslint/no-explicit-any */
/** Valida o payload da API pública de vendas, no mesmo contrato do envio de pedidos. */
export function validateOrderPayload(body: any): ValidationResult {
  const errors: string[] = []

  if (!body || typeof body !== 'object') {
    return { ok: false, errors: ['O corpo da requisição deve ser um objeto JSON.'] }
  }

  if (!body.orderId) errors.push('orderId é obrigatório.')
  if (!body.platform) errors.push('platform é obrigatório.')
  if (!body.createdAt) errors.push('createdAt é obrigatório.')
  if (!body.status) errors.push('status é obrigatório.')
  if (body.status && !STATUSES.includes(String(body.status))) {
    errors.push(`status inválido. Use um destes: ${STATUSES.join(', ')}.`)
  }
  if (body.paymentMethod && !METHODS.includes(String(body.paymentMethod))) {
    errors.push(`paymentMethod inválido. Use um destes: ${METHODS.join(', ')}.`)
  }
  if (!body.commission || typeof body.commission !== 'object') {
    errors.push('commission é obrigatório.')
  } else if (body.commission.totalPriceInCents === undefined) {
    errors.push('commission.totalPriceInCents é obrigatório.')
  }
  if (body.products !== undefined && !Array.isArray(body.products)) {
    errors.push('products deve ser uma lista.')
  }
  if (body.status === 'paid' && !body.approvedDate) {
    errors.push('approvedDate é obrigatório quando o status é paid.')
  }

  const createdAt = toIso(body.createdAt)
  if (body.createdAt && !createdAt) errors.push('createdAt deve estar em UTC no formato YYYY-MM-DD HH:MM:SS.')

  if (errors.length) return { ok: false, errors }

  const products: OrderProduct[] = (body.products ?? []).map((p: any, index: number) => ({
    id: String(p.id ?? `item-${index + 1}`),
    name: String(p.name ?? 'Produto'),
    planId: p.planId ? String(p.planId) : null,
    planName: p.planName ? String(p.planName) : null,
    quantity: Number(p.quantity) || 1,
    priceInCents: toCents(p.priceInCents, true),
  }))

  const total = toCents(body.commission.totalPriceInCents, true)
  const fee = toCents(body.commission.gatewayFeeInCents ?? 0, true)
  const net =
    body.commission.userCommissionInCents === undefined
      ? Math.max(total - fee, 0)
      : toCents(body.commission.userCommissionInCents, true)

  const tracking = { ...emptyTracking() }
  const incoming = body.trackingParameters ?? {}
  for (const key of Object.keys(tracking) as (keyof typeof tracking)[]) {
    const value = incoming[key]
    tracking[key] = value === undefined || value === null || value === '' ? null : String(value)
  }

  return {
    ok: true,
    errors: [],
    payload: {
      orderId: String(body.orderId),
      platform: String(body.platform),
      paymentMethod: mapPaymentMethod(body.paymentMethod),
      status: mapStatus(body.status),
      createdAt: createdAt as string,
      approvedDate: toIso(body.approvedDate),
      refundedAt: toIso(body.refundedAt),
      customer: {
        name: body.customer?.name ? String(body.customer.name) : null,
        email: body.customer?.email ? String(body.customer.email) : null,
        phone: body.customer?.phone ? String(body.customer.phone) : null,
        document: body.customer?.document ? String(body.customer.document) : null,
        country: body.customer?.country ? String(body.customer.country) : 'BR',
        ip: body.customer?.ip ? String(body.customer.ip) : null,
      },
      products,
      trackingParameters: tracking,
      commission: {
        totalPriceInCents: total,
        gatewayFeeInCents: fee,
        userCommissionInCents: net,
        currency: body.commission.currency ? String(body.commission.currency) : 'BRL',
      },
      isTest: Boolean(body.isTest),
    },
  }
}
/* eslint-enable @typescript-eslint/no-explicit-any */
