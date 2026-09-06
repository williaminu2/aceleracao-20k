'use client'

import { useState } from 'react'
import { Check, Plus } from 'lucide-react'
import { useApi } from '@/components/useReport'
import { Card, CopyField, DemoBanner, SectionTitle, Skeleton } from '@/components/Primitives'
import { apiPost } from '@/lib/client'
import { useOrigin } from '@/lib/browser'
import { dateTime } from '@/lib/format'
import type { SettingsResponse } from '@/lib/api-types'
import type { Integration } from '@/lib/types'

export default function IntegracoesPage() {
  const { data, loading, reload } = useApi<SettingsResponse>('/api/settings')
  const origin = useOrigin()
  const [busy, setBusy] = useState<string | null>(null)
  const [created, setCreated] = useState<Integration | null>(null)
  const [error, setError] = useState<string | null>(null)

  const integrationOf = (slug: string) =>
    created?.platform === slug ? created : data?.integrations.find((item) => item.platform === slug)

  async function connect(slug: string) {
    setBusy(slug)
    setError(null)
    try {
      const response = await apiPost<{ integration: Integration }>('/api/settings', {
        action: 'create-integration',
        platform: slug,
      })
      setCreated(response.integration)
      reload()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(null)
    }
  }

  async function createCredential() {
    setBusy('credential')
    setError(null)
    try {
      await apiPost('/api/settings', { action: 'create-credential', name: 'Credencial da API' })
      reload()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(null)
    }
  }

  const pixelSnippet = `<script src="${origin}/utmax.js"\n  data-pixel-id="${data?.account.pixelId ?? 'px_xxx'}"\n  data-checkout-hosts="pay.kiwify.com.br,pay.hotmart.com"\n  async></script>`

  const apiExample = `curl -X POST ${origin}/api/orders \\
  -H "Content-Type: application/json" \\
  -H "x-api-token: ${data?.credentials[0]?.token ?? 'SEU_TOKEN'}" \\
  -d '{
    "orderId": "ORD-123",
    "platform": "MeuCheckout",
    "paymentMethod": "pix",
    "status": "paid",
    "createdAt": "2026-09-06 12:00:00",
    "approvedDate": "2026-09-06 12:03:00",
    "refundedAt": null,
    "customer": { "name": "Ana Souza", "email": "ana@email.com", "country": "BR" },
    "products": [
      { "id": "p1", "name": "Curso BIM", "planId": null, "planName": null, "quantity": 1, "priceInCents": 99700 }
    ],
    "trackingParameters": {
      "src": null, "sck": null,
      "utm_source": "FB", "utm_campaign": "ADQ|120215487",
      "utm_medium": "LAL 1%|623110", "utm_content": "VSL 03|998201", "utm_term": "Instagram_Reels"
    },
    "commission": { "totalPriceInCents": 99700, "gatewayFeeInCents": 6979, "userCommissionInCents": 92721, "currency": "BRL" },
    "isTest": false
  }'`

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-5">
        <h1 className="text-lg font-semibold text-white">Integrações</h1>
        <p className="text-xs text-zinc-500">
          Script de rastreamento nas páginas, webhook em cada checkout e API para o que for próprio.
        </p>
      </div>

      <DemoBanner show={Boolean(data?.demo)} />
      {error && (
        <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">{error}</div>
      )}

      {loading && !data ? (
        <Skeleton className="h-64" />
      ) : (
        data && (
          <div className="space-y-4">
            <Card className="p-5">
              <SectionTitle
                title="1. Script de rastreamento"
                subtitle="Cole antes do </head> na página de vendas e também no checkout, quando ele permitir."
              />
              <CopyField label="Pixel ID" value={data.account.pixelId} />
              <div className="mt-3">
                <p className="mb-1 text-[11px] font-medium uppercase tracking-wide text-zinc-500">Snippet</p>
                <pre className="overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-950 p-3 text-[11px] leading-relaxed text-zinc-300">
                  {pixelSnippet}
                </pre>
              </div>
              <ul className="mt-3 space-y-1 text-[11px] text-zinc-500">
                <li>• Guarda as UTMs e os click ids (fbclid, gclid, ttclid) por 90 dias.</li>
                <li>• Injeta os parâmetros nos links de checkout automaticamente.</li>
                <li>• Registra visitas e checkouts iniciados para o funil.</li>
              </ul>
            </Card>

            <Card className="p-5">
              <SectionTitle
                title="2. Webhooks dos checkouts"
                subtitle="Cada plataforma tem uma URL exclusiva. Ative todos os eventos de compra."
              />
              <div className="grid gap-2 md:grid-cols-2">
                {data.platforms
                  .filter((platform) => platform.slug !== 'api')
                  .map((platform) => {
                    const integration = integrationOf(platform.slug)
                    return (
                      <div key={platform.slug} className="rounded-lg border border-zinc-800 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full" style={{ background: platform.accent }} />
                            <p className="text-sm text-zinc-200">{platform.name}</p>
                          </div>
                          {integration ? (
                            integration.enabled ? (
                              <span className="flex items-center gap-1 text-[11px] text-emerald-400">
                                <Check size={12} /> Conectado
                              </span>
                            ) : (
                              <span className="text-[11px] text-amber-400">Pausado</span>
                            )
                          ) : (
                            <button
                              type="button"
                              disabled={busy === platform.slug}
                              onClick={() => connect(platform.slug)}
                              className="flex items-center gap-1 rounded-md bg-zinc-800 px-2 py-1 text-[11px] text-zinc-300 transition hover:bg-zinc-700 disabled:opacity-50"
                            >
                              <Plus size={11} /> Gerar URL
                            </button>
                          )}
                        </div>

                        <p className="mt-1 text-[11px] text-zinc-600">{platform.hint}</p>

                        {integration && (
                          <div className="mt-2">
                            <CopyField
                              label="URL do webhook"
                              value={`${origin}/api/webhooks/${platform.slug}?token=${integration.token}`}
                              hint={
                                integration.lastEventAt
                                  ? `Último evento em ${dateTime(integration.lastEventAt)}`
                                  : 'Nenhum evento recebido ainda.'
                              }
                            />
                          </div>
                        )}
                      </div>
                    )
                  })}
              </div>
            </Card>

            <Card className="p-5">
              <SectionTitle
                title="3. API de vendas"
                subtitle="Para checkout próprio ou qualquer plataforma sem webhook pronto."
                action={
                  <button
                    type="button"
                    onClick={createCredential}
                    disabled={busy === 'credential'}
                    className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-black transition hover:bg-emerald-400 disabled:opacity-50"
                  >
                    <Plus size={13} /> Nova credencial
                  </button>
                }
              />

              <div className="space-y-3">
                {data.credentials.map((credential) => (
                  <CopyField
                    key={credential.id}
                    label={credential.name}
                    value={credential.token}
                    hint={
                      credential.lastUsedAt
                        ? `Último uso em ${dateTime(credential.lastUsedAt)}`
                        : 'Ainda não utilizada.'
                    }
                  />
                ))}
              </div>

              <p className="mt-4 mb-1 text-[11px] font-medium uppercase tracking-wide text-zinc-500">
                POST /api/orders
              </p>
              <pre className="overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-950 p-3 text-[11px] leading-relaxed text-zinc-300">
                {apiExample}
              </pre>
              <p className="mt-2 text-[11px] text-zinc-600">
                Status aceitos: <code>waiting_payment</code>, <code>paid</code>, <code>refused</code>,{' '}
                <code>refunded</code>, <code>chargedback</code>. Envie o mesmo <code>orderId</code> a cada mudança de
                status — o pedido é atualizado, não duplicado.
              </p>
            </Card>
          </div>
        )
      )}
    </div>
  )
}
