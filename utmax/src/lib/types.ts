// Modelo de domínio do rastreamento de vendas.
// Todos os valores monetários são inteiros em centavos.

export type OrderStatus =
  | 'waiting_payment'
  | 'paid'
  | 'refused'
  | 'refunded'
  | 'chargedback'

export type PaymentMethod = 'credit_card' | 'boleto' | 'pix' | 'paypal' | 'free_price'

export type AdProvider = 'facebook' | 'google' | 'tiktok' | 'kwai' | 'outro'

export type EventType = 'pageview' | 'view_content' | 'initiate_checkout' | 'lead' | 'click'

export interface TrackingParameters {
  src: string | null
  sck: string | null
  utm_source: string | null
  utm_campaign: string | null
  utm_medium: string | null
  utm_content: string | null
  utm_term: string | null
}

export interface OrderCustomer {
  name: string | null
  email: string | null
  phone: string | null
  document: string | null
  country: string | null
  ip: string | null
}

export interface OrderProduct {
  id: string
  name: string
  planId: string | null
  planName: string | null
  quantity: number
  priceInCents: number
}

export interface OrderCommission {
  totalPriceInCents: number
  gatewayFeeInCents: number
  userCommissionInCents: number
  currency: string
}

/** Payload aceito pela API pública de envio de vendas. */
export interface OrderPayload {
  orderId: string
  platform: string
  paymentMethod: PaymentMethod
  status: OrderStatus
  createdAt: string
  approvedDate?: string | null
  refundedAt?: string | null
  customer: OrderCustomer
  products: OrderProduct[]
  trackingParameters: TrackingParameters
  commission: OrderCommission
  isTest?: boolean
}

/** Pedido já normalizado e persistido. */
export interface Order {
  id: string
  accountId: string
  orderId: string
  platform: string
  paymentMethod: PaymentMethod
  status: OrderStatus
  createdAt: string
  approvedAt: string | null
  refundedAt: string | null
  customer: OrderCustomer
  products: OrderProduct[]
  tracking: TrackingParameters
  totalPriceInCents: number
  gatewayFeeInCents: number
  userCommissionInCents: number
  currency: string
  isTest: boolean
}

export interface TrackEvent {
  id: string
  accountId: string
  type: EventType
  visitorId: string
  sessionId: string
  url: string | null
  referrer: string | null
  tracking: TrackingParameters
  fbclid: string | null
  gclid: string | null
  ttclid: string | null
  createdAt: string
}

export interface AdSpend {
  id: string
  accountId: string
  provider: AdProvider
  adAccountId: string
  date: string // YYYY-MM-DD
  campaignId: string | null
  campaignName: string | null
  adsetId: string | null
  adsetName: string | null
  adId: string | null
  adName: string | null
  spendInCents: number
  impressions: number
  clicks: number
}

export interface AdAccount {
  id: string
  accountId: string
  provider: AdProvider
  externalId: string
  name: string
  currency: string
  status: 'active' | 'paused' | 'disconnected'
}

export interface Integration {
  id: string
  accountId: string
  platform: string
  token: string
  enabled: boolean
  createdAt: string
  lastEventAt: string | null
}

export interface ApiCredential {
  id: string
  accountId: string
  name: string
  token: string
  createdAt: string
  lastUsedAt: string | null
}

export interface DateRange {
  from: string // ISO
  to: string // ISO
}

export interface ReportFilters extends DateRange {
  platform?: string
  product?: string
  utmSource?: string
  utmCampaign?: string
  utmMedium?: string
  utmContent?: string
  status?: OrderStatus
  includeTest?: boolean
}
