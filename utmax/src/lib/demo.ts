import type { AdAccount, AdSpend, ApiCredential, Integration, Order, OrderStatus, PaymentMethod, TrackEvent } from './types'

/** PRNG determinístico — o dataset de demonstração é sempre o mesmo. */
function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const DEMO_ACCOUNT_ID = 'demo-account'
export const DEMO_PIXEL_ID = 'px_demo000000000000'

const PRODUCTS = [
  { id: 'prod-20k', name: 'Programa Aceleração 20K', priceInCents: 199700, planName: 'Anual' },
  { id: 'prod-bim', name: 'Formação Projetista BIM', priceInCents: 99700, planName: 'Vitalício' },
  { id: 'prod-orc', name: 'Orçamento na Prática', priceInCents: 49700, planName: 'Mensal' },
  { id: 'prod-mentoria', name: 'Mentoria Escritório Lucrativo', priceInCents: 499700, planName: 'Trimestral' },
]

const CAMPAIGNS = [
  { source: 'FB', campaign: 'ADQ | Aceleração 20K | Frio|120215487', adsets: [
    { name: 'LAL 1% Compradores|623110', ads: ['VSL Depoimento 03|998201', 'Criativo UGC Obra|998202'] },
    { name: 'Interesses Engenharia|623111', ads: ['Estático Antes/Depois|998203', 'Reels Bastidores|998204'] },
  ] },
  { source: 'FB', campaign: 'RMKT | Aceleração 20K|120215490', adsets: [
    { name: 'Visitantes 7 dias|623120', ads: ['Prova social carrossel|998210'] },
  ] },
  { source: 'GOOGLE', campaign: 'Search | Curso BIM|9921', adsets: [
    { name: 'Termos exatos|551201', ads: ['Anúncio responsivo A|771001'] },
  ] },
  { source: 'TIKTOK', campaign: 'TT | Formação BIM|4410', adsets: [
    { name: 'Amplo 25-45|332001', ads: ['Hook Canteiro|221001', 'Hook Salário|221002'] },
  ] },
]

const NAMES = ['Ana Souza', 'Carlos Mendes', 'Juliana Lima', 'Rafael Torres', 'Beatriz Nunes', 'Diego Alves', 'Marina Prado', 'Felipe Ramos', 'Larissa Rocha', 'Bruno Cardoso', 'Camila Dias', 'Thiago Moreira']

const PLATFORMS = ['kiwify', 'hotmart', 'eduzz', 'perfectpay']

/** Divide "nome|id" pelo último separador — o nome pode conter "|". */
function namePart(value: string) {
  const cut = value.lastIndexOf('|')
  return cut === -1 ? value : value.slice(0, cut)
}

function idPart(value: string) {
  const cut = value.lastIndexOf('|')
  return cut === -1 ? null : value.slice(cut + 1)
}

function isoAt(daysAgo: number, hour: number, minute: number) {
  const d = new Date()
  d.setUTCHours(hour, minute, 0, 0)
  d.setUTCDate(d.getUTCDate() - daysAgo)
  return d.toISOString()
}

function pickStatus(rand: number): OrderStatus {
  if (rand < 0.58) return 'paid'
  if (rand < 0.78) return 'waiting_payment'
  if (rand < 0.92) return 'refused'
  if (rand < 0.97) return 'refunded'
  return 'chargedback'
}

function pickPayment(rand: number): PaymentMethod {
  if (rand < 0.52) return 'credit_card'
  if (rand < 0.88) return 'pix'
  return 'boleto'
}

export const DEMO_DAYS = 30

