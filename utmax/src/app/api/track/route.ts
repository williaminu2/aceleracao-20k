import type { NextRequest } from 'next/server'
import { emptyTracking } from '@/lib/platforms'
import { accountForPixelId, saveEvent } from '@/lib/server/store'
import { CORS_HEADERS } from '@/lib/server/request'
import type { EventType } from '@/lib/types'

export const dynamic = 'force-dynamic'

const VALID_TYPES: EventType[] = ['pageview', 'view_content', 'initiate_checkout', 'lead', 'click']

// GIF transparente de 1x1 para o fallback sem JavaScript.
const PIXEL_GIF = Uint8Array.from([
  0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0x01, 0x00, 0x01, 0x00, 0x80, 0x00, 0x00, 0xff, 0xff, 0xff,
  0x00, 0x00, 0x00, 0x21, 0xf9, 0x04, 0x01, 0x00, 0x00, 0x00, 0x00, 0x2c, 0x00, 0x00, 0x00, 0x00,
  0x01, 0x00, 0x01, 0x00, 0x00, 0x02, 0x02, 0x44, 0x01, 0x00, 0x3b,
])

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS })
}

/* eslint-disable @typescript-eslint/no-explicit-any */
async function record(pixelId: string | null, data: any) {
  if (!pixelId) return { ok: false, reason: 'pixel ausente' }

  const accountId = await accountForPixelId(pixelId)
  if (!accountId) return { ok: false, reason: 'pixel inválido' }

  const type: EventType = VALID_TYPES.includes(data?.type) ? data.type : 'pageview'
  const tracking = { ...emptyTracking() }
  for (const key of Object.keys(tracking) as (keyof typeof tracking)[]) {
    const value = data?.tracking?.[key]
    tracking[key] = value ? String(value) : null
  }

  await saveEvent(accountId, {
    type,
    visitorId: String(data?.visitorId ?? 'anon'),
    sessionId: String(data?.sessionId ?? 'anon'),
    url: data?.url ? String(data.url) : null,
    referrer: data?.referrer ? String(data.referrer) : null,
    tracking,
    fbclid: data?.fbclid ? String(data.fbclid) : null,
    gclid: data?.gclid ? String(data.gclid) : null,
    ttclid: data?.ttclid ? String(data.ttclid) : null,
    createdAt: new Date().toISOString(),
  })

  return { ok: true }
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/** Recebe os eventos enviados pelo script (sendBeacon envia texto puro). */
export async function POST(request: NextRequest) {
  let data: unknown = null
  try {
    data = JSON.parse(await request.text())
  } catch {
    return Response.json({ message: 'JSON inválido.' }, { status: 400, headers: CORS_HEADERS })
  }

  /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
  const pixelId = (data as any)?.pixelId ?? request.nextUrl.searchParams.get('id')

  try {
    const result = await record(pixelId, data)
    return Response.json(result, { status: result.ok ? 200 : 202, headers: CORS_HEADERS })
  } catch (error) {
    return Response.json({ ok: false, detail: (error as Error).message }, { status: 500, headers: CORS_HEADERS })
  }
}

/** Fallback em imagem: <img src="/api/track?id=...&utm_source=..."> */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams
  const pixelId = params.get('id')

  try {
    await record(pixelId, {
      type: params.get('type') ?? 'pageview',
      visitorId: params.get('vid'),
      sessionId: params.get('sid'),
      url: params.get('url'),
      referrer: request.headers.get('referer'),
      tracking: {
        utm_source: params.get('utm_source'),
        utm_campaign: params.get('utm_campaign'),
        utm_medium: params.get('utm_medium'),
        utm_content: params.get('utm_content'),
        utm_term: params.get('utm_term'),
        src: params.get('src'),
        sck: params.get('sck'),
      },
      fbclid: params.get('fbclid'),
      gclid: params.get('gclid'),
      ttclid: params.get('ttclid'),
    })
  } catch {
    // O pixel nunca pode quebrar a página do cliente.
  }

  return new Response(PIXEL_GIF, {
    status: 200,
    headers: {
      ...CORS_HEADERS,
      'Content-Type': 'image/gif',
      'Cache-Control': 'no-store, no-cache, must-revalidate, private',
    },
  })
}
