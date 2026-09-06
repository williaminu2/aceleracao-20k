import type { NextRequest } from 'next/server'
import { normalizeWebhook, platformBySlug } from '@/lib/platforms'
import { accountForWebhookToken, saveOrder } from '@/lib/server/store'
import { CORS_HEADERS, json } from '@/lib/server/request'

export const dynamic = 'force-dynamic'

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS })
}

/**
 * Receptor de webhooks dos checkouts.
 * POST /api/webhooks/{plataforma}?token={token da integração}
 */
export async function POST(request: NextRequest, ctx: { params: Promise<{ platform: string }> }) {
  const { platform } = await ctx.params

  if (!platformBySlug(platform)) {
    return json({ message: `Plataforma "${platform}" não suportada.` }, 404)
  }

  const token = request.nextUrl.searchParams.get('token') ?? request.headers.get('x-webhook-token')
  if (!token) {
    return json({ message: 'Token do webhook ausente.' }, 401)
  }

  const accountId = await accountForWebhookToken(platform, token)
  if (!accountId) {
    return json({ message: 'Token do webhook inválido ou integração desativada.' }, 401)
  }

  // Algumas plataformas enviam form-urlencoded em vez de JSON.
  let body: unknown
  const contentType = request.headers.get('content-type') ?? ''
  try {
    if (contentType.includes('application/json')) {
      body = await request.json()
    } else {
      const form = await request.formData()
      const entries: Record<string, unknown> = {}
      for (const [key, value] of form.entries()) entries[key] = value
      body = entries
    }
  } catch {
    return json({ message: 'Não foi possível ler o corpo da requisição.' }, 400)
  }

  const payload = normalizeWebhook(platform, body)
  if (!payload) {
    return json({ message: 'Não foi possível identificar o pedido no payload recebido.' }, 422)
  }

  try {
    const stored = await saveOrder(accountId, payload)
    return json({
      message: stored.stored ? 'Evento processado.' : 'Evento processado sem persistência.',
      orderId: payload.orderId,
      status: payload.status,
      // Devolvido para conferir o mapeamento ao configurar a integração.
      products: payload.products.map((product) => product.name),
      totalInCents: payload.commission.totalPriceInCents,
      tracking: payload.trackingParameters,
      ...(stored.stored ? {} : { warning: stored.reason }),
    })
  } catch (error) {
    return json({ message: 'Erro ao gravar o pedido.', detail: (error as Error).message }, 500)
  }
}
