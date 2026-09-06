import type { OrderPayload, OrderProduct, OrderStatus, PaymentMethod, TrackingParameters } from './types'

export interface PlatformDefinition {
  slug: string
  name: string
  category: 'checkout' | 'gateway' | 'ecommerce' | 'afiliados'
  accent: string
  /** Onde o usuário cola a URL do webhook dentro da plataforma. */
  hint: string
}

export const PLATFORMS: PlatformDefinition[] = [
  { slug: 'kiwify', name: 'Kiwify', category: 'checkout', accent: '#1BB55C', hint: 'Apps → Webhooks → Criar webhook e selecionar todos os eventos de compra.' },
  { slug: 'hotmart', name: 'Hotmart', category: 'checkout', accent: '#F04E23', hint: 'Ferramentas → Webhook (Postback) → Cadastrar webhook com a versão 2.0.0.' },
  { slug: 'eduzz', name: 'Eduzz', category: 'checkout', accent: '#F5A623', hint: 'Ferramentas → Notificações (Webhook) → Adicionar URL para todos os eventos de fatura.' },
  { slug: 'monetizze', name: 'Monetizze', category: 'checkout', accent: '#00A6A0', hint: 'Ferramentas → Integrações → Postback → Nova integração com todos os status.' },
  { slug: 'braip', name: 'Braip', category: 'checkout', accent: '#5D3FD3', hint: 'Ferramentas → Webhooks → Novo webhook selecionando todos os status de transação.' },
  { slug: 'perfectpay', name: 'PerfectPay', category: 'checkout', accent: '#0F62FE', hint: 'Configurações → Notificações → Postback → Adicionar URL.' },
  { slug: 'ticto', name: 'Ticto', category: 'checkout', accent: '#111827', hint: 'Integrações → Webhooks → Novo webhook com todos os eventos.' },
  { slug: 'cartpanda', name: 'CartPanda', category: 'checkout', accent: '#111111', hint: 'Configurações → Webhooks → Adicionar URL para os eventos de pedido.' },
  { slug: 'kirvano', name: 'Kirvano', category: 'checkout', accent: '#7C3AED', hint: 'Configurações → Webhooks → Novo webhook para todos os eventos de venda.' },
  { slug: 'pepper', name: 'Pepper', category: 'checkout', accent: '#E11D48', hint: 'Configurações → Integrações → Webhook → Colar a URL.' },
  { slug: 'lastlink', name: 'Lastlink', category: 'checkout', accent: '#0EA5E9', hint: 'Integrações → Webhooks → Adicionar endpoint.' },
  { slug: 'doppus', name: 'Doppus', category: 'checkout', accent: '#22C55E', hint: 'Ferramentas → Webhooks → Novo webhook.' },
  { slug: 'greenn', name: 'Greenn', category: 'checkout', accent: '#16A34A', hint: 'Aplicativos → Webhooks → Criar webhook.' },
  { slug: 'payt', name: 'Payt', category: 'gateway', accent: '#2563EB', hint: 'Configurações → Webhooks → Nova notificação.' },
  { slug: 'appmax', name: 'Appmax', category: 'gateway', accent: '#F97316', hint: 'Integrações → Webhooks → Cadastrar URL.' },
  { slug: 'yampi', name: 'Yampi', category: 'ecommerce', accent: '#7C3AED', hint: 'Configurações → Webhooks → Adicionar webhook de pedidos.' },
  { slug: 'shopify', name: 'Shopify', category: 'ecommerce', accent: '#95BF47', hint: 'Settings → Notifications → Webhooks → Order creation / payment.' },
  { slug: 'clickbank', name: 'ClickBank', category: 'afiliados', accent: '#0F766E', hint: 'Account Settings → Advanced Tools → Instant Notification URL.' },
  { slug: 'api', name: 'API própria', category: 'gateway', accent: '#334155', hint: 'Envie os pedidos direto para a API de vendas usando o token de credencial.' },
]

export function platformBySlug(slug: string) {
  return PLATFORMS.find((p) => p.slug === slug)
}

/* -------------------------------------------------------------------------- */
/* Helpers de extração                                                         */
/* -------------------------------------------------------------------------- */