function buildDataset() {
  const random = mulberry32(20250906)
  const orders: Order[] = []
  const spend: AdSpend[] = []
  const events: TrackEvent[] = []

  for (let daysAgo = DEMO_DAYS - 1; daysAgo >= 0; daysAgo--) {
    const date = isoAt(daysAgo, 12, 0).slice(0, 10)
    // Fim de semana vende menos; a última semana tem escala maior.
    const weekday = new Date(date).getUTCDay()
    const weekendFactor = weekday === 0 || weekday === 6 ? 0.72 : 1
    const scaleFactor = daysAgo < 7 ? 1.35 : 1
    const ordersToday = Math.round((14 + random() * 16) * weekendFactor * scaleFactor)
    let clicksToday = 0

    for (const campaign of CAMPAIGNS) {
      for (const adset of campaign.adsets) {
        for (const ad of adset.ads) {
          // Investimento calibrado para um ROAS realista (entre 1,5x e 3x).
          const dailySpend = Math.round((45000 + random() * 165000) * weekendFactor * scaleFactor)
          const clicks = Math.round(dailySpend / (300 + random() * 500))
          clicksToday += clicks
          spend.push({
            id: `spend-${date}-${ad}`,
            accountId: DEMO_ACCOUNT_ID,
            provider: campaign.source === 'FB' ? 'facebook' : campaign.source === 'GOOGLE' ? 'google' : 'tiktok',
            adAccountId: `act-${campaign.source.toLowerCase()}`,
            date,
            campaignId: idPart(campaign.campaign),
            campaignName: namePart(campaign.campaign),
            adsetId: idPart(adset.name),
            adsetName: namePart(adset.name),
            adId: idPart(ad),
            adName: namePart(ad),
            spendInCents: dailySpend,
            impressions: clicks * Math.round(30 + random() * 60),
            clicks,
          })
        }
      }
    }

    for (let i = 0; i < ordersToday; i++) {
      const campaign = CAMPAIGNS[Math.floor(random() * CAMPAIGNS.length)]
      const adset = campaign.adsets[Math.floor(random() * campaign.adsets.length)]
      const ad = adset.ads[Math.floor(random() * adset.ads.length)]
      const product = PRODUCTS[Math.floor(random() * PRODUCTS.length)]
      const status = pickStatus(random())
      const paymentMethod = pickPayment(random())
      const hour = Math.floor(random() * 24)
      const minute = Math.floor(random() * 60)
      const createdAt = isoAt(daysAgo, hour, minute)
      const total = product.priceInCents
      const fee = Math.round(total * (0.0699 + random() * 0.02))
      const name = NAMES[Math.floor(random() * NAMES.length)]
      const email = `${name.toLowerCase().replace(/ /g, '.')}${Math.floor(random() * 400)}@email.com`
      const organic = random() < 0.08

      orders.push({
        id: `demo-${daysAgo}-${i}`,
        accountId: DEMO_ACCOUNT_ID,
        orderId: `ORD-${(100000 + Math.floor(random() * 899999)).toString()}`,
        platform: PLATFORMS[Math.floor(random() * PLATFORMS.length)],
        paymentMethod,
        status,
        createdAt,
        approvedAt: status === 'paid' ? createdAt : null,
        refundedAt: status === 'refunded' ? isoAt(Math.max(daysAgo - 2, 0), hour, minute) : null,
        customer: {
          name,
          email,
          phone: `+55 41 9${Math.floor(1000000 + random() * 8999999)}`,
          document: null,
          country: 'BR',
          ip: `189.${Math.floor(random() * 255)}.${Math.floor(random() * 255)}.${Math.floor(random() * 255)}`,
        },
        products: [
          {
            id: product.id,
            name: product.name,
            planId: null,
            planName: product.planName,
            quantity: 1,
            priceInCents: total,
          },
        ],
        tracking: organic
          ? { src: null, sck: null, utm_source: 'organico', utm_campaign: null, utm_medium: 'instagram-bio', utm_content: null, utm_term: null }
          : {
              src: null,
              sck: null,
              utm_source: campaign.source,
              utm_campaign: campaign.campaign,
              utm_medium: adset.name,
              utm_content: ad,
              utm_term: random() < 0.5 ? 'Instagram_Reels' : 'Facebook_Feed',
            },
        totalPriceInCents: total,
        gatewayFeeInCents: fee,
        userCommissionInCents: total - fee,
        currency: 'BRL',
        isTest: false,
      })
    }

    // Eventos de tráfego: nem todo clique vira visita (perda de carregamento).
    const visits = Math.round(clicksToday * (0.7 + random() * 0.2))
    for (let v = 0; v < visits; v++) {
      const campaign = CAMPAIGNS[Math.floor(random() * CAMPAIGNS.length)]
      const adset = campaign.adsets[Math.floor(random() * campaign.adsets.length)]
      const isCheckout = random() < 0.12
      events.push({
        id: `evt-${daysAgo}-${v}`,
        accountId: DEMO_ACCOUNT_ID,
        type: isCheckout ? 'initiate_checkout' : 'pageview',
        visitorId: `vis-${Math.floor(random() * 100000)}`,
        sessionId: `ses-${daysAgo}-${Math.floor(v / 2)}`,
        url: isCheckout ? 'https://pay.exemplo.com.br/checkout' : 'https://exemplo.com.br/vsl',
        referrer: 'https://www.facebook.com/',
        tracking: {
          src: null,
          sck: null,
          utm_source: campaign.source,
          utm_campaign: campaign.campaign,
          utm_medium: adset.name,
          utm_content: adset.ads[0],
          utm_term: null,
        },
        fbclid: campaign.source === 'FB' ? `IwAR${Math.floor(random() * 1e9)}` : null,
        gclid: campaign.source === 'GOOGLE' ? `Cj0KC${Math.floor(random() * 1e9)}` : null,
        ttclid: campaign.source === 'TIKTOK' ? `E.C.P${Math.floor(random() * 1e9)}` : null,
        createdAt: isoAt(daysAgo, Math.floor(random() * 24), Math.floor(random() * 60)),
      })
    }
  }

  return { orders, spend, events }
}

