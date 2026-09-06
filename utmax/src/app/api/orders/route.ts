import type { NextRequest } from 'next/server'
import { validateOrderPayload } from '@/lib/validate'
import { accountForApiToken, saveOrder } from '@/lib/server/store'
import { CORS_HEADERS, json } from '@/lib/server/request'

export const dynamic = 'force-dynamic'

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS })
}

/**
 * API pública de envio de vendas.
 * POST /api/orders com o header `x-api-token`.
 */
export async function POST(request: NextRequest) {
  const token = request.headers.get('x-api-token')
  if (!token) {
    return json({ message: 'Header x-api-token é obrigatório.' }, 401)
  }

  const accountId = await accountForApiToken(token)
  if (!accountId) {
    return json({ message: 'Credencial de API inválida.' }, 401)
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return json({ message: 'JSON inválido.' }, 400)
  }

  const result = validateOrderPayload(body)
  if (!result.ok || !result.payload) {
    return json({ message: 'Payload inválido.', errors: result.errors }, 422)
  }

  try {
    const stored = await saveOrder(accountId, result.payload)
    return json(
      {
        message: stored.stored ? 'Pedido recebido.' : 'Pedido validado, mas não persistido.',
        orderId: result.payload.orderId,
        status: result.payload.status,
        ...(stored.stored ? {} : { warning: stored.reason }),
      },
      200,
    )
  } catch (error) {
    return json({ message: 'Erro ao gravar o pedido.', detail: (error as Error).message }, 500)
  }
}