type Json = Record<string, unknown>

function getPath(source: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, part) => {
    if (acc === null || acc === undefined) return undefined
    if (Array.isArray(acc)) return acc[Number(part)]
    if (typeof acc === 'object') return (acc as Json)[part]
    return undefined
  }, source)
}

function pick(source: unknown, paths: string[]): unknown {
  for (const path of paths) {
    const value = getPath(source, path)
    if (value !== undefined && value !== null && value !== '') return value
  }
  return undefined
}

function str(value: unknown): string | null {
  if (value === undefined || value === null) return null
  const text = String(value).trim()
  return text === '' ? null : text
}

/** Converte reais (número ou string "1.234,56") ou centavos em centavos inteiros. */
export function toCents(value: unknown, alreadyCents = false): number {
  if (value === undefined || value === null || value === '') return 0
  let numeric: number
  if (typeof value === 'number') {
    numeric = value
  } else {
    const raw = String(value).replace(/[^\d,.-]/g, '')
    const normalized =
      raw.includes(',') && raw.lastIndexOf(',') > raw.lastIndexOf('.')
        ? raw.replace(/\./g, '').replace(',', '.')
        : raw.replace(/,/g, '')
    numeric = Number(normalized)
  }
  if (!Number.isFinite(numeric)) return 0
  return Math.round(alreadyCents ? numeric : numeric * 100)
}

const PAID = ['paid', 'approved', 'authorized', 'complete', 'completed', 'finalizada', 'aprovada', 'aprovado', 'pago', 'sale_approved', 'order_paid', 'orderpaid', 'orderapproved', 'purchase_approved', 'purchase_complete', 'active', 'ativa']
const WAITING = ['waiting_payment', 'waiting', 'pending', 'aguardando', 'aguardando_pagamento', 'billet_printed', 'printed_billet', 'boleto_impresso', 'pix_gerado', 'open', 'started', 'processing', 'em_analise', 'analise']
const REFUSED = ['refused', 'declined', 'denied', 'not_authorized', 'paymentnotauthorized', 'canceled', 'cancelled', 'cancelada', 'recusada', 'recusado', 'expired', 'expirada', 'blocked', 'sale_refused', 'abandoned', 'abandoned_cart']
const REFUNDED = ['refunded', 'refund', 'devolvida', 'reembolsada', 'reembolso', 'estornada', 'sale_refunded', 'orderrefund']
const CHARGEBACK = ['chargeback', 'chargedback', 'charged_back', 'protest', 'contestada', 'disputa', 'dispute', 'sale_chargeback']

export function mapStatus(raw: unknown): OrderStatus {
  const value = String(raw ?? '').toLowerCase().replace(/[\s-]+/g, '_')
  if (!value) return 'waiting_payment'
  const match = (list: string[]) => list.some((item) => value === item || value.includes(item))
  if (match(CHARGEBACK)) return 'chargedback'
  if (match(REFUNDED)) return 'refunded'
  if (match(PAID)) return 'paid'
  if (match(REFUSED)) return 'refused'
  if (match(WAITING)) return 'waiting_payment'
  return 'waiting_payment'
}

export function mapPaymentMethod(raw: unknown): PaymentMethod {
  const value = String(raw ?? '').toLowerCase().replace(/[\s-]+/g, '_')
  if (value.includes('pix')) return 'pix'
  if (value.includes('bole') || value.includes('billet') || value.includes('bank_slip')) return 'boleto'
  if (value.includes('paypal')) return 'paypal'
  if (value.includes('free') || value.includes('gratui')) return 'free_price'
  return 'credit_card'
}