let cache: ReturnType<typeof buildDataset> | null = null

export function demoData() {
  if (!cache) cache = buildDataset()
  return cache
}

export const DEMO_AD_ACCOUNTS: AdAccount[] = [
  { id: 'ad-1', accountId: DEMO_ACCOUNT_ID, provider: 'facebook', externalId: 'act-fb', name: 'BM Escritório BIM', currency: 'BRL', status: 'active' },
  { id: 'ad-2', accountId: DEMO_ACCOUNT_ID, provider: 'google', externalId: 'act-google', name: 'Google Ads — Projetar', currency: 'BRL', status: 'active' },
  { id: 'ad-3', accountId: DEMO_ACCOUNT_ID, provider: 'tiktok', externalId: 'act-tiktok', name: 'TikTok Ads — Formação', currency: 'BRL', status: 'paused' },
]

export const DEMO_INTEGRATIONS: Integration[] = [
  { id: 'int-1', accountId: DEMO_ACCOUNT_ID, platform: 'kiwify', token: 'demo-kiwify-token', enabled: true, createdAt: isoAt(20, 10, 0), lastEventAt: isoAt(0, 9, 12) },
  { id: 'int-2', accountId: DEMO_ACCOUNT_ID, platform: 'hotmart', token: 'demo-hotmart-token', enabled: true, createdAt: isoAt(18, 10, 0), lastEventAt: isoAt(0, 8, 40) },
  { id: 'int-3', accountId: DEMO_ACCOUNT_ID, platform: 'perfectpay', token: 'demo-perfectpay-token', enabled: false, createdAt: isoAt(12, 10, 0), lastEventAt: null },
]

export const DEMO_CREDENTIALS: ApiCredential[] = [
  { id: 'cred-1', accountId: DEMO_ACCOUNT_ID, name: 'Checkout próprio', token: 'demo-api-token-0000', createdAt: isoAt(25, 10, 0), lastUsedAt: isoAt(0, 7, 30) },
]