/** Datas chegam em formatos variados (ISO, "YYYY-MM-DD HH:mm:ss", epoch ms). */
export function toIso(value: unknown): string | null {
  if (value === undefined || value === null || value === '') return null
  if (typeof value === 'number') {
    const ms = value < 1e12 ? value * 1000 : value
    const date = new Date(ms)
    return Number.isNaN(date.getTime()) ? null : date.toISOString()
  }
  const text = String(value).trim()
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(text) ? `${text.replace(' ', 'T')}Z` : text
  const date = new Date(normalized)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

const UTM_KEYS = ['utm_source', 'utm_campaign', 'utm_medium', 'utm_content', 'utm_term'] as const

export function emptyTracking(): TrackingParameters {
  return { src: null, sck: null, utm_source: null, utm_campaign: null, utm_medium: null, utm_content: null, utm_term: null }
}

/**
 * Procura os parâmetros de rastreamento em qualquer lugar do payload.
 * As plataformas entregam as UTMs em campos diferentes (utm, tracking,
 * trackingParameters, src/sck, ou serializadas em uma query string).
 */
export function extractTracking(body: unknown): TrackingParameters {
  const tracking = emptyTracking()

  const walk = (node: unknown, depth: number) => {
    if (!node || typeof node !== 'object' || depth > 6) return
    for (const [key, value] of Object.entries(node as Json)) {
      const lower = key.toLowerCase()
      if (typeof value === 'string' || typeof value === 'number') {
        const text = String(value)
        if (UTM_KEYS.includes(lower as (typeof UTM_KEYS)[number])) {
          tracking[lower as (typeof UTM_KEYS)[number]] ||= text
        } else if (lower === 'src' || lower === 'source_id') {
          tracking.src ||= text
        } else if (lower === 'sck' || lower === 'sub_id' || lower === 'subid') {
          tracking.sck ||= text
        } else if ((lower === 'utm' || lower === 'utms' || lower === 'tracking' || lower === 'query') && text.includes('utm_')) {
          const params = new URLSearchParams(text.startsWith('?') ? text.slice(1) : text)
          for (const utm of UTM_KEYS) tracking[utm] ||= params.get(utm)
          tracking.src ||= params.get('src')
          tracking.sck ||= params.get('sck')
        }
      } else {
        walk(value, depth + 1)
      }
    }
  }

  walk(body, 0)
  return tracking
}

function extractProducts(body: unknown, fallbackPriceInCents: number, centsInput: boolean): OrderProduct[] {
  const candidates = pick(body, [
    'products',
    'items',
    'data.products',
    'data.items',
    'order.items',
    'purchase.items',
    'sale.products',
    'line_items',
  ])

  if (Array.isArray(candidates) && candidates.length) {
    return candidates.map((item, index) => ({
      id: str(pick(item, ['id', 'product_id', 'productId', 'code', 'sku', 'ucode'])) ?? `item-${index + 1}`,
      name: str(pick(item, ['name', 'title', 'product_name', 'productName', 'description'])) ?? 'Produto',
      planId: str(pick(item, ['planId', 'plan_id', 'offer_id', 'offerId', 'variant_id'])),
      planName: str(pick(item, ['planName', 'plan_name', 'offer_name', 'offerName', 'variant_name'])),
      quantity: Number(pick(item, ['quantity', 'qty', 'amount'])) || 1,
      priceInCents: toCents(
        pick(item, ['priceInCents', 'price_in_cents', 'unit_price', 'price', 'value', 'total']),
        centsInput,
      ),
    }))
  }

  const singleName = str(pick(body, [
    'product.name',
    'data.product.name',
    'Product.product_name',
    'product.product_name',
    'product_name',
    'productName',
    'produto.nome',
    'produto.descricao',
    'item.name',
  ]))

  if (!singleName) return []

  return [
    {
      id:
        str(pick(body, [
          'product.id',
          'data.product.id',
          'Product.product_id',
          'product.product_id',
          'product_id',
          'produto.codigo',
        ])) ?? 'produto',
      name: singleName,
      planId: str(pick(body, ['plan.id', 'offer.id', 'produto.codigo_plano'])),
      planName: str(pick(body, ['plan.name', 'offer.name', 'produto.nome_plano'])),
      quantity: 1,
      priceInCents: fallbackPriceInCents,
    },
  ]
}

interface PlatformMap {
  orderId: string[]
  status: string[]
  paymentMethod: string[]
  createdAt: string[]
  approvedAt: string[]
  refundedAt: string[]
  total: string[]
  fee: string[]
  net: string[]
  currency: string[]
  customerName: string[]
  customerEmail: string[]
  customerPhone: string[]
  customerDocument: string[]
  customerCountry: string[]
  customerIp: string[]
  /** true quando a plataforma envia valores já em centavos. */
  cents: boolean
}

const BASE_MAP: PlatformMap = {
  orderId: ['orderId', 'order_id', 'id', 'transaction_id', 'transaction', 'code', 'sale_id', 'checkout_id', 'reference'],
  status: ['status', 'order_status', 'event', 'event_name', 'transaction_status', 'payment_status', 'sale_status'],
  paymentMethod: ['paymentMethod', 'payment_method', 'payment_type', 'method', 'forma_pagamento', 'payment.method'],
  createdAt: ['createdAt', 'created_at', 'order_date', 'date_created', 'created', 'data'],
  approvedAt: ['approvedDate', 'approved_date', 'approved_at', 'paid_at', 'payment_date', 'data_pagamento'],
  refundedAt: ['refundedAt', 'refunded_at', 'refund_date'],
  total: ['commission.totalPriceInCents', 'total', 'total_price', 'amount', 'value', 'price', 'order_total'],
  fee: ['commission.gatewayFeeInCents', 'fee', 'gateway_fee', 'taxa', 'tax'],
  net: ['commission.userCommissionInCents', 'net', 'net_amount', 'producer_amount', 'commission_amount', 'valor_liquido'],
  currency: ['commission.currency', 'currency', 'currency_code', 'moeda'],
  customerName: ['customer.name', 'customer.full_name', 'buyer.name', 'client.name', 'cliente.nome', 'contact.name'],
  customerEmail: ['customer.email', 'buyer.email', 'client.email', 'cliente.email', 'contact.email', 'email'],
  customerPhone: ['customer.phone', 'customer.phone_number', 'buyer.phone', 'cliente.telefone', 'contact.phone'],
  customerDocument: ['customer.document', 'customer.cpf', 'buyer.document', 'cliente.cpf', 'contact.document'],
  customerCountry: ['customer.country', 'buyer.country', 'cliente.pais'],
  customerIp: ['customer.ip', 'buyer.ip', 'ip', 'client_ip'],
  cents: false,
}

/**
 * Mapeamentos por plataforma. Cada lista tem prioridade sobre a base — os
 * caminhos vêm da documentação pública de cada checkout e caem no mapa
 * genérico quando o payload muda de formato.
 */
const PLATFORM_MAPS: Record<string, Partial<PlatformMap>> = {
  kiwify: {
    orderId: ['order_id', 'id'],
    status: ['order_status', 'webhook_event_type'],
    paymentMethod: ['payment_method', 'Commissions.charge_amount_type'],
    createdAt: ['created_at'],
    approvedAt: ['approved_date', 'updated_at'],
    total: ['Commissions.charge_amount'],
    fee: ['Commissions.kiwify_fee'],
    net: ['Commissions.my_commission'],
    currency: ['Commissions.currency'],
    customerName: ['Customer.full_name', 'Customer.first_name'],
    customerEmail: ['Customer.email'],
    customerPhone: ['Customer.mobile'],
    customerDocument: ['Customer.CPF'],
    customerIp: ['Customer.ip'],
    cents: true,
  },
  hotmart: {
    orderId: ['data.purchase.transaction', 'data.purchase.order_date'],
    status: ['data.purchase.status', 'event'],
    paymentMethod: ['data.purchase.payment.type'],
    createdAt: ['data.purchase.order_date'],
    approvedAt: ['data.purchase.approved_date'],
    total: ['data.purchase.price.value'],
    net: ['data.commissions.0.value', 'data.purchase.price.value'],
    currency: ['data.purchase.price.currency_value'],
    customerName: ['data.buyer.name'],
    customerEmail: ['data.buyer.email'],
    customerPhone: ['data.buyer.checkout_phone'],
    customerDocument: ['data.buyer.document'],
    customerCountry: ['data.buyer.address.country_iso'],
  },
  eduzz: {
    orderId: ['data.invoice_id', 'data.id'],
    status: ['event', 'data.invoice_status'],
    paymentMethod: ['data.payment_method'],
    createdAt: ['data.created_at'],
    approvedAt: ['data.paid_at'],
    total: ['data.total_price', 'data.value'],
    net: ['data.producer_value', 'data.net_value'],
    customerName: ['data.customer.name', 'data.client_name'],
    customerEmail: ['data.customer.email', 'data.client_email'],
    customerDocument: ['data.customer.document'],
  },
  monetizze: {
    orderId: ['venda.codigo'],
    status: ['venda.status', 'status_venda'],
    paymentMethod: ['venda.formaPagamento'],
    createdAt: ['venda.dataInicio'],
    approvedAt: ['venda.dataFinalizada'],
    total: ['venda.valor'],
    net: ['venda.valorComissao', 'comissao.valorComissao'],
    customerName: ['comprador.nome'],
    customerEmail: ['comprador.email'],
    customerPhone: ['comprador.telefone'],
    customerDocument: ['comprador.cnpj_cpf'],
  },
  braip: {
    orderId: ['trans_key', 'trans_code'],
    status: ['trans_status'],
    paymentMethod: ['type_payment'],
    createdAt: ['trans_createdate'],
    approvedAt: ['trans_updatedate'],
    total: ['trans_value'],
    net: ['commission_value', 'trans_value'],
    customerName: ['client_name'],
    customerEmail: ['client_email'],
    customerPhone: ['client_cel'],
    customerDocument: ['client_document'],
  },
  perfectpay: {
    orderId: ['code', 'sale_id'],
    status: ['sale_status_detail', 'sale_status_enum_key'],
    paymentMethod: ['payment_type_enum_key', 'payment_method_enum_key'],
    createdAt: ['date_created'],
    approvedAt: ['date_approved'],
    total: ['sale_amount'],
    net: ['producer_net_amount', 'commission.0.value'],
    customerName: ['customer.full_name'],
    customerEmail: ['customer.email'],
    customerPhone: ['customer.phone_number'],
    customerDocument: ['customer.identification_number'],
  },
  ticto: {
    orderId: ['order.hash', 'transaction.hash'],
    status: ['status'],
    paymentMethod: ['payment_method', 'order.payment_method'],
    createdAt: ['order.order_date', 'created_at'],
    approvedAt: ['order.paid_at'],
    total: ['order.paid_amount', 'transaction.paid_amount'],
    net: ['producer.commission', 'order.paid_amount'],
    customerName: ['customer.name'],
    customerEmail: ['customer.email'],
    customerPhone: ['customer.phone.number'],
    customerDocument: ['customer.document'],
    cents: true,
  },
  cartpanda: {
    orderId: ['order.id', 'id'],
    status: ['order.payment_status', 'event'],
    paymentMethod: ['order.payment.payment_type', 'payment_type'],
    createdAt: ['order.created_at'],
    approvedAt: ['order.paid_at'],
    total: ['order.total_price'],
    net: ['order.subtotal_price', 'order.total_price'],
    currency: ['order.currency'],
    customerName: ['order.customer.full_name', 'order.customer.first_name'],
    customerEmail: ['order.customer.email'],
    customerPhone: ['order.customer.phone'],
  },
  kirvano: {
    orderId: ['sale_id', 'checkout_id'],
    status: ['event', 'status'],
    paymentMethod: ['payment_method'],
    createdAt: ['created_at'],
    approvedAt: ['finished_at'],
    total: ['total_price'],
    net: ['products.0.price', 'total_price'],
    customerName: ['customer.name'],
    customerEmail: ['customer.email'],
    customerPhone: ['customer.phone_number'],
    customerDocument: ['customer.document'],
  },
  appmax: {
    orderId: ['data.id'],
    status: ['event', 'data.status'],
    paymentMethod: ['data.payment_type'],
    createdAt: ['data.created_at'],
    approvedAt: ['data.paid_at'],
    total: ['data.total'],
    net: ['data.total'],
    customerName: ['data.customer.fullname', 'data.customer.firstname'],
    customerEmail: ['data.customer.email'],
    customerPhone: ['data.customer.telephone'],
    customerDocument: ['data.customer.document_number'],
  },
  yampi: {
    orderId: ['resource.id', 'resource.number'],
    status: ['resource.status.data.alias', 'event'],
    paymentMethod: ['resource.payments.data.0.alias'],
    createdAt: ['resource.created_at.date'],
    approvedAt: ['resource.paid_at.date'],
    total: ['resource.value_total'],
    net: ['resource.value_products', 'resource.value_total'],
    customerName: ['resource.customer.data.name'],
    customerEmail: ['resource.customer.data.email'],
    customerPhone: ['resource.customer.data.phone.full_number'],
  },
  shopify: {
    orderId: ['id', 'order_number'],
    status: ['financial_status'],
    paymentMethod: ['payment_gateway_names.0', 'gateway'],
    createdAt: ['created_at'],
    approvedAt: ['processed_at'],
    total: ['total_price'],
    net: ['subtotal_price', 'total_price'],
    currency: ['currency'],
    customerName: ['customer.first_name'],
    customerEmail: ['customer.email', 'email'],
    customerPhone: ['customer.phone', 'phone'],
  },
}

/**
 * Converte o corpo de um webhook em um pedido no formato da API.
 * `platform` escolhe o mapa de campos; qualquer payload desconhecido cai no
 * mapa genérico, que cobre os nomes de campo mais comuns do mercado.
 */
export function normalizeWebhook(platform: string, body: unknown): OrderPayload | null {
  if (!body || typeof body !== 'object') return null

  const overrides = PLATFORM_MAPS[platform] ?? {}
  const map: PlatformMap = { ...BASE_MAP, ...overrides, cents: overrides.cents ?? BASE_MAP.cents }
  const cents = map.cents

  const orderId = str(pick(body, [...map.orderId, ...BASE_MAP.orderId]))
  if (!orderId) return null

  const total = toCents(pick(body, [...map.total, ...BASE_MAP.total]), cents)
  const fee = toCents(pick(body, [...map.fee, ...BASE_MAP.fee]), cents)
  const netRaw = pick(body, [...map.net, ...BASE_MAP.net])
  const net = netRaw === undefined ? Math.max(total - fee, 0) : toCents(netRaw, cents)

  const status = mapStatus(pick(body, [...map.status, ...BASE_MAP.status]))
  const createdAt = toIso(pick(body, [...map.createdAt, ...BASE_MAP.createdAt])) ?? new Date().toISOString()
  const approvedAt = toIso(pick(body, [...map.approvedAt, ...BASE_MAP.approvedAt]))
  const refundedAt = toIso(pick(body, [...map.refundedAt, ...BASE_MAP.refundedAt]))

  return {
    orderId,
    platform,
    paymentMethod: mapPaymentMethod(pick(body, [...map.paymentMethod, ...BASE_MAP.paymentMethod])),
    status,
    createdAt,
    approvedDate: status === 'paid' ? (approvedAt ?? createdAt) : approvedAt,
    refundedAt: status === 'refunded' ? (refundedAt ?? new Date().toISOString()) : refundedAt,
    customer: {
      name: str(pick(body, [...map.customerName, ...BASE_MAP.customerName])),
      email: str(pick(body, [...map.customerEmail, ...BASE_MAP.customerEmail])),
      phone: str(pick(body, [...map.customerPhone, ...BASE_MAP.customerPhone])),
      document: str(pick(body, [...map.customerDocument, ...BASE_MAP.customerDocument])),
      country: str(pick(body, [...map.customerCountry, ...BASE_MAP.customerCountry])) ?? 'BR',
      ip: str(pick(body, [...map.customerIp, ...BASE_MAP.customerIp])),
    },
    products: extractProducts(body, total, cents),
    trackingParameters: extractTracking(body),
    commission: {
      totalPriceInCents: total,
      gatewayFeeInCents: fee || Math.max(total - net, 0),
      userCommissionInCents: net,
      currency: str(pick(body, [...map.currency, ...BASE_MAP.currency])) ?? 'BRL',
    },
    isTest: Boolean(pick(body, ['isTest', 'is_test', 'test', 'sandbox'])),
  }
}
